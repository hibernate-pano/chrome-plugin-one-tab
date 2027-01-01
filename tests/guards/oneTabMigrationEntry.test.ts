// 「从 OneTab 迁移」入口的守卫。
//
// 这个入口是 OneTab 用户换到 TapStack 时的第一条路：它必须
//   ① 真的出现在三个显眼位置（引导页 / 空态 / 设置页），而不是只写了组件没接上；
//   ② 只调既有的 `storage.importFromOneTabFormat`（不另写一套解析 / 落盘），
//      并保留文件大小上限与导入后的数量反馈；
//   ③ 文案说清「一键导入 OneTab 数据」并突出 OneTab 没有的三件事：
//      同步、搜索、加密。
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTabList } from '../_helpers/tabListHarness.ts';
import {
  ONETAB_MIGRATION_BENEFITS,
  ONETAB_MIGRATION_HIGHLIGHT_LEAD,
  ONETAB_MIGRATION_LEAD,
  ONETAB_MIGRATION_SUCCESS_TAIL,
  ONETAB_MIGRATION_TITLE,
  oneTabImportFeedback,
} from '@/components/migrate/oneTabMigrationModel';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel: string): string => readFileSync(resolve(ROOT, rel), 'utf8');
const code = (rel: string): string =>
  read(rel).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');

describe('从 OneTab 迁移 · 反馈判据（纯函数）', () => {
  it('成功：报真实导入数，并说清下一步（搜索 / 同步）', () => {
    const fb = oneTabImportFeedback({ ok: true, source: 3, imported: 3 }, 3);
    assert.equal(fb.kind, 'success');
    assert.match(fb.text, /已导入 3 个会话/);
    assert.match(fb.text, /搜索/);
    assert.match(fb.text, /同步/);
  });

  it('有跳过：用与菜单导入同一套数字口径分开说「已存在」与「内容有问题」', () => {
    const fb = oneTabImportFeedback(
      { ok: true, source: 4, imported: 2, skippedExisting: 1 },
      4
    );
    assert.equal(fb.kind, 'warning');
    assert.match(fb.text, /文件内共 4 个会话，成功导入 2 个/);
    assert.match(fb.text, /已经导入过/);
    assert.match(fb.text, /其余 1 个/);
  });

  it('后台仍在导入：不说「已导入 N 个」', () => {
    const fb = oneTabImportFeedback({ ok: true, source: 5, pending: true }, 5);
    assert.equal(fb.kind, 'info');
    assert.match(fb.text, /后台继续/);
    assert.doesNotMatch(fb.text, /已导入/);
  });

  it('失败：带真实原因，不压成泛泛一句', () => {
    const fb = oneTabImportFeedback(
      { ok: false, reason: '没有解析出任何标签组' },
      0
    );
    assert.equal(fb.kind, 'error');
    assert.equal(fb.text, '没有解析出任何标签组');
  });

  it('source 缺失时用调用方给的兜底数（与解析器同口径）', () => {
    const fb = oneTabImportFeedback({ ok: true, imported: 2 }, 2);
    assert.equal(fb.kind, 'success');
    assert.match(fb.text, /已导入 2 个会话/);
  });
});

describe('从 OneTab 迁移 · 文案覆盖三件 OneTab 没有的能力', () => {
  it('标题 / 引导句明确说「从 OneTab 迁移」与一键导入', () => {
    assert.match(ONETAB_MIGRATION_TITLE, /OneTab/);
    assert.match(ONETAB_MIGRATION_TITLE, /迁移/);
    assert.match(ONETAB_MIGRATION_LEAD, /一键导入/);
    assert.match(ONETAB_MIGRATION_LEAD, /OneTab/);
  });

  it('突出同步、搜索、加密三项，并明确说它们 OneTab 没有', () => {
    assert.match(ONETAB_MIGRATION_HIGHLIGHT_LEAD, /OneTab 没有/);
    const joined = ONETAB_MIGRATION_BENEFITS.map(b => `${b.title} ${b.desc}`).join('\n');
    assert.match(joined, /同步/);
    assert.match(joined, /搜索/);
    assert.match(joined, /加密/);
    const keys = ONETAB_MIGRATION_BENEFITS.map(b => b.key).sort();
    assert.deepEqual(keys, ['encrypt', 'search', 'sync']);
  });

  it('成功反馈的下一步指向真实存在的能力', () => {
    assert.match(ONETAB_MIGRATION_SUCCESS_TAIL, /搜索/);
    assert.match(ONETAB_MIGRATION_SUCCESS_TAIL, /同步/);
  });
});

describe('从 OneTab 迁移 · 三处显眼位置真的接上了', () => {
  it('引导页欢迎步骤渲染迁移入口', () => {
    assert.match(
      code('src/components/onboarding/OnboardingSteps.tsx'),
      /<OneTabMigration\b[^>]*variant="onboarding"/,
      '引导页没有接上 OneTab 迁移入口'
    );
  });

  it('设置页首屏渲染迁移入口', () => {
    assert.match(
      code('src/options/OptionsPage.tsx'),
      /<OneTabMigration\b[^>]*variant="settings"/,
      '设置页没有接上 OneTab 迁移入口'
    );
  });

  it('空态渲染迁移入口（三种后端 × 登录态组合都看得到）', async () => {
    const cases = [
      { syncBackend: 'supabase' as const, isAuthenticated: false },
      { syncBackend: 'supabase' as const, isAuthenticated: true },
      { syncBackend: 'webdav' as const, isAuthenticated: false },
    ];
    for (const c of cases) {
      const rendered = await renderTabList({ groups: [], ...c });
      assert.match(
        rendered.html,
        /data-testid="onetab-migration-entry"/,
        `空态（${c.syncBackend}/${c.isAuthenticated}）看不到迁移入口`
      );
      assert.match(rendered.html, /data-variant="empty"/);
      assert.match(rendered.html, /OneTab/);
    }
  });

  it('空态原有次级出口不被迁移入口顶掉', async () => {
    const rendered = await renderTabList({
      groups: [],
      syncBackend: 'supabase',
      isAuthenticated: false,
    });
    assert.deepEqual([...rendered.exitActions].sort(), ['import', 'login']);
  });
});

describe('从 OneTab 迁移 · 复用既有导入链路', () => {
  const SRC = code('src/components/migrate/OneTabMigration.tsx');

  it('只调 storage.importFromOneTabFormat（不另写解析 / 落盘）', () => {
    assert.match(SRC, /storage\.importFromOneTabFormat\(text\)/);
    assert.doesNotMatch(SRC, /parseOneTabFormat\s*\(/, '不要自己另解析一遍');
    assert.doesNotMatch(SRC, /setGroupsImmediate|applyImportGroups/, '不要绕过单写者队列');
  });

  it('导入前检查文件大小上限，并把真实原因显示出来', () => {
    assert.match(SRC, /MAX_IMPORT_FILE_BYTES/);
    assert.match(SRC, /importFileTooLargeMessage/);
    const model = code('src/components/migrate/oneTabMigrationModel.ts');
    assert.match(model, /oneTabImportFeedback/);
    assert.match(model, /importSuccessMessage/);
    assert.match(model, /importPartialMessage/);
  });

  it('导入成功后刷新本上下文列表并记录产品事件', () => {
    assert.match(SRC, /dispatch\(loadGroups\(\)\)/);
    assert.match(SRC, /trackProductEvent\('onetab_import_completed'/);
  });

  it('就地反馈带 role=status / alert（不依赖两秒就消失的 toast）', () => {
    assert.match(SRC, /role=\{feedback\.kind === 'error' \? 'alert' : 'status'\}/);
  });

  it('只有这一处实现：三个入口共用同一个组件', () => {
    for (const file of [
      'src/components/onboarding/OnboardingSteps.tsx',
      'src/components/tabs/TabList.tsx',
      'src/options/OptionsPage.tsx',
    ]) {
      const src = code(file);
      assert.match(src, /@\/components\/migrate\/OneTabMigration/, `${file} 没引用共享组件`);
      assert.doesNotMatch(
        src,
        /importFromOneTabFormat/,
        `${file} 自己又写了一份 OneTab 导入实现`
      );
    }
  });
});
