/**
 * 变异自证：「判据层不许反向依赖 IO 层」这条守卫必须看得见破口。
 *
 * 沙箱的做法见 `tests/_helpers/mutationSandbox.ts`。
 *
 * ⚠️ **为什么这个文件与守卫分开**：沙箱会把整个 `tests/` 目录拷一份再跑守卫
 *   —— 如果守卫自己调用 `runMutationCases`，沙箱里的那份会再开一个沙箱 ⇒
 *   无限递归（实测：整个测试进程挂住）。仓库既有约定也是分开的。
 *
 * ── 这几条分别证明什么 ────────────────────────────────────────────────────
 *
 *   M1 让 `src/core/syncDecision.ts`（判据层）**运行时** import 一个 IO 层的模块
 *      ⇒ 守卫必须变红
 *   M2 同一个 import 写成**类型** import（`import type …`）
 *      ⇒ 守卫必须**仍然绿**（类型 import 编译后消失，不是运行时依赖）
 *   M3 换个写法 import 同一个 core 文件 ⇒ 守卫必须**仍然绿**
 *      （判据钉的是「依赖方向」，不是「import 写在哪一行」）
 *
 * ⚠️ M1 用的目标是 `src/sync-backend/lockedBackendError.ts`（**真实存在**的
 *   IO 层文件），而不是已经搬走的 `sync-backend/failsafe`：
 *   守卫用 `resolveModuleSpec` 解析路径，**解析不到就跳过**——
 *   目标文件一旦不存在，这条变异会「因为模块找不到而红」，
 *   而不是「因为依赖方向错了而红」⇒ 守卫的检测力被换了个不相干的原因顶掉。
 *   ⇒ 变异必须打在**还活着**的 IO 层模块上，测的才是这条规则本身。
 *
 * ── M4 ~ M7：证明 `src/domain` 真的在守卫范围内（2026-12-01 S3）────────────
 *
 *   M4 让 `src/domain/tabGroup/factory.ts`（领域层）**运行时** import 一个 IO 层的模块
 *      ⇒ 守卫必须变红，**而且报错要指出文件与行号**（只红不说在哪，等于没定位）
 *   M5 同一个 import 写成**类型** import ⇒ 守卫必须**仍然绿**
 *      （类型 import 编译后消失 —— 这条口径对 domain 与 core 必须是同一套）
 *   M6 在 `src/domain/tabGroup/savePrecheck.ts` 里加一句运行时的 `chrome.tabs.remove(1)`
 *      ⇒ 守卫必须变红，并指出文件与行号
 *   M7 在同一类文件里加一条**类型**引用 `chrome.tabs.Tab`
 *      ⇒ 守卫必须**仍然绿**（`src/domain/tabGroup/filters.ts` 有大量这种注解；
 *      若把类型引用也算「碰浏览器全局」，这条规则只能靠登记表一片片豁免，形同虚设）
 *
 * ⚠️ 没有 M4/M6，「domain 在扫描范围内」就只是自检用例里的两个文件名 ——
 *   目录还在、守卫却对 domain 的破口视而不见时，自检照样是绿的。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { assertMutationOutcome, runMutationCases } from '../_helpers/mutationSandbox.ts';

const GUARD = 'tests/guards/coreLayerPurity.test.ts';

describe('变异自证：判据层不许反向依赖 IO 层', () => {
  it('变异一：判据层又运行时 import 了 IO 层 ⇒ 守卫必须变红', () => {
    const [outcome] = runMutationCases([
      {
        name: '判据层又依赖回 IO 层',
        testFile: GUARD,
        targets: [
          {
            path: 'src/core/syncDecision.ts',
            mutate: source =>
              source.replace(
                "import { checkDeleteFailsafe } from './deleteFailsafe';",
                "import { checkDeleteFailsafe } from './deleteFailsafe';\n" +
                  "import { isLockedBackendError } from '../sync-backend/lockedBackendError';"
              ),
          },
        ],
        expectRed: true,
        expectedFailure: 'src/core（判据层）不许 import IO 层',
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, true, '把判据层对 IO 层的依赖改回来');
  });

  it('变异二：换成**类型** import ⇒ 守卫必须仍然绿', () => {
    const [outcome] = runMutationCases([
      {
        name: '依赖改成类型 import',
        testFile: GUARD,
        targets: [
          {
            path: 'src/core/syncDecision.ts',
            mutate: source =>
              source.replace(
                "import { checkDeleteFailsafe } from './deleteFailsafe';",
                "import type { LockedBackendError } from '../sync-backend/lockedBackendError';\n" +
                  "import { checkDeleteFailsafe } from './deleteFailsafe';"
              ),
          },
        ],
        expectRed: false,
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, false, '把对 IO 层的依赖改成类型 import（编译后消失，不算依赖）');
  });

  it('变异三：换个写法 import 同一个 core 文件 ⇒ 守卫必须仍然绿', () => {
    const [outcome] = runMutationCases([
      {
        name: '换个写法 import core 内的文件',
        testFile: GUARD,
        targets: [
          {
            path: 'src/core/syncDecision.ts',
            mutate: source =>
              source.replace(
                "import { checkDeleteFailsafe } from './deleteFailsafe';",
                "import { checkDeleteFailsafe } from './deleteFailsafe.ts';"
              ),
          },
        ],
        expectRed: false,
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, false, '把 import 改成带扩展名的等价写法');
  });
});

describe('变异自证：领域层（src/domain）也在守卫范围内', () => {
  it('变异四：领域层又运行时 import 了 IO 层 ⇒ 守卫必须变红，并指出文件与行号', () => {
    const [outcome] = runMutationCases([
      {
        name: '领域层又依赖回 IO 层',
        testFile: GUARD,
        targets: [
          {
            path: 'src/domain/tabGroup/factory.ts',
            mutate: source =>
              source.replace(
                "import { nanoid } from '@reduxjs/toolkit';",
                "import { nanoid } from '@reduxjs/toolkit';\n" +
                  "import { isLockedBackendError } from '../../sync-backend/lockedBackendError';"
              ),
          },
        ],
        expectRed: true,
        // 整行钉住：文件 + 行号 + 规则 + 解析到的 IO 层目标。少任何一段都定位不到。
        expectedFailure:
          'src/domain/tabGroup/factory.ts:2 → 规则①（依赖方向）：' +
          '../../sync-backend/lockedBackendError（→ src/sync-backend/lockedBackendError.ts）',
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, true, '把领域层对 IO 层的依赖改回来');
  });

  it('变异五：领域层的依赖改成**类型** import ⇒ 守卫必须仍然绿', () => {
    const [outcome] = runMutationCases([
      {
        name: '领域层的依赖改成类型 import',
        testFile: GUARD,
        targets: [
          {
            path: 'src/domain/tabGroup/factory.ts',
            mutate: source =>
              source.replace(
                "import { nanoid } from '@reduxjs/toolkit';",
                "import type { LockedBackendError } from '../../sync-backend/lockedBackendError';\n" +
                  "import { nanoid } from '@reduxjs/toolkit';"
              ),
          },
        ],
        expectRed: false,
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, false, '把领域层对 IO 层的依赖改成类型 import（编译后消失，不算依赖）');
  });

  it('变异六：领域层运行时碰 chrome.* ⇒ 守卫必须变红，并指出文件与行号', () => {
    const [outcome] = runMutationCases([
      {
        name: '领域层运行时碰 chrome.tabs',
        testFile: GUARD,
        targets: [
          {
            path: 'src/domain/tabGroup/savePrecheck.ts',
            mutate: source =>
              source.replace(
                '  const includePinned = options.includePinned ?? false;',
                '  const includePinned = options.includePinned ?? false;\n' +
                  '  chrome.tabs.remove(1);'
              ),
          },
        ],
        expectRed: true,
        expectedFailure:
          'src/domain/tabGroup/savePrecheck.ts:52 → 规则②（浏览器全局）：chrome.tabs',
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, true, '让领域层运行时碰 chrome.tabs');
  });

  it('变异七：领域层只在**类型注解**里写 chrome.tabs.Tab ⇒ 守卫必须仍然绿', () => {
    const [outcome] = runMutationCases([
      {
        name: '领域层加一条 chrome.tabs.Tab 类型引用',
        testFile: GUARD,
        targets: [
          {
            path: 'src/domain/tabGroup/pickDominantTab.ts',
            mutate: source =>
              source.replace(
                "import type { Tab } from '@/types/tab';",
                "import type { Tab } from '@/types/tab';\n" +
                  'type MutationProbeTab = chrome.tabs.Tab;'
              ),
          },
        ],
        expectRed: false,
      },
    ]);
    assert.ok(outcome, '变异必须真的跑起来');
    assertMutationOutcome(outcome, false, '在领域层加一条类型位置的 chrome.tabs.Tab 引用');
  });
});
