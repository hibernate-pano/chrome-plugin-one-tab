/**
 * 商店粘贴文本的 markdown 剥离（单元 B，2026-12-01）。
 *
 * ── 这个文件防的具体事故 ──────────────────────────────────────────────────
 *
 * Chrome Web Store 的描述框是**纯文本**。`CHROMEWEBSTORE.md` 用 `**粗**` 做
 * 「给人读的强调」，粘进后台就会把星号**原样显示**在商店页上。以前靠人粘之前
 * 手工跑一条 `s.replace(…)` 正则清一遍 —— 而那条正则会把
 * `*.github.com` / `2*3` 这类**真内容**里的星号一起删掉（把真话改坏），
 * 而且「人记得跑」这件事本身不可靠。
 *
 * ⇒ 剥离改到**生成阶段**（`scripts/store-listing-audit.mjs` + 
 *   `scripts/lib/storeListingMarkdown.mjs`），判据**保守**：
 *   只剥**成对**且**闭合在词边界**上的记号，孤立 `*` 一个字符都不动。
 *
 * ── 对外约定（复制脚本时必须一起带走）────────────────────────────────────
 *
 * 把生成脚本复制到别的仓库时，**必须同时复制本文件的三条判据**：
 *   ① 只剥成对记号（孤立 `*` 不动）；
 *   ② 残留就 fail（不许自动抹平）；
 *   ③ `*.example.com` 原样保留。
 * 不带测试的脚本复制 = 把同一个坑挖到第二个地方。
 *
 * ── 判据为什么这么窄 ──────────────────────────────────────────────────────
 *
 * · **孤立 `*` 一律不剥**：`*.github.com`、`2*3` 是合理内容。
 * · **闭合必须在词边界**（后面不是 ASCII 字母/数字）：`a*b*c` 不是斜体。
 * · **CJK 不算词边界违例**：中文紧贴闭合记号（`**强调**就…`）是正常排版 ——
 *   若把 CJK 也算进去，仓库这份文案自己就会留下 1 处残留（实测
 *   `**点扩展图标**就会…`）⇒ 守卫天天红 ⇒ 等于没有守卫。
 * · **残留不自动抹平**：残留 = 「判据与源文件有一处不一致」，要么改源文件、
 *   要么改判据，都得人拍板；自动抹平会把两者都藏起来。
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  countPairedMarkers,
  findResidualMarkers,
  stripMarkdownEmphasis,
} from '../../scripts/lib/storeListingMarkdown.mjs';
import { extractRepoListing } from '../../scripts/store-listing-judge.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel: string): string => readFileSync(resolve(ROOT, rel), 'utf8');

const STORE = read('CHROMEWEBSTORE.md');

/** 生成脚本现在真正输出的那段文本（与 `--print-text` 同一条路径）。 */
function generatedPasteText(markdown: string): string {
  const repo = extractRepoListing(markdown);
  return stripMarkdownEmphasis(
    [
      '## Short Description',
      repo.shortDescription,
      '',
      '## Detailed Description',
      repo.detailedDescription,
    ].join('\n')
  );
}

describe('① 只剥成对记号', () => {
  it('粗体 / 斜体 / 下划线斜体 / 代码 都被剥掉，文字本身留下', () => {
    assert.equal(stripMarkdownEmphasis('**点扩展图标**就会打开管理器'), '点扩展图标就会打开管理器');
    assert.equal(stripMarkdownEmphasis('**锁定的会话**，可以反复使用'), '锁定的会话，可以反复使用');
    assert.equal(stripMarkdownEmphasis('*斜体*文字'), '斜体文字');
    assert.equal(stripMarkdownEmphasis('_斜体_文字'), '斜体文字');
    assert.equal(stripMarkdownEmphasis('运行 `pnpm package` 出包'), '运行 pnpm package 出包');
  });

  it('孤立 `*` 一个字符都不动（`2*3`、`*.example.com`、`a*b*c`）', () => {
    for (const text of ['2*3 等于 6', '访问 *.example.com 看看', 'a*b*c 不是斜体']) {
      assert.equal(stripMarkdownEmphasis(text), text, `不许改动：${text}`);
    }
  });

  it('闭合不在词边界（后面紧跟 ASCII 字母/数字）⇒ 不当成一对', () => {
    assert.equal(stripMarkdownEmphasis('**a**b'), '**a**b');
    assert.equal(stripMarkdownEmphasis('*a*1'), '*a*1');
  });

  it('`snake_case` 不是下划线斜体', () => {
    assert.equal(stripMarkdownEmphasis('snake_case_name'), 'snake_case_name');
  });
});

describe('② `*.example.com` 必须原样保留（防止剥离写得太狠）', () => {
  it('与成对记号混排时，域名的星号一个字符都不能少', () => {
    const input = '**重要**：访问 *.example.com 或 2*3，运行 `npm test` 即可。';
    assert.equal(
      stripMarkdownEmphasis(input),
      '重要：访问 *.example.com 或 2*3，运行 npm test 即可。'
    );
  });

  it('同一行多个域名时也全部保留', () => {
    const input = '支持 *.github.com、*.gitlab.com 与 *.example.com';
    assert.equal(stripMarkdownEmphasis(input), input);
  });

  it('整篇生成的待粘贴文本里，`*.` 开头的域名没有被吃掉', () => {
    const text = generatedPasteText('**Detailed Description** [REQUIRED]\n\n见 *.example.com 与 **粗体**。\n\n**Category**\n');
    assert.match(text, /\*\.example\.com/, '域名必须原样保留');
    assert.match(text, /见 /);
    assert.doesNotMatch(text, /\*\*/, '成对粗体必须被剥掉');
  });
});

describe('③ 残留即 fail（不自动抹平）', () => {
  /** 在临时目录里跑一份**真实的**生成脚本（脚本副本，不是重写的假脚本）。 */
  function runAuditWith(markdown: string): { status: number | null; stdout: string; stderr: string } {
    const tmp = mkdtempSync(join(tmpdir(), 'tapstack-listing-'));
    mkdirSync(join(tmp, 'scripts', 'lib'), { recursive: true });
    mkdirSync(join(tmp, 'tests', 'fixtures'), { recursive: true });
    copyFileSync(join(ROOT, 'scripts', 'store-listing-audit.mjs'), join(tmp, 'scripts', 'store-listing-audit.mjs'));
    copyFileSync(join(ROOT, 'scripts', 'store-listing-judge.mjs'), join(tmp, 'scripts', 'store-listing-judge.mjs'));
    copyFileSync(
      join(ROOT, 'scripts', 'lib', 'storeListingMarkdown.mjs'),
      join(tmp, 'scripts', 'lib', 'storeListingMarkdown.mjs')
    );
    copyFileSync(
      join(ROOT, 'tests', 'fixtures', 'store-listing-live-2026-10-23.html'),
      join(tmp, 'tests', 'fixtures', 'store-listing-live-2026-10-23.html')
    );
    writeFileSync(join(tmp, 'CHROMEWEBSTORE.md'), markdown, 'utf8');
    const res = spawnSync(
      process.execPath,
      ['scripts/store-listing-audit.mjs', '--offline'],
      { cwd: tmp, encoding: 'utf8' }
    );
    return { status: res.status, stdout: res.stdout ?? '', stderr: res.stderr ?? '' };
  }

  it('源文件里塞回一段**不成对**的粗体记号 ⇒ 退出码非 0 且报出行:列', () => {
    const injected = STORE.replace(
      '**Detailed Description** [REQUIRED]',
      '**Detailed Description** [REQUIRED]\n\n**这是残留的粗体'
    );
    assert.notEqual(injected, STORE, '变异必须真的改了文本');
    const r = runAuditWith(injected);
    assert.equal(r.status, 3, `残留必须让体检失败（实际退出码 ${r.status}）：${r.stderr}`);
    assert.match(r.stderr, /残留/);
    assert.match(r.stderr, /第 \d+ 行第 \d+ 列/, '必须指出位置，而不是只说「有问题」');
  });

  it('闭合不在词边界（`**粗**bold`）也算残留 ⇒ 退出码 3', () => {
    const injected = STORE.replace(
      '**Detailed Description** [REQUIRED]',
      '**Detailed Description** [REQUIRED]\n\n**这是残留的粗体**bold'
    );
    const r = runAuditWith(injected);
    assert.equal(r.status, 3, `判据不认的记号必须报出来（实际退出码 ${r.status}）：${r.stderr}`);
    assert.match(r.stderr, /第 \d+ 行第 \d+ 列/);
  });

  it('孤立星号（`*.example.com`）也要报出来 ⇒ 退出码 3', () => {
    const injected = STORE.replace(
      '**Detailed Description** [REQUIRED]',
      '**Detailed Description** [REQUIRED]\n\n见 *.example.com 的说明'
    );
    const r = runAuditWith(injected);
    assert.equal(r.status, 3, `孤立星号必须被人看见（实际退出码 ${r.status}）：${r.stderr}`);
    assert.match(r.stderr, /孤立星号/);
    assert.match(r.stderr, /第 \d+ 行第 \d+ 列/);
  });

  it('成对且闭合在词边界的 `**粗**` 会被剥掉（不是残留 —— 这正是本单元要的效果）', () => {
    const injected = STORE.replace(
      '**Detailed Description** [REQUIRED]',
      '**Detailed Description** [REQUIRED]\n\n**这是正常的粗体**，应当被剥掉。'
    );
    const r = runAuditWith(injected);
    assert.notEqual(r.status, 3, `可剥的成对记号不该被当成残留：${r.stderr}`);
    assert.doesNotMatch(r.stderr, /残留/);
    assert.match(r.stdout, /这是正常的粗体，应当被剥掉/, '记号被剥、文字留下');
  });

  it('残留的记号不被抹平（报告里的原文仍在）', () => {
    const injected = STORE.replace(
      '**Detailed Description** [REQUIRED]',
      '**Detailed Description** [REQUIRED]\n\n**这是残留的粗体'
    );
    const r = runAuditWith(injected);
    assert.match(r.stderr, /这是残留的粗体/, '要人看得见那一处原文');
  });

  it('当前源文件没有残留 ⇒ 残留闸放行（退出码不是 3）', () => {
    const r = runAuditWith(STORE);
    assert.notEqual(r.status, 3, `干净源文件不该被残留闸拦下：${r.stderr}`);
    assert.doesNotMatch(r.stderr, /残留/);
  });

  it('残留判据看得见未剥掉的记号（纯函数自证）', () => {
    const findings = findResidualMarkers('**没闭合的粗体 与 *孤立星号');
    assert.ok(findings.length > 0, '判据必须能看见残留');
    assert.ok(
      findings.some(f => f.kind === 'isolated-asterisk'),
      '孤立星号必须被报出来（它可能是漏成对的强调记号）'
    );
  });
});

describe('④ 生成文本的成对记号计数为 0', () => {
  it('`CHROMEWEBSTORE.md` 生成的待粘贴文本里没有任何成对记号', () => {
    const text = generatedPasteText(STORE);
    assert.equal(countPairedMarkers(text), 0, '成对记号必须全部剥掉');
    assert.equal(
      findResidualMarkers(text).length,
      0,
      '连孤立星号也不该有（当前文档应为 0）'
    );
    assert.doesNotMatch(text, /`/, '反引号不许残留');
  });
});

describe('⑤ 源文件与操作说明已与新行为一致', () => {
  it('英文那句不再带单星号（源头已修）', () => {
    assert.doesNotMatch(
      STORE,
      /\*The extension's interface is currently in Simplified Chinese only\.\*/,
      '源头必须去掉这对星号，否则下次生成又会带出来'
    );
    assert.match(STORE, /The extension's interface is currently in Simplified Chinese only\./);
  });

  it('不再教「手工 s.replace(...)」那一步', () => {
    assert.doesNotMatch(
      STORE,
      /s\.replace\(\/\\\*\\\*\(\.\+\?\)\\\*\\\*\/g/,
      '脚本自己剥了，旧的手工正则步骤会误导人（而且会吃掉 *.example.com 的星号）'
    );
  });

  it('生成脚本与剥离库的文件头都写着「复制时必须带走三条测试」的约定', () => {
    for (const rel of ['scripts/store-listing-audit.mjs', 'scripts/lib/storeListingMarkdown.mjs']) {
      assert.match(
        read(rel),
        /必须(?:同时)?(?:带走|复制)[\s\S]{0,80}测试|复制[\s\S]{0,40}必须/,
        `${rel} 的文件头必须写死「复制脚本必须带上 B 组三条测试」的约定`
      );
    }
  });
});
