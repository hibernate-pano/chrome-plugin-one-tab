/**
 * 出包必须排除 `.htaccess`（单元 A，2026-12-01）。
 *
 * ── 这个文件防的具体事故 ──────────────────────────────────────────────────
 *
 * Vite 会把 `public/.htaccess`（Apache 的 favicon 重写规则，331 B）原样拷进
 * `dist/`。`package-extension.js` 的 zip 排除列表只有 `*.DS_Store` `*.git*`
 * ⇒ 上架 zip 里夹带一个**对 Chrome 毫无意义**的服务器配置文件（Chrome 不读
 * Apache 配置，审核员却要看这个包里有什么）。
 *
 * `public/.htaccess` **不能删** —— 静态站（promo-site 部署）还在用它。
 * ⇒ 只在**出包**这一步排掉。
 *
 * ── 判据为什么不写「源码里出现了 `*.htaccess`」 ───────────────────────────
 *
 * 那种断言零检测力：`-x` 列表写错位置、写成 `.htaccess`（只匹配根目录）、
 * 或者 `zip` 调用被换成别的参数，它照样绿。这里**真的跑一遍 zip**：
 * 造一个含根目录与子目录 `.htaccess` 的 dist，跑**真实的** `package-extension.js`
 * （脚本副本，不是重写的假脚本），再 `unzip -l` 看包里还剩什么。
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel: string): string => readFileSync(resolve(ROOT, rel), 'utf8');

/** 形态合法的桩 key（真 key 是 208 字符的 JWT；出包闸要它才能放行）。 */
const GOOD_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.ciBuildOnlyDummySignatureNotARealKey_0000000000000000000000000';

type PackageResult = { status: number | null; output: string; entries: string[] };

/**
 * 在临时目录里造一个 dist（含根目录与子目录的 `.htaccess`、`.DS_Store`、
 * `.git` 痕迹、一份 `.map`），跑真实的 `package-extension.js`，返回包内条目。
 */
function packageFixture(): PackageResult {
  const tmp = mkdtempSync(join(tmpdir(), 'tapstack-htaccess-'));
  copyFileSync(join(ROOT, 'package-extension.js'), join(tmp, 'package-extension.js'));
  mkdirSync(join(tmp, 'scripts', 'lib'), { recursive: true });
  copyFileSync(
    join(ROOT, 'scripts', 'lib', 'supabaseBuildGate.mjs'),
    join(tmp, 'scripts', 'lib', 'supabaseBuildGate.mjs')
  );

  const dist = join(tmp, 'dist');
  mkdirSync(join(dist, 'icons'), { recursive: true });
  mkdirSync(join(dist, 'assets'), { recursive: true });
  mkdirSync(join(dist, 'nested'), { recursive: true });
  writeFileSync(
    join(dist, 'manifest.json'),
    JSON.stringify({ name: 'x', version: JSON.parse(read('manifest.json')).version }),
    'utf8'
  );
  writeFileSync(
    join(dist, 'assets', 'index.js'),
    `const u="https://reccclnaxadbuccsrwmg.supabase.co";const k="${GOOD_KEY}";`,
    'utf8'
  );
  for (const icon of ['icon16.png', 'icon48.png', 'icon128.png']) {
    writeFileSync(join(dist, 'icons', icon), 'png', 'utf8');
  }
  // 要排除的三类东西：根目录 .htaccess、子目录 .htaccess、.DS_Store
  writeFileSync(join(dist, '.htaccess'), 'RewriteEngine On\n', 'utf8');
  writeFileSync(join(dist, 'nested', '.htaccess'), 'RewriteEngine On\n', 'utf8');
  writeFileSync(join(dist, '.DS_Store'), 'junk', 'utf8');

  const run = spawnSync(process.execPath, ['package-extension.js'], { cwd: tmp, encoding: 'utf8' });
  const zipPath = join(tmp, 'chrome-extension.zip');
  if (!existsSync(zipPath)) {
    return { status: run.status, output: `${run.stdout ?? ''}${run.stderr ?? ''}`, entries: [] };
  }
  const list = spawnSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' });
  const entries = (list.stdout ?? '').split('\n').map(s => s.trim()).filter(Boolean);
  return { status: run.status, output: `${run.stdout ?? ''}${run.stderr ?? ''}`, entries };
}

describe('出包排除 `.htaccess`', () => {
  const result = packageFixture();

  it('打包本身成功（排除规则不能把正常出包搞坏）', () => {
    assert.equal(result.status, 0, `打包不该失败：${result.output}`);
  });

  it('包内一个 `.htaccess` 都没有（根目录与子目录都算）', () => {
    const offenders = result.entries.filter(e => e.endsWith('.htaccess'));
    assert.deepEqual(offenders, [], `上架包里不许有 .htaccess：${offenders.join(', ')}`);
  });

  it('包内的其它文件照旧（只少了被排除的那几个）', () => {
    for (const keep of ['manifest.json', 'assets/index.js', 'icons/icon128.png', 'nested/']) {
      assert.ok(result.entries.includes(keep), `包里必须还有 ${keep}`);
    }
    assert.ok(!result.entries.some(e => e.endsWith('.DS_Store')), '.DS_Store 仍须被排除');
  });

  it('`public/.htaccess` 本身必须还在（静态站还在用它）', () => {
    const src = resolve(ROOT, 'public', '.htaccess');
    assert.ok(existsSync(src), 'public/.htaccess 不许删 —— 静态站的重写规则靠它');
  });

  it('排除模式覆盖任意子目录（`*.htaccess` 而不是 `.htaccess`）', () => {
    // zip 的 `-x` 模式是通配匹配归档内路径：`*.htaccess` 匹配任意层级。
    // 这里用一次独立的最小复现钉住这个事实 —— 若 zip 行为变了，这条先红。
    const tmp = mkdtempSync(join(tmpdir(), 'tapstack-zipglob-'));
    mkdirSync(join(tmp, 'deep', 'deeper'), { recursive: true });
    writeFileSync(join(tmp, 'a.txt'), 'a', 'utf8');
    writeFileSync(join(tmp, '.htaccess'), 'x', 'utf8');
    writeFileSync(join(tmp, 'deep', 'deeper', '.htaccess'), 'x', 'utf8');
    const zipPath = join(tmp, 'out.zip');
    spawnSync('zip', ['-r', zipPath, '.', '-x', '*.htaccess'], { cwd: tmp, encoding: 'utf8' });
    const list = spawnSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' });
    const entries = (list.stdout ?? '').split('\n').map(s => s.trim()).filter(Boolean);
    assert.deepEqual(
      entries.filter(e => e.endsWith('.htaccess')),
      [],
      '`*.htaccess` 必须同时覆盖根目录与任意子目录'
    );
    assert.ok(entries.includes('a.txt'));
  });
});
