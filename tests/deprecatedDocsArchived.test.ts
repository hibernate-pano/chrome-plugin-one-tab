// 作废计划文档必须归档到 docs/archive/，且不得被现行文档/代码当依据引用。
//
// 为什么需要它：docs/v2-plan.md 与 docs/rebuild-plan.md 文首都有「整体作废」声明
// （「本文不是唯一指导源，不得按本文实现任何东西」），但它们的文件名、所在目录和
// 有效文档混在一起。下一个人（或下一个 AI）翻到 docs/ 目录，看到「v2-plan」很容易
// 当成还在推进的计划照此实现 —— 这正是两份文档文首反复警告的事故。
//
// 本守卫钉住三件事：
//   1. **位置**：这两份作废文档在 docs/archive/ 下，且原位置 docs/<name> 已不存在。
//   2. **内容未被抹掉**：归档文件仍含「作废」声明、字节数仍在（只移动、不删内容）。
//   3. **不被当现行依据**：有效文档（README / CHROMEWEBSTORE / RELEASE-RECORD-STANDARD）
//      不再用旧路径 `docs/<name>` 指向它们，也没有把它们说成「唯一指导源 / 以此为准 /
//      按此实现」；代码/测试也不从旧路径 read 它们（必须走 docs/archive/）。
//
// 【作用域说明】历史审计/台账（docs/audit-*、docs/health-check-*、docs/RELEASE-NOTES.md、
// .ai-logs/**）会**以历史叙述**提到这两个旧路径（「当时 v2-plan 说谎」之类）。那是
// 冻结的历史记录，不是「现行依据」，**不**在本守卫的扫描范围里 —— 改它等于篡改历史。
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARCHIVE_DIR = 'docs/archive';

/** 文首确有「整体作废」声明、且已被取代的计划文档。 */
const DEPRECATED = ['v2-plan.md', 'rebuild-plan.md'];

/** 「有效文档」：现行对外/对内的说明与规范（不含历史审计与台账）。 */
const EFFECTIVE_DOCS = ['README.md', 'CHROMEWEBSTORE.md', 'RELEASE-RECORD-STANDARD.md'];

/** 把作废文档说成现行依据的措辞（出现即视为「仍当依据」）。 */
const CURRENT_BASIS_PHRASES = [
  '唯一指导源',
  '唯一有效指导',
  '以此为准',
  '按此实现',
  '本文为唯一',
  '现行唯一有效指导',
];

describe('作废计划文档：位置与内容', () => {
  for (const name of DEPRECATED) {
    it(`${name} 已归档到 ${ARCHIVE_DIR}/，原位置 docs/ 下不再有`, () => {
      const archived = resolve(ROOT, ARCHIVE_DIR, name);
      const old = resolve(ROOT, 'docs', name);
      assert.ok(existsSync(archived), `${ARCHIVE_DIR}/${name} 不存在 —— 作废文档应被 git mv 到这里`);
      assert.ok(!existsSync(old), `docs/${name} 仍存在 —— 作废文档不该留在有效文档目录里`);
      assert.ok(statSync(archived).isFile(), `${ARCHIVE_DIR}/${name} 不是文件`);
    });

    it(`${name} 归档后仍是完整原文（含文首作废声明，未被删空）`, () => {
      const content = readFileSync(resolve(ROOT, ARCHIVE_DIR, name), 'utf8');
      assert.ok(content.length > 5000, `${name} 只剩 ${content.length} 字 —— 归档时内容被截断了？`);
      const head = content.slice(0, 2000);
      assert.match(head, /作废/, `${name} 文首的「作废」声明不见了 —— 只该移动，不该删声明`);
    });
  }
});

describe('作废计划文档：不被现行文档当依据引用', () => {
  it('有效文档不再用旧路径 docs/<name> 指向作废计划', () => {
    // 下限：三份有效文档都要在，别让「文件找不到 → 检查 0 份也全绿」
    const present = EFFECTIVE_DOCS.filter((p) => existsSync(resolve(ROOT, p)));
    assert.ok(
      present.length >= 3,
      `只找到 ${present.length} 份有效文档（应为 3）—— 判据锚点可能丢了`
    );
    const problems: string[] = [];
    for (const name of DEPRECATED) {
      const oldPath = `docs/${name}`;
      for (const doc of present) {
        const content = readFileSync(resolve(ROOT, doc), 'utf8');
        if (content.includes(oldPath)) {
          problems.push(`${doc} 仍用旧路径 \`${oldPath}\` 指向作废计划（应改成 ${ARCHIVE_DIR}/${name} 或删掉）`);
        }
      }
    }
    assert.deepEqual(problems, [], problems.join('\n'));
  });

  it('有效文档没有把作废计划说成「唯一指导源 / 以此为准 / 按此实现」', () => {
    const problems: string[] = [];
    for (const doc of EFFECTIVE_DOCS) {
      const p = resolve(ROOT, doc);
      if (!existsSync(p)) continue;
      const lines = readFileSync(p, 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (!/v2-plan|rebuild-plan/.test(line)) return;
        const hit = CURRENT_BASIS_PHRASES.find((w) => line.includes(w));
        if (hit) problems.push(`${doc}:${i + 1} 把作废计划当现行依据（含「${hit}」）：${line.trim()}`);
      });
    }
    assert.deepEqual(problems, [], problems.join('\n'));
  });
});

/** 递归收集某目录下指定扩展名的文件（相对仓库根）。 */
function walk(dir: string, exts: string[], out: string[] = []): string[] {
  const abs = resolve(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    const rel = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(rel, exts, out);
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(rel);
    }
  }
  return out;
}

describe('作废计划文档：代码/测试不从旧路径读取', () => {
  it('src / scripts / tests 里没有从 docs/<name> 旧路径 read 作废计划', () => {
    const files = [
      ...walk('src', ['.ts', '.tsx']),
      ...walk('scripts', ['.ts', '.tsx', '.mjs', '.js']),
      ...walk('tests', ['.ts', '.tsx', '.mjs', '.js']),
    ];
    // 下限：确实扫到了一批代码文件，避免「什么都没扫到也全绿」
    assert.ok(files.length > 20, `只扫到 ${files.length} 个代码文件 —— 扫描路径不对`);

    // 旧路径出现在「read(...)/readFileSync(...)」这类读取调用里才算违规
    const readOldPath = DEPRECATED.map((name) => ({
      name,
      re: new RegExp(
        `(?:readFileSync|read|readFile|import)\\s*\\(\\s*['"\`]\\.?\\.?\\/?(?:docs\\/)?${name.replace(/\./g, '\\.')}['"\`]`
      ),
    }));
    const problems: string[] = [];
    for (const f of files) {
      const content = readFileSync(resolve(ROOT, f), 'utf8');
      for (const { name, re } of readOldPath) {
        if (re.test(content)) problems.push(`${f} 仍从旧路径读取作废计划 ${name}（应改到 ${ARCHIVE_DIR}/${name}）`);
      }
    }
    assert.deepEqual(problems, [], problems.join('\n'));
  });
});
