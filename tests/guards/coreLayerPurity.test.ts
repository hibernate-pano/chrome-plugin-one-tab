/**
 * 「纯层（src/core、src/domain）不许反向依赖 IO 层、不许碰浏览器全局」的守卫。
 *
 * （2026-10-23 第 50 轮只守 `src/core`；2026-12-01 S3 把 `src/domain` 纳入同一套规则，
 *   规则本体只有一份 —— 见 `PURE_LAYER_DIRS`。）
 *
 * ── 这条守卫钉的是什么 ────────────────────────────────────────────────────
 * `src/core` 被约定为**纯判据层**、`src/domain` 被约定为**纯领域层**：
 * 不碰 chrome.* / IndexedDB / 网络，判据与领域逻辑要能拿到 node:test 里
 * **无浏览器直测**。
 *
 * 2026-10-23 实测发现一处方向反了：
 *   `src/core/syncDecision.ts` → `import { checkDeleteFailsafe } from '../sync-backend/failsafe'`
 * —— 判据层 import 了 IO 层。方向反了的后果不是「今天就报错」，而是：
 *   · 以后在 `src/sync-backend/` 下加任何带 IO 的东西，
 *     只要 core 顺着这条边 import，就会被拖进判据层的静态图；
 *   · core 的判据就测不了了（node:test 里没有 chrome.*）；
 *   · 谁在用判据、谁在用 IO，从 import 边上分不出来 ⇒ 以后想收口时无据可依。
 * ⇒ 实现搬到 `src/core/deleteFailsafe.ts`；旧路径 `src/sync-backend/failsafe.ts`
 *   **连同转发垫片一起删掉**（不留 re-export —— 垫片留着，调用方就会漂回去）。
 *
 * ── 为什么 src/domain 也吃同一套规则 ──────────────────────────────────────
 * `src/domain/` 是**三个入口共用的纯层**：service worker 的系统通知、popup 顶栏反馈、
 * 空态 CTA 的反馈。它被放在 domain 而**不是** components，正是因为 SW 不许 import
 * `@/components/**`（分层约束，见 `src/domain/tabGroup/saveFeedbackCopy.ts` 头注释）。
 * 也就是说：domain 一旦顺着某条边 import 了 IO 层，被拖进静态图的不是某个界面，
 * 而是**唯一能保证三个入口说法一致的那一份实现** —— 那时它既测不了、也没法被 SW 用。
 * ⇒ 判据层与领域层在这里是**同一种东西**（纯的、可直测的、无浏览器依赖的），
 *   规则只有一份，扫描目录是一张表。
 *
 * ── 两条规则 ──────────────────────────────────────────────────────────────
 *   **① 依赖方向**：纯层（`src/core/**`、`src/domain/**`）的**运行时** import
 *      不得落在 `src/sync-backend/**` / `src/background/**` / `src/store/**`。
 *      ⚠️ **类型** import 除外（`import type { X } from '../store/y'`
 *      编译后消失，不是运行时依赖）。
 *   **② 浏览器全局**：纯层不得直接碰 `chrome.*` / `document` / `window`，
 *      除非在 `KNOWN_PURE_LAYER_BROWSER_GLOBALS` 里**登记并写清理由**。
 *      ⚠️ **类型位置**同样不算「碰」：`chrome.tabs.Tab` 写在类型注解里
 *      （`src/domain/tabGroup/filters.ts` 有大量这种引用）编译后整行消失，
 *      运行时不会去读那个全局 ⇒ 与类型 import 同一条口径。
 *      这不是给 domain 开的例外：运行时的 `chrome.tabs.remove(...)` 照样被抓
 *      （变异测试 M6 证明），被豁免的只是**编译期就消失**的类型引用。
 *
 * ── 为什么第 ② 条要有「登记」而不是一刀切 ────────────────────────────────
 * 有两处**已知**的边界，它们不是「忘了收口」，而是**收口方式不同**：
 *   · `src/core/mutationProtocol.ts`：默认 sender 就是 `chrome.runtime.sendMessage`
 *     —— 但它是**可注入的默认实现**（`sendMutation(cmd, sender)`），
 *     node:test 注入假 sender 就能直测。把它挪出 core 只会让人以为
 *     「判据层不许有 chrome.*」等于「不许有默认实现」，
 *     而注入点已经存在 ⇒ **不挪，登记**。
 *   · `src/core/runtimeRealm.ts`：`typeof document === 'undefined'`
 *     —— 只**探测**当前 realm，不读写任何浏览器状态。
 *     「我在不在 service worker 里」必须在判据层就地判断 ⇒ **登记**。
 *   · `src/core/workerSafePreload.ts`：构建期代码生成器，
 *     产出的**字符串**里有 document/window。
 *     它不是运行时访问全局 ⇒ AST 看不见那些标识符 ⇒ **天然不触发**，
 *     不需要登记（登记了反而是给未来的读者添噪声）。
 *
 * ── 登记表为什么对**所有**纯层目录生效（而不是只对 src/core） ──────────────
 * 选 (B)：一张表 + 「登记项必须落在某个纯层目录下」的断言。
 *   · 今天 domain 的登记项是空的 ⇒ (A)/(B) 行为完全一致，不存在「为将来留口子」的实际代价；
 *   · 将来 domain 真需要例外时，不用再改一次结构（改结构的那一轮最容易把规则改松）；
 *   · (A) 的坏处不是「今天不安全」，而是**下一次**：结构上的「core 专属」会让人
 *     下意识为 domain 再复制一份表，于是两张表对「什么算例外」口径不一。
 *   · 表能塞进任意路径的风险由断言兜住：登记的文件不在纯层目录下 ⇒ 红。
 *
 * 登记项本身也要被守：**理由太短 ⇒ 红**、**文件不存在 ⇒ 红**、
 * **文件不在纯层目录下 ⇒ 红**、**文件已经不再碰那个全局 ⇒ 红**
 * （登记不许变成没人看的坟场）。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import ts from 'typescript';

import { sourceFiles } from '../_helpers/facadeLoading.ts';
import {
  REPO_ROOT,
  resolveModuleSpec,
  runtimeImportSpecsWithLines,
} from '../_helpers/moduleGraph.ts';

/** 纯层目录（正斜杠、带尾斜杠）：不许反向依赖 IO 层，不许碰浏览器全局。 */
const PURE_LAYER_DIRS = ['src/core/', 'src/domain/'];

/** IO 层目录（纯层不许 import 它们）。 */
const IO_LAYER_PREFIXES = ['src/sync-backend/', 'src/background/', 'src/store/'];

/**
 * 纯层里**已知**的浏览器全局触碰点，以及各自的理由。
 *
 * ⚠️ 这张表只登记「**有意为之**」的例外。新增条目必须写清理由，
 * 不许「先放着再说」—— 登记表只涨不跌就会变成没人看的坟场。
 * ⚠️ 登记项的文件必须落在 `PURE_LAYER_DIRS` 之下（下面有用例守着）：
 * 否则这张表就成了「给任意路径开口子」的地方，规则等于没有。
 */
const KNOWN_PURE_LAYER_BROWSER_GLOBALS: Record<string, string> = {
  'src/core/mutationProtocol.ts':
    '默认 sender 就是 chrome.runtime.sendMessage —— 但它是**可注入的默认实现**' +
    '（sendMutation/sendSyncCommand 都接受 sender 参数，node:test 注入假 sender 就能直测）。' +
    '把它挪出 core 只会让人以为「判据层不许有 chrome.*」等于「不许有默认实现」，' +
    '而注入点已经存在 ⇒ 不挪，登记。',
  'src/core/runtimeRealm.ts':
    '只**探测**当前 realm（typeof document === "undefined"），不读写任何浏览器状态：' +
    '它要回答的是「我在不在 service worker 里」—— 这必须在判据层就地判断，' +
    '挪出去反而会让人以为判据可以随便在页面侧跑。',
};

/** 仓库根相对路径（正斜杠）。 */
function rel(file: string): string {
  return relative(REPO_ROOT, file).replace(/\\/g, '/');
}

/** 某个目录（仓库根相对、带尾斜杠）下的全部源文件（绝对路径）。 */
function layerFiles(prefix: string): string[] {
  const abs = resolve(REPO_ROOT, prefix) + '/';
  return sourceFiles().filter(f => f.startsWith(abs));
}

/** 所有纯层目录下的源文件（绝对路径，按 `PURE_LAYER_DIRS` 顺序）。 */
function pureLayerFiles(): string[] {
  return PURE_LAYER_DIRS.flatMap(layerFiles);
}

/** 一处浏览器全局触碰：碰的是什么、在哪一行。 */
interface BrowserGlobalHit {
  /** `chrome.xxx` / `document` / `window`。 */
  name: string;
  /** 1 起的行号。 */
  line: number;
}

/**
 * 这个文件里**直接**碰到的浏览器全局（`chrome.*` / `document` / `window`）。
 *
 * 用 AST 而不是正则：注释里提到 `chrome.storage` 不算「碰了」，
 * 而 `foo.window`（属性名）也不是全局 window。
 *
 * **类型位置整枝剪掉**（`ts.isTypeNode`）：`chrome.tabs.Tab` 这种类型注解
 * 编译后消失，运行时不会读那个全局 —— 与「类型 import 不算依赖」同一条口径。
 * 反过来，运行时的 `chrome.tabs.remove(1)` / `document.title` 在表达式位置，
 * 不会被剪掉。
 */
function browserGlobalHits(file: string): BrowserGlobalHit[] {
  const text = readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const hits = new Map<string, BrowserGlobalHit>();
  const add = (name: string, node: ts.Node): void => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    hits.set(`${line}:${name}`, { name, line });
  };
  const visit = (node: ts.Node): void => {
    // 类型位置（`chrome.tabs.Tab` / `typeof chrome`）编译后消失 ⇒ 不是运行时访问。
    if (ts.isTypeNode(node)) return;
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'chrome'
    ) {
      add(`chrome.${node.name.text}`, node);
      node.forEachChild(visit);
      return;
    }
    if (ts.isIdentifier(node) && (node.text === 'document' || node.text === 'window')) {
      const parent = node.parent;
      const isPositionOnly =
        (parent && ts.isPropertyAccessExpression(parent) && parent.name === node) ||
        (parent && ts.isPropertyAssignment(parent) && parent.name === node) ||
        (parent && ts.isMethodDeclaration(parent) && parent.name === node) ||
        (parent && ts.isParameter(parent) && parent.name === node) ||
        (parent && ts.isVariableDeclaration(parent) && parent.name === node) ||
        (parent && ts.isBindingElement(parent) && parent.name === node) ||
        (parent && ts.isShorthandPropertyAssignment(parent) && parent.name === node);
      if (!isPositionOnly) add(node.text, node);
    }
    node.forEachChild(visit);
  };
  visit(sf);
  return [...hits.values()];
}

describe('纯层（src/core、src/domain）的依赖方向', () => {
  it('纯层的运行时 import 不得落在 IO 层（类型 import 除外）', () => {
    const offenders: string[] = [];
    for (const file of pureLayerFiles()) {
      for (const { spec, line } of runtimeImportSpecsWithLines(file)) {
        const target = resolveModuleSpec(spec, file);
        if (!target) continue; // 裸包名 = node_modules，不是本仓的层
        const targetRel = rel(target);
        if (IO_LAYER_PREFIXES.some(prefix => targetRel.startsWith(prefix))) {
          offenders.push(`${rel(file)}:${line} → 规则①（依赖方向）：${spec}（→ ${targetRel}）`);
        }
      }
    }
    assert.deepEqual(
      offenders,
      [],
      '纯层目录（src/core、src/domain）的运行时 import 不许落在 IO 层' +
        '（src/core（判据层）不许 import IO 层，src/domain（领域层）同样）：\n' +
        offenders.join('\n') +
        '\n纯层要能在 node:test 里无浏览器直测；反向依赖会把 IO 拖进纯层的静态图。' +
        '修法：把实现搬到 src/core/ 或 src/domain/（判据就该住在纯层），并把旧路径连同转发垫片一起删掉' +
        '（见 src/core/deleteFailsafe.ts）。'
    );
  });

  it('判据层确实住在 src/core（这条守卫本身没扫错目录）', () => {
    const files = layerFiles('src/core/');
    assert.ok(files.length > 10, `src/core 下只找到 ${files.length} 个文件 —— 守卫扫错目录了`);
    assert.ok(
      files.some(f => rel(f) === 'src/core/syncDecision.ts'),
      'src/core/syncDecision.ts 不在扫描范围里 —— 守卫失效'
    );
  });

  it('领域层确实住在 src/domain（这条守卫本身没扫错目录）', () => {
    const files = pureLayerFiles().map(rel);
    for (const required of [
      'src/domain/tabGroup/filters.ts',
      'src/domain/tabGroup/factory.ts',
    ]) {
      assert.ok(
        files.includes(required),
        `${required} 不在扫描范围里 —— 守卫扫错目录了（目录名写错 = 守卫静默变空）`
      );
    }
  });
});

describe('纯层（src/core、src/domain）里的浏览器全局', () => {
  it('不许直接碰 chrome.* / document / window（除非已登记并写清理由）', () => {
    const offenders: string[] = [];
    for (const file of pureLayerFiles()) {
      const hits = browserGlobalHits(file);
      if (hits.length === 0) continue;
      if (rel(file) in KNOWN_PURE_LAYER_BROWSER_GLOBALS) continue;
      for (const hit of hits) {
        offenders.push(`${rel(file)}:${hit.line} → 规则②（浏览器全局）：${hit.name}`);
      }
    }
    assert.deepEqual(
      offenders,
      [],
      '纯层目录（src/core、src/domain）里出现了未登记的浏览器全局：\n' +
        offenders.join('\n') +
        '\n纯层要在 node:test 里无浏览器直测 ⇒ 浏览器全局要么挪走，要么在 ' +
        'KNOWN_PURE_LAYER_BROWSER_GLOBALS 里登记并写清「为什么可以留」。' +
        '（类型注解里的 chrome.* 不算 —— 编译后消失，见 browserGlobalHits 的注释。）'
    );
  });

  it('登记项说得清理由、文件还在、落在纯层目录下、而且那个理由仍然成立', () => {
    for (const [file, why] of Object.entries(KNOWN_PURE_LAYER_BROWSER_GLOBALS)) {
      assert.ok(why.trim().length > 10, `${file} 的登记理由太短（空理由 = 没人知道为什么可以留）`);
      assert.ok(
        PURE_LAYER_DIRS.some(prefix => file.startsWith(prefix)),
        `${file} 不在纯层目录（${PURE_LAYER_DIRS.join('、')}）下 —— 登记表不能给任意路径开口子`
      );
      const abs = resolve(REPO_ROOT, file);
      assert.ok(existsSync(abs), `登记的文件不存在：${file}`);
      const hits = browserGlobalHits(abs);
      assert.ok(
        hits.length > 0,
        `${file} 已经不再碰浏览器全局了 ⇒ 登记项过期，请删掉（登记表只涨不跌就会变成没人看的坟场）`
      );
    }
  });
});
