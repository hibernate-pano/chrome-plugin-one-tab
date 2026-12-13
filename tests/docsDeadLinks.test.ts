// 内部 Markdown 相对链接：必须解析到真实存在的文件（零死链）。
//
// 为什么需要它：仓库里 90+ 份 md 互相引用（审计报告、台账、计划、归档）。文档一旦
// 改名/移动（例如把作废计划挪进 docs/archive/），指向它的相对链接就变成死链 ——
// Markdown 渲染出来是一个点不动的链接，不会报错，也没人会注意到。这正是本审计
// （item 229 Task A）里「把靠人眼看的规则变成门禁」的一件。
//
// 判据范围（与任务一致）：
//   · 被 git 跟踪的 `.md`（用 git ls-files 取，跟 .gitignore 无关，只看入库的）；
//   · 相对链接/图片 `[..](target)` `![..](target)`；
//   · 排除 http(s):// / mailto: / tel: / data: / ftp: / 协议相对 `//` / 纯锚点 `#`；
//   · 代码块与行内代码里的 `[x](y)` **不算链接**（它们常是函数调用/代码片段，如
//     `CLEANUP_TIER_LABELS[tier](plan)`），先剥掉再解析，否则会造出假死链。
//
// 【反模式警告】本文件断言「被检查的相对链接条数 ≥ 下限」，避免「检查 0 条也全绿」
// 的恒真测试 —— 若解析器退回成什么都匹配不到，条数下限会先红。
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** 被检查的相对链接条数下限（当前实测 17；留余量但足以挡住「0 条」退化）。 */
const MIN_RELATIVE_LINKS = 10;

/** 剥掉围栏代码块与行内代码：代码里的 `[x](y)` 不是 Markdown 链接。 */
export function stripCode(src: string): string {
  return src
    .replace(/```[\s\S]*?```/g, '')
    .replace(/~~~[\s\S]*?~~~/g, '')
    .replace(/`[^`]*`/g, '');
}

export interface DeadLink {
  file: string; // 相对仓库根
  target: string; // 链接原文
  resolved: string; // 解析后的相对路径（便于定位）
}

/**
 * 纯函数：在给定文件集合里找死链。
 *
 * @param files  [{ path: 相对仓库根, content: 文件内容 }]
 * @param exists (仓库根下的绝对路径) => 该路径是否为**已存在的文件**
 * @returns      死链清单与被检查的相对链接条数
 */
export function findDeadLinks(
  files: Array<{ path: string; content: string }>,
  exists: (absPath: string) => boolean
): { dead: DeadLink[]; checked: number } {
  // 内联链接/图片：[text](target) / ![alt](target)，target 可带 <...> 与 "title"
  const linkRe = /!?\[[^\]]*\]\(\s*(<[^>]*>|[^)\s]*)(?:\s+"[^"]*")?\s*\)/g;
  const dead: DeadLink[] = [];
  let checked = 0;
  for (const f of files) {
    const content = stripCode(f.content);
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(content)) !== null) {
      const target = m[1].trim().replace(/^<|>$/g, '');
      if (!target) continue;
      // 外部协议 / 协议相对 / 纯锚点 → 不是内部相对链接
      if (/^(https?:|mailto:|tel:|data:|ftp:)/i.test(target)) continue;
      if (target.startsWith('//')) continue;
      if (target.startsWith('#')) continue;
      const path = target.split('#')[0].split('?')[0];
      if (!path) continue; // 纯锚点
      let decoded = path;
      try {
        decoded = decodeURIComponent(path);
      } catch {
        /* 保持原样 */
      }
      const abs = resolve(dirname(resolve(ROOT, f.path)), decoded);
      checked += 1;
      if (!exists(abs)) {
        dead.push({ file: f.path, target: m[1].trim(), resolved: abs.slice(ROOT.length + 1) });
      }
    }
  }
  return { dead, checked };
}

/** git 跟踪的 .md 文件（相对仓库根）。 */
function trackedMarkdown(): string[] {
  return execSync('git ls-files "*.md"', { cwd: ROOT, encoding: 'utf8' })
    .trim()
    .split('\n')
    .filter(Boolean);
}

describe('内部 Markdown 死链：判据本身能命中（规则自测）', () => {
  it('不存在的目标被报成死链，存在的目标不报，外部链接/锚点/代码内链接被忽略', () => {
    const files = [
      {
        path: 'docs/demo.md',
        content: [
          '[ok](./real.md)',
          '[missing](./ghost.md)',
          '[ext](https://example.com)',
          '[anchor](#section)',
          '代码里的 `CLEANUP_TIER_LABELS[tier](plan)` 不该算链接',
          '```',
          '[also-missing](./in-fence.md)',
          '```',
        ].join('\n'),
      },
    ];
    const exists = (abs: string): boolean => abs.endsWith('/docs/real.md');
    const { dead, checked } = findDeadLinks(files, exists);
    assert.deepEqual(
      dead.map((d) => d.target),
      ['./ghost.md'],
      '只应报出真实存在性缺失的相对链接'
    );
    assert.equal(checked, 2, '只应把真实相对链接计入被检查条数（real + ghost）');
  });
});

describe('全仓内部 Markdown 死链：零死链', () => {
  it('所有被 git 跟踪的 .md 里的相对链接都解析到真实文件', () => {
    const paths = trackedMarkdown();
    assert.ok(paths.length > 0, 'git ls-files 没有返回任何 .md —— 检查环境不对');
    const files = paths.map((p) => ({ path: p, content: readFileSync(resolve(ROOT, p), 'utf8') }));
    const exists = (abs: string): boolean => {
      try {
        return existsSync(abs) && statSync(abs).isFile();
      } catch {
        return false;
      }
    };
    const { dead, checked } = findDeadLinks(files, exists);
    // 下限：防止解析口径退化后「0 条 = 全绿」
    assert.ok(
      checked >= MIN_RELATIVE_LINKS,
      `只检查到 ${checked} 条相对链接（下限 ${MIN_RELATIVE_LINKS}）—— 解析口径可能退化了`
    );
    assert.equal(
      dead.length,
      0,
      '发现死链（相对链接指向不存在的文件）：\n' +
        dead.map((d) => `  ${d.file}: ${d.target} → ${d.resolved}（不存在）`).join('\n')
    );
  });
});
