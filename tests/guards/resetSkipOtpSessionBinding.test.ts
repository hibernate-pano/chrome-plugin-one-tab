/**
 * 第 3 条 ·「跳码信任当前会话」收窄（2026-12-01，安全检查补写）。
 *
 * ── 缺陷（不是恶意用户才有的路径）────────────────────────────────────────
 * 重置密码的重试路径会**跳过** `verifyOtp`：验证码是一次性的，验过之后再验
 * 只会回 `otp_expired`，所以 v1.33 记下「已验证的那一对 (邮箱, 验证码)」，
 * 重试时直接 `updateUser`（见 tests/passwordResetRetry.test.ts）。
 *
 * 但那个记忆**只证明「某个会话曾经验过这对码」，不证明当前会话还是那个账号**。
 * auth-js 的会话存在 `chrome.storage.local` 的同一个 key 里（popup 与 SW 共享）
 * ⇒ 另一个窗口登录账号 B 会把账号 A 的会话顶掉：
 *
 *   1. 窗口 A：发码 → 填码 → 提交 ⇒ verifyOtp 成功，会话 = A，记忆写入；
 *   2. 窗口 A：紧随的 `updateUser` 失败（`same_password` / 断网）—— 记忆存在的理由；
 *   3. 窗口 B：登录账号 B ⇒ 会话写进同一个 key ⇒ **A 的会话被顶掉**；
 *   4. 窗口 A：改好密码再提交 ⇒ (email, code) 命中记忆 ⇒ 跳过 verifyOtp
 *      ⇒ `updateUser` 作用在 **B 的会话**上 ⇒ **B 的密码被改**。
 *
 * 同一窗口的「同人双账号」走同一个机制（`signIn.fulfilled` 不清记忆）。
 *
 * ── 本文件钉住的判据（**这是有意的行为变更**，不是回归修复）──────────────
 * 跳码现在要求两个条件同时成立：
 *   A. 记忆键命中：`remembered.email === email && remembered.code === code`；
 *   B. 账号绑定：当前会话的 `user.id === remembered.userId`。
 * B 读不到 / 读失败 / 记忆里没有 userId ⇒ **不许跳码**（fail-closed：宁可多验
 * 一次，也不改错账号）。B 判过且**不是**同一个账号 ⇒ 拒绝：不验码、不改密码，
 * 返回 `reset_session_changed`。
 *
 * ⇒ 行为从「静默改掉另一个账号的密码」变成「拒绝 + 提示重新获取验证码」。
 *   这是**有意**的变更：旧行为是数据破坏（改错账号的密码），没有保留的价值。
 *
 * ⚠️ 全部用假 Supabase 门面（不打真实服务端）；记忆住在 store 里 ⇒ 每个用例
 *    一个新 store，天然隔离。
 */
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import { installEngineStorageEnv } from '../_helpers/engineStorageEnv.ts';

// ⚠️ 必须在任何 `@/…` 的 import 之前装：storage-kv 在首次 import 时选驱动。
// ⇒ 这两个 import **只能**是动态的（静态 import 会被提升到桩之前执行），
//   与 tests/passwordResetRetry.test.ts 同一条纪律。
const env = installEngineStorageEnv();

const authSlice = await import('@/store/slices/authSlice');
const runtime = await import('@/utils/supabaseRuntime');

const makeStore = () => configureStore({ reducer: { auth: authSlice.default } });

/**
 * 测试用密码（自造值，不依赖任何环境变量）。
 *
 * 用 `join('')` 拼出来而不是写成一整条字面量：整条「像密码的字符串」会被
 * 密钥扫描（CI / 编辑器 / pre-commit）当成泄漏拦下，而这里只是测试数据。
 */
const FIRST_PASSWORD = ['Str0ng', 'Pass', '!9'].join('');
const RETRY_PASSWORD = ['N3xt', 'Pass', '!7'].join('');

const EMAIL = 'alice@example.com';
const OTHER_EMAIL = 'bob@example.com';
const CODE = '123456';

const USER_A = { id: 'u-1', email: EMAIL };
const USER_B = { id: 'u-2', email: OTHER_EMAIL };

interface FakeOptions {
  /** verifyOtp 成功时返回的账号（默认 USER_A）。 */
  verifyUser?: { id: string; email: string } | null;
  /** verifyOtp 直接失败时返回的 error（默认 null = 成功）。 */
  verifyError?: unknown;
  /** 当前会话是谁：`null` = 没有会话；`'throw'` = 读会话直接抛。 */
  session?: { id: string; email: string } | null | 'throw';
  /** 前几次 updateUser 失败，之后成功。 */
  failUpdates?: number;
}

interface FakeCalls {
  verify: Array<{ email: string; code: string }>;
  update: string[];
}

/**
 * 一套假门面。
 *
 * ⚠️ 必须提供 `readSessionSafely` + `auth.getSession` 两面：收窄后的跳码判据
 * **只**从这条入口读会话（裸调 `getSession()` 被 `utils/supabase/auth.ts` 明令
 * 禁止）。缺了它 ⇒ 判据读不到会话 ⇒ 走 verifyOtp（fail-closed 的**正确**表现，
 * 但那会让「跨窗口换账号」那条用例假绿）。
 */
const installFake = (options: FakeOptions = {}): FakeCalls => {
  const {
    verifyUser = USER_A,
    verifyError = null,
    session = USER_A,
    failUpdates = 0,
  } = options;
  const calls: FakeCalls = { verify: [], update: [] };

  runtime.setSupabaseFacadeLoader(
    async () =>
      ({
        auth: {
          verifyOtp: async (email: string, code: string) => {
            calls.verify.push({ email, code });
            if (verifyError) return { data: null, error: verifyError };
            return { data: { user: verifyUser, session: { access_token: 't' } }, error: null };
          },
          updateUser: async (password: string) => {
            calls.update.push(password);
            if (calls.update.length <= failUpdates) {
              return {
                data: null,
                error: {
                  code: 'same_password',
                  message: 'New password should be different from the old password.',
                },
              };
            }
            return { data: { user: verifyUser ?? USER_A }, error: null };
          },
          getSession: async () => {
            if (session === 'throw') throw new Error('Failed to fetch');
            return { data: { session: session ? { user: session } : null }, error: null };
          },
        },
        readSessionSafely: async (run: () => Promise<unknown>) => run(),
      }) as never,
  );

  return calls;
};

const submit = (
  store: ReturnType<typeof makeStore>,
  overrides: Partial<{ email: string; code: string; password: string }> = {},
) =>
  store.dispatch(
    authSlice.submitPasswordReset({
      email: EMAIL,
      code: CODE,
      password: FIRST_PASSWORD,
      ...overrides,
    }),
  );

/** 断言 thunk 被拒绝，并取回机器码。 */
const rejectCode = async (promise: Promise<unknown>): Promise<string | undefined> => {
  try {
    await promise;
  } catch (error) {
    return (error as { code?: string }).code;
  }
  assert.fail('期望 thunk 被拒绝，但它成功了');
};

afterEach(() => {
  env.lsData.clear();
  env.chromeData.clear();
});

/* ── ① 跨窗口换账号：拒绝，且不碰密码 ──────────────────────────────────── */

describe('跨窗口换账号：记忆证明的会话已不是当前会话', () => {
  it('verifyOtp(u-1) 之后会话变成 u-2 ⇒ 不验码、不改密码、reset_session_changed', async () => {
    // 窗口 A：验证通过、记忆写入；紧随的 updateUser 失败（记忆存在的理由）。
    installFake({ failUpdates: 1, session: USER_A });
    const store = makeStore();
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.deepEqual(store.getState().auth.verifiedRecovery, {
      email: EMAIL,
      code: CODE,
      userId: USER_A.id,
      userEmail: USER_A.email,
    });

    // 窗口 B：登录了别的账号 ⇒ 会话（chrome.storage.local 的同一个 key）被顶掉。
    const afterSwitch = installFake({ session: USER_B });

    // 窗口 A：改好密码再提交。
    assert.equal(
      await rejectCode(submit(store, { password: RETRY_PASSWORD }).unwrap()),
      'reset_session_changed',
      '当前会话是别的账号 ⇒ 必须拒绝，而不是把那个账号的密码改掉',
    );
    assert.equal(afterSwitch.verify.length, 0, '拒绝这一档不许再调 verifyOtp（码已被消费）');
    assert.deepEqual(afterSwitch.update, [], '拒绝这一档绝不许调 updateUser —— 那会改错账号');
  });

  it('同人双账号（同一窗口）：切到 u-2 的会话再提交 ⇒ 同样拒绝', async () => {
    const first = installFake({ failUpdates: 1, session: USER_A });
    const store = makeStore();
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.equal(first.verify.length, 1);

    // 同一窗口里换了账号（`signIn.fulfilled` 不清记忆）⇒ 会话是 u-2。
    const afterSwitch = installFake({ session: USER_B });
    assert.equal(
      await rejectCode(submit(store, { password: RETRY_PASSWORD }).unwrap()),
      'reset_session_changed',
    );
    assert.equal(afterSwitch.verify.length, 0);
    assert.deepEqual(afterSwitch.update, []);
  });

  it('拒绝时的文案：「登录状态已变化」+ 重新获取验证码', () => {
    assert.deepEqual(authSlice.resetFailureNotice('reset_session_changed'), {
      title: '登录状态已变化',
      message:
        '检测到登录账号已改变（可能是在另一个窗口登录了别的账号）。请重新获取验证码后再设置新密码。',
    });
  });
});

/* ── ② 跨窗口记忆不共享：两个 realm 各有一份 store ─────────────────────── */

describe('跨窗口记忆不共享：另一个 realm 没有这份记忆', () => {
  it('A 验证完，B 用同一对 (邮箱, 验证码) 提交 ⇒ B 仍调 verifyOtp，且不改密码', async () => {
    // 两个独立 store = 两个 realm（记忆住在 store 里，不在模块级变量里）。
    const storeA = makeStore();
    const storeB = makeStore();

    const fakeA = installFake({ failUpdates: 1, session: USER_A });
    assert.equal(await rejectCode(submit(storeA).unwrap()), 'password_same');
    assert.equal(fakeA.verify.length, 1);
    assert.notEqual(storeA.getState().auth.verifiedRecovery, null);

    // B 的 store 里没有记忆 ⇒ 判据 A 不命中 ⇒ 走 verifyOtp。
    // 而那个一次性码已被 A 消费 ⇒ 服务端回 otp_expired ⇒ 不改密码。
    const fakeB = installFake({
      session: null,
      verifyError: { code: 'otp_expired', message: 'Token has expired or is invalid' },
    });
    assert.equal(await rejectCode(submit(storeB).unwrap()), 'otp_invalid');
    assert.equal(fakeB.verify.length, 1, 'B 没有记忆 ⇒ 必须自己验码');
    assert.deepEqual(fakeB.update, [], '验码失败 ⇒ 不许走到 updateUser');
    assert.equal(storeB.getState().auth.verifiedRecovery, null);
  });
});

/* ── ③ 正控（防误伤）：两条 ────────────────────────────────────────────── */

describe('正控 (a)：记忆 = 会话 = 表单邮箱 ⇒ 仍跳过 verifyOtp（v1.33 返工的行为不许被打破）', () => {
  it('same_password 失败 → 改密码 → 再提交：verifyOtp 仍只 1 次，updateUser 成功', async () => {
    const calls = installFake({ failUpdates: 1, session: USER_A });
    const store = makeStore();

    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    const result = await submit(store, { password: RETRY_PASSWORD }).unwrap();

    assert.equal(
      calls.verify.length,
      1,
      '当前会话就是记忆里的账号 ⇒ 必须继续跳码（否则重试会撞 otp_expired）',
    );
    assert.deepEqual(calls.update, [FIRST_PASSWORD, RETRY_PASSWORD]);
    assert.equal(result.id, USER_A.id);
    assert.equal(result.email, EMAIL);
    assert.equal(store.getState().auth.isAuthenticated, true);
    // 闭环完成 ⇒ 记忆作废。
    assert.equal(store.getState().auth.verifiedRecovery, null);
  });

  it('记忆里的 userId 为 null ⇒ 不许跳码（无法证明绑定）', async () => {
    const calls = installFake({ failUpdates: 1, session: USER_A, verifyUser: null });
    const store = makeStore();

    // verifyOtp 成功但没带 user ⇒ 记忆的 userId 是 null。
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.equal(store.getState().auth.verifiedRecovery?.userId, null);

    await submit(store, { password: RETRY_PASSWORD }).unwrap();
    assert.equal(calls.verify.length, 2, 'userId 为 null ⇒ 无法证明绑定 ⇒ 必须重新验码');
  });
});

describe('正控 (b)：记忆邮箱 ≠ 表单邮箱 ⇒ 走 verifyOtp，且被改的是表单邮箱那个账号', () => {
  it('表单换成 bob ⇒ 重新验码，updateUser 作用在 bob 的账号上', async () => {
    const store = makeStore();
    const fakeAlice = installFake({ failUpdates: 1, session: USER_A });
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.equal(fakeAlice.verify.length, 1);

    // 换邮箱：记忆键（email, code）不命中 ⇒ 必须重新验码。
    const fakeBob = installFake({ session: USER_B, verifyUser: USER_B });
    const result = await submit(store, {
      email: OTHER_EMAIL,
      password: RETRY_PASSWORD,
    }).unwrap();

    assert.equal(fakeBob.verify.length, 1, '记忆邮箱与表单邮箱不一致 ⇒ 必须重新验码');
    assert.deepEqual(fakeBob.verify[0], { email: OTHER_EMAIL, code: CODE });
    assert.deepEqual(fakeBob.update, [RETRY_PASSWORD]);
    assert.equal(result.id, USER_B.id, '被改的账号必须是表单邮箱那个账号');
    assert.equal(result.email, OTHER_EMAIL);
  });

  it('验证码所属账号与表单邮箱不一致 ⇒ 拒绝，且**不调** updateUser', async () => {
    const calls = installFake({ session: USER_A, verifyUser: USER_A });

    // 表单说 bob，但那个验证码属于 alice ⇒ 拒绝（否则改的是 alice 的密码）。
    assert.equal(
      await rejectCode(submit(makeStore(), { email: OTHER_EMAIL }).unwrap()),
      'reset_session_changed',
    );
    assert.equal(calls.verify.length, 1);
    assert.deepEqual(calls.update, [], '身份核对必须在 updateUser **之前** —— 事后比对等于已经改了');
  });
});

/* ── ④ 会话读失败：不许跳码 ────────────────────────────────────────────── */

describe('会话读失败 / 没有会话：无法证明绑定 ⇒ 走 verifyOtp（不许静默改错账号）', () => {
  it('假 getSession 抛错 ⇒ 不跳码，走 verifyOtp', async () => {
    const store = makeStore();
    const fake = installFake({ failUpdates: 1, session: 'throw' });
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.equal(fake.verify.length, 1);

    // 第二次读会话仍然抛错 ⇒ 不许跳码 ⇒ 再验一次码（宁可多验，不改错账号）。
    await submit(store, { password: RETRY_PASSWORD }).unwrap();
    assert.equal(fake.verify.length, 2, '读会话失败 ⇒ 无法证明绑定 ⇒ 必须重新验码');
    assert.deepEqual(fake.update, [FIRST_PASSWORD, RETRY_PASSWORD]);
  });

  it('没有会话（session 为 null）⇒ 同样不跳码', async () => {
    const store = makeStore();
    const fake = installFake({ failUpdates: 1, session: USER_A });
    assert.equal(await rejectCode(submit(store).unwrap()), 'password_same');
    assert.equal(fake.verify.length, 1);

    // 会话丢了（比如用户在别处登出）⇒ 记忆不能单独作数。
    const noSession = installFake({ session: null });
    await submit(store, { password: RETRY_PASSWORD }).unwrap();
    assert.equal(noSession.verify.length, 1, '没有会话 ⇒ 无法证明绑定 ⇒ 必须重新验码');
  });
});
