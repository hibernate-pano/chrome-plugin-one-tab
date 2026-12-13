// 商店状态「四措辞」守卫（RELEASE-RECORD-STANDARD.md §2）。
//
// 为什么需要它：§2 规定商店状态只允许四种措辞 —— 待提审 / 已提交审核 /
// 已发布（YYYY-MM-DD）/ 未上架（并入 X.Y.Z），并明令禁止「裸已提交」与
// 「没有公开页实证的已发布」。但 §2 本身只是一段文字：没有任何东西会在
// 有人写「已上架」「已提审」或「已发布」而不带日期时变红。这条守卫把那段
// 文字变成门禁。
//
// 与既有守卫的边界（不重复打架）：
//   · tests/docsAlignment.test.ts 只校「已发布（date）」行的**公开页 Updated 读数
//     形态**，且明确§2.1 说明它**不校**证据里的 Version 是否等于版本号。
//     本文件**不**重查 Updated 读数，只查「措辞是否属于四措辞」这一层。
//     「已发布必须带公开页实证」的『实证是否留存』由 docsAlignment 负责；
//     本文件负责『已发布必须以（YYYY-MM-DD）形态写出』这一更靠前的形状。
//   · tests/guards/storeChangelogStructure.test.ts 只校版本历史表的**结构**
//     （四列、状态格非空），不校措辞。
//
// ── 作用域与「历史豁免」的取舍（重要，改本文件前先读）──────────────────────
//
// 本仓库的版本历史表跨越 1.17 → 1.33，几十行里混着 已上架 / 已提审 / 未提审 /
// 未发布 / 未单独提审 / Published 等 §2 之前的旧措辞。§2 是 2026-12-01 才立的，
// 这些行都写在它之前。**把它们逐行改写成四措辞等于篡改历史台账**（会动到每一行的
// 措辞与日期判断），超出了本审计「代码/测试越少改越好、历史记录保持原样」的范围。
//
// 所以本守卫的口径是：
//   1. **措辞全集被钉死**：版本历史表每一行的状态格，其「领头状态词」要么是四措辞之一
//      （canonical），要么落在**冻结的 legacy 旧措辞集合**里；出现任何第三种写法
//      （新造的措辞）→ 红。这样「有人新写一个不认识的词」不会漏网。
//   2. **旧措辞条数被钉死**：legacy 行数必须精确等于冻结值。新增一行旧措辞 → 红；
//      把某行规范成四措辞 → 也要同步下调冻结值（一次显式、可评审的改动）。
//   3. **最新一版必须是四措辞**：标准是往前生效的 —— 新增/最新的那一版不许再用旧措辞。
//   4. **§2 明令禁止的两条永远不许出现**：裸 `已提交`（必须是「已提交审核」）、
//      无日期的 `已发布`（必须是「已发布（YYYY-MM-DD）」）。这两条对**所有**行生效。
//   5. RELEASE-NOTES 顶部最新小节标题的状态、以及每个 `### 商店状态` 字段，必须是四措辞。
//
// 【给下一个人】不要为了让本守卫变绿去把历史行改写成四措辞 —— 那是**改历史**，
// 不是修 bug。历史表的措辞保持原样；只有最新一版与新写入的行必须用四措辞。
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string): string => readFileSync(resolve(ROOT, rel), 'utf8');

const STORE = read('CHROMEWEBSTORE.md');
const NOTES = read('docs/RELEASE-NOTES.md');

/** §2 四措辞（领头匹配；表格格后面常带 `**` 与证据正文，所以只锚定开头）。 */
const CANONICAL: RegExp[] = [
  /^待提审/,
  /^已提交审核/,
  /^已发布（\d{4}-\d{2}-\d{2}）/,
  /^未上架（并入 \d+\.\d+\.\d+）/,
];

/**
 * 冻结的旧措辞集合（§2 之前的历史行会用，见文件头「历史豁免」）。
 * 只用于**识别并计数**历史行，绝不是「也允许继续这么写」。
 */
const LEGACY: RegExp[] = [
  /^已上架/,
  /^已提审/,
  /^未提审/,
  /^未发布/,
  /^未单独提审/,
  /^未上架(?!（并入 )/, // 未上架 + 非「并入」形态（如「未上架（仅 git tag）」）
  /^Published/,
  /^未确认/,
  /^已被/,
  /^已提交商店审核/, // 极早期写法
];

/** §2 明令禁止的两条写法（对全部行生效）。 */
const BANNED: Array<{ name: string; re: RegExp }> = [
  { name: '裸「已提交」（应为「已提交审核」）', re: /^已提交(?!审核)/ },
  { name: '「已发布」缺（YYYY-MM-DD）', re: /^已发布(?!（\d{4}-\d{2}-\d{2}）)/ },
];

/** 冻结值：当前版本历史表里 legacy 旧措辞的精确行数（规范一行就要下调一个）。 */
const FROZEN_STORE_LEGACY_ROWS = 40;
/** 被检查的版本历史数据行下限（防止「检查 0 行也全绿」）。 */
const MIN_STORE_ROWS = 50;

type Kind = 'canonical' | 'legacy' | 'forbidden' | 'unknown';

/** 去掉 Markdown 粗体标记与前导非字母字符（空白/警示 emoji），取「领头状态词」用于分类。 */
function leadingStatus(cell: string): string {
  return cell
    .replace(/\*\*/g, '')
    .replace(/^[^\p{L}]+/u, '')
    .trim();
}

/** 把一个状态格的领头词分类。这是本守卫的判据核心 —— 它必须真的能命中。 */
function classifyStatus(cell: string): { kind: Kind; token: string } {
  const token = leadingStatus(cell);
  if (CANONICAL.some((re) => re.test(token))) return { kind: 'canonical', token };
  if (LEGACY.some((re) => re.test(token))) return { kind: 'legacy', token };
  if (BANNED.some((b) => b.re.test(token))) return { kind: 'forbidden', token };
  return { kind: 'unknown', token };
}

/** 用「跳过转义竖线」的规则把表格行切成内层单元格（转义 `\|` 属于内容）。 */
function splitRow(row: string): string[] {
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < row.length; i += 1) {
    const ch = row[i];
    if (ch === '\\' && row[i + 1] === '|') {
      cur += '|';
      i += 1;
      continue;
    }
    if (ch === '|') {
      cells.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  cells.push(cur);
  return cells;
}

const innerCells = (row: string): string[] => splitRow(row).map((c) => c.trim()).slice(1, -1);

/** CHROMEWEBSTORE 版本历史表的数据行（版本 / 日期 / 变更 / 状态）。 */
function storeHistoryRows(): Array<{ line: number; version: string; status: string }> {
  const section = STORE.split('## Version History')[1]?.split('\n## ')[0];
  assert.ok(section, 'CHROMEWEBSTORE.md 里找不到「## Version History」一节（判据锚点丢了）');
  const out: Array<{ line: number; version: string; status: string }> = [];
  section.split('\n').forEach((row, idx) => {
    if (!/^\|\s*\d+\.\d+\.\d+\s*\|/.test(row)) return;
    const c = innerCells(row);
    if (c.length !== 4) return; // 结构问题交给 storeChangelogStructure.test.ts
    out.push({ line: idx, version: c[0], status: c[3] });
  });
  return out;
}

/** RELEASE-NOTES 顶部最新一节的状态词（`## vX.Y.Z（date，STATUS）`）。 */
function newestNotesStatus(): { version: string; status: string } {
  const line = NOTES.split('\n').find((l) => /^##\s+v\d+\.\d+\.\d+/.test(l));
  assert.ok(line, 'RELEASE-NOTES.md 里找不到任何 `## vX.Y.Z（…）` 小节标题');
  const m = line.match(/^##\s+(v\d+\.\d+\.\d+)（\d{4}-\d{2}-\d{2}，(.+)）\s*$/);
  assert.ok(
    m,
    `RELEASE-NOTES.md 最新一节标题不符合 §1 字段 1 的格式（## vX.Y.Z（YYYY-MM-DD，商店状态））：${line}`
  );
  return { version: m[1], status: m[2] };
}

/** RELEASE-NOTES 里所有 `### 商店状态` 字段的值（标题下第一行非空内容）。 */
function storeStatusFields(): Array<{ line: number; status: string }> {
  const lines = NOTES.split('\n');
  const out: Array<{ line: number; status: string }> = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!/^###\s*商店状态/.test(lines[i])) continue;
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j += 1;
    out.push({ line: i + 1, status: (lines[j] ?? '').replace(/[`*]/g, '').trim() });
  }
  return out;
}

describe('商店状态措辞：判据本身能命中（规则自测）', () => {
  it('四措辞各算 canonical，旧措辞算 legacy，禁语算 forbidden，新写法算 unknown', () => {
    assert.equal(classifyStatus('待提审').kind, 'canonical');
    assert.equal(classifyStatus('**已提交审核**（回包 OK）').kind, 'canonical');
    assert.equal(classifyStatus('**已发布（2026-12-02）**。公开页实证…').kind, 'canonical');
    assert.equal(classifyStatus('未上架（并入 1.32.0）').kind, 'canonical');
    // 旧措辞：应当被识别为 legacy（而不是被误当 canonical 或 forbidden）
    assert.equal(classifyStatus('**已上架**（2026-11-12…）').kind, 'legacy');
    assert.equal(classifyStatus('未上架（仅 git tag）').kind, 'legacy');
    assert.equal(classifyStatus('Published').kind, 'legacy');
    // §2 禁语：真的能抓到
    assert.equal(classifyStatus('已提交').kind, 'forbidden');
    assert.equal(classifyStatus('已发布').kind, 'forbidden');
    // 新造的、不认识的写法：既非 canonical 也非 legacy/禁语
    assert.equal(classifyStatus('已经上线了').kind, 'unknown');
  });
});

describe('CHROMEWEBSTORE.md 版本历史表：状态措辞受控', () => {
  const rows = storeHistoryRows();

  it('至少检查到足够多的数据行（防「0 行也全绿」）', () => {
    assert.ok(
      rows.length >= MIN_STORE_ROWS,
      `版本历史数据行只有 ${rows.length} 行，少于下限 ${MIN_STORE_ROWS} —— 判据锚点可能丢了或被改坏`
    );
  });

  it('每一行要么是四措辞，要么是冻结的旧措辞；出现禁语或新写法即红', () => {
    const problems: string[] = [];
    for (const r of rows) {
      const { kind, token } = classifyStatus(r.status);
      if (kind === 'canonical' || kind === 'legacy') continue;
      const label = kind === 'forbidden' ? '§2 禁语' : '不认识的写法';
      problems.push(`v${r.version}（表格第 ${r.line} 行）状态「${token}」是${label}`);
    }
    assert.deepEqual(problems, [], problems.join('\n'));
  });

  it('旧措辞行数必须精确等于冻结值（新增旧措辞/静默改写都会被发现）', () => {
    const legacy = rows.filter((r) => classifyStatus(r.status).kind === 'legacy');
    assert.equal(
      legacy.length,
      FROZEN_STORE_LEGACY_ROWS,
      `版本历史表里 legacy 旧措辞行数为 ${legacy.length}，冻结值为 ${FROZEN_STORE_LEGACY_ROWS}。` +
        `\n· 新增了旧措辞行 → 请改用四措辞；\n· 把某行规范成了四措辞 → 请同步下调 FROZEN_STORE_LEGACY_ROWS。` +
        `\n当前 legacy 行：${legacy.map((r) => 'v' + r.version).join(', ')}`
    );
  });

  it('最新一版（表首行）的商店状态必须用四措辞', () => {
    assert.ok(rows.length > 0, '版本历史表没有数据行');
    const newest = rows[0];
    const { kind, token } = classifyStatus(newest.status);
    assert.equal(
      kind,
      'canonical',
      `最新一版 v${newest.version} 的状态「${token}」不是四措辞 —— ` +
        '标准对新增/最新一版生效，不许再用旧措辞'
    );
  });
});

describe('docs/RELEASE-NOTES.md：最新小节与商店状态字段用四措辞', () => {
  it('最新一版小节标题的状态是四措辞', () => {
    const { version, status } = newestNotesStatus();
    const { kind, token } = classifyStatus(status);
    assert.equal(
      kind,
      'canonical',
      `RELEASE-NOTES 最新一版 ${version} 的状态「${token}」不是四措辞（§1 字段 1 / §2）`
    );
  });

  it('每个 `### 商店状态` 字段的值都是四措辞', () => {
    const fields = storeStatusFields();
    // 下限：至少要检查到 1 个「商店状态」字段，否则判据等于没生效
    assert.ok(fields.length >= 1, '没有找到任何 `### 商店状态` 字段 —— 判据锚点丢了');
    const problems: string[] = [];
    for (const f of fields) {
      const { kind, token } = classifyStatus(f.status);
      if (kind === 'canonical') continue;
      problems.push(`docs/RELEASE-NOTES.md:${f.line} 「商店状态」值「${token}」不是四措辞`);
    }
    assert.deepEqual(problems, [], problems.join('\n'));
  });
});
