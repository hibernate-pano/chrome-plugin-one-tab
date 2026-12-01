/**
 * 商店粘贴文本的 Markdown 剥离（纯函数，2026-12-01）。
 *
 * ── 这个文件防的具体事故 ──────────────────────────────────────────────────
 *
 * Chrome Web Store 的描述框是**纯文本**：`**粗**` / `*斜*` / `` `代码` `` 粘进去
 * 会把记号**原样显示**在商店页上。仓库 `CHROMEWEBSTORE.md` 用这些记号做
 * 「给人读的强调」⇒ 每次粘贴都要人手清一遍 —— 而人手清 = 会漏、会忘、
 * 也可能**清过头**（把 `*.github.com` 的星号一起删掉，那就把真话改坏了）。
 *
 * ⇒ 剥离必须发生在**生成阶段**（`scripts/store-listing-audit.mjs`），
 *   而不是粘贴前的手工步骤。
 *
 * ── 剥「格式标记」，不剥「字符」 ──────────────────────────────────────────
 *
 * 只剥**成对**、且**闭合在词边界**上的记号。孤立的 `*` 一律不剥 ——
 * 商店详情里 `*.github.com`、`2*3` 是**合理内容**，无脑剥会把真话改坏。
 *
 * 三条判据（全部保守，宁可不剥也不误剥）：
 *   ① **成对**：有开有闭、同一行内、内容非空且**不以空白结尾**；
 *   ② **闭合在词边界**：闭记号后面不得紧跟 **ASCII 字母/数字**
 *      ⇒ `a*b*c`、`2*3*4` 不会被当成斜体；`*.example.com` 全文没有闭合伙伴
 *      ⇒ 也不会被当成斜体起点（就算后面另有一对斜体，开记号到那一对之间的
 *      内容以空格结尾，仍不成立）；
 *   ③ `_` 另加一条：开记号前不得是字母/数字/下划线 ⇒ `snake_case_name` 不是斜体。
 *
 * ⚠️ 「字母/数字」这里**只取 ASCII**，这是刻意的窄口径：
 *   中文紧贴闭合记号（`**强调**就…`）是正常排版，若把 CJK 也算进词边界，
 *   仓库这份文案自己就会留下 1 处残留（实测 `**点扩展图标**就会…`）
 *   ⇒ 守卫天天红 ⇒ 等于没有守卫。ASCII 那一侧才是 `2*3` / `a*b*c` 的真实风险。
 *
 * ⚠️ 残留**不自动抹平**：`findResidualMarkers` 只**报告**，调用方据此 exit 非 0，
 *   要人看一眼再改源文件。自动抹平会把「判据写错了」伪装成「文案干净了」。
 *
 * ── 对外约定（复制这个脚本时必须一起带走）────────────────────────────────
 *
 * 把这个生成脚本复制到别的仓库时，**必须同时复制 B 组的三条测试**
 * （`tests/guards/storeListingMarkdownStrip.test.ts`）：
 *   ① 只剥成对记号（孤立 `*` 不动）；
 *   ② 残留就 fail（不许自动抹平）；
 *   ③ `*.example.com` 原样保留。
 * 不带测试的脚本复制 = 把同一个坑挖到第二个地方。
 */

/**
 * 成对记号的判据。四个都是**同一行内**、内容非空且不以空白结尾。
 *
 * `(?<!\*)` / `(?!\*)` 是防 `***粗斜***` 这种三连星把 `**` 与 `*` 互相吃掉；
 * 那种写法本来就不该出现在商店文案里，留着让它变成「残留」由人处理。
 *
 * 斜体（`*`）另加两条**保守**限制，都是实测出来的误剥：
 *   · 开记号后面不得紧跟 `.` —— `*.github.com` 是**通配域名**，不是斜体起点。
 *     只加这一条还不够：一行里出现**两个**域名（`*.github.com、*.gitlab.com`）时，
 *     前一个的 `*` 与后一个的 `*` 会凑成一对（闭合后面是 `.`，不在 ASCII
 *     字母/数字上 ⇒ 词边界判据放行）⇒ 把域名吃掉。所以开记号必须排除 `*.`。
 *   · 开记号前面不得是 ASCII 字母/数字 —— `x*a*` 不是斜体。
 */
const CODE_PAIR = /`(?=\S)([^`\n]*[^`\s])`/g;
const BOLD_PAIR = /(?<!\*)\*\*(?=\S)([^*\n]*[^*\s])\*\*(?!\*|[A-Za-z0-9])/g;
const ITALIC_PAIR = /(?<![*A-Za-z0-9])\*(?!\.)(?=\S)([^*\n]*[^*\s])\*(?!\*|[A-Za-z0-9])/g;
const UNDERSCORE_PAIR = /(?<![A-Za-z0-9_])_(?=\S)([^_\n]*[^_\s])_(?![A-Za-z0-9_])/g;

/** 剥离顺序：先代码（里面可能包着 `**`），再粗体，再斜体，最后下划线。 */
const PASSES = [
  ['code', CODE_PAIR],
  ['bold', BOLD_PAIR],
  ['italic', ITALIC_PAIR],
  ['underscore', UNDERSCORE_PAIR],
];

const fresh = re => new RegExp(re.source, re.flags);

/**
 * 剥掉**成对**的强调/代码记号，留下文字本身。
 *
 * 幂等到「再扫一遍就看得见残留」的程度：剥不掉的（不成对、闭合不在词边界）
 * 一律留着，交给 `findResidualMarkers` 报出来。
 */
export function stripMarkdownEmphasis(text) {
  let out = typeof text === 'string' ? text : '';
  for (const [, re] of PASSES) out = out.replace(fresh(re), '$1');
  return out;
}

/**
 * 扫出**还留在文本里的**记号。
 *
 * 返回值按出现位置排序，每项 `{ kind, index, length }`：
 *   · `code` / `bold` / `italic` / `underscore` —— 成对记号**没被剥掉**
 *     （要么判据不认，要么压根不成对 ⇒ 都是「要人看一眼」的情况）；
 *   · `isolated-asterisk` —— 不属于任何一对的单个 `*`（`*.example.com`、`2*3`）。
 *
 * ⚠️ 孤立的 `*` **照样报**，但它**不会被剥**：它可能是真内容。报出来的意思是
 *   「这里有个星号，请你确认它是不是漏成对的强调记号」。
 */
export function findResidualMarkers(text) {
  const src = typeof text === 'string' ? text : '';
  const findings = [];
  const covered = new Set();

  for (const [kind, re] of PASSES) {
    for (const m of src.matchAll(fresh(re))) {
      findings.push({ kind, index: m.index, length: m[0].length });
      for (let i = m.index; i < m.index + m[0].length; i += 1) covered.add(i);
    }
  }

  for (let i = 0; i < src.length; i += 1) {
    if (src[i] === '*' && !covered.has(i)) {
      findings.push({ kind: 'isolated-asterisk', index: i, length: 1 });
    }
  }

  return findings.sort((a, b) => a.index - b.index);
}

/** 成对记号（`code` / `bold` / `italic` / `underscore`）的条数；孤立 `*` 不算。 */
export function countPairedMarkers(text) {
  return findResidualMarkers(text).filter(f => f.kind !== 'isolated-asterisk').length;
}

/** 人读的位置：`第 12 行第 34 列` + 该行上下文（用于报错与测试断言）。 */
function locateMarker(text, index) {
  const src = typeof text === 'string' ? text : '';
  const before = src.slice(0, Math.max(0, Math.min(index, src.length)));
  const line = before.split('\n').length;
  const col = before.length - before.lastIndexOf('\n');
  const lineText = src.split('\n')[line - 1] ?? '';
  const from = Math.max(0, col - 1 - 30);
  return { line, col, excerpt: lineText.slice(from, from + 70).trim() };
}

/** `{ kind, index }` → 一行可读的报错（`kind` 用中文，位置带行:列与上下文）。 */
export function describeMarker(text, finding) {
  const label =
    {
      code: '代码记号 `…`',
      bold: '粗体记号 **…**',
      italic: '斜体记号 *…*',
      underscore: '斜体记号 _…_',
      'isolated-asterisk': '孤立星号 *',
    }[finding.kind] ?? finding.kind;
  const at = locateMarker(text, finding.index);
  return `${label} @ 第 ${at.line} 行第 ${at.col} 列：${at.excerpt}`;
}
