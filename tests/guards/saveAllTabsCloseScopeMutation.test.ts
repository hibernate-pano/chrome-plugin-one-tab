/**
 * 「保存并关闭 = 把窗口腾空」守卫的**变异自证**（2026-12-01）。
 *
 * ── 每条变异对应守卫里的哪条断言 ─────────────────────────────────────────
 *
 *   M1 关闭判据退回 filterValidTabs 的旧语义（只关「可保存」的标签）
 *      ⇒ 「关完后只剩管理页」变红 —— 内部页 / 占位 newtab 又留了下来。
 *   M2 占位退回无条件 create（不管窗口里有没有内部页）
 *      ⇒ 「已有内部页就复用」变红 —— 每保存一次多一个空白页。
 *   M3 等价改写（`needsPlaceholder === true`）⇒ 仍然全绿（钉行为，不钉长相）。
 *   M4 占位判据退回「只按本批判空窗」（不看窗口实况，评审 B2）
 *      ⇒ 「本批之外还有活动页」变红 —— 会多开一个空白页。
 *   M5 删掉「没有 id 的标签不关」守卫（评审 S1）
 *      ⇒ 无 id 用例变红 —— undefined 会进 remove 列表。
 *   M6 `pinnedPlaceholder` 恒 false（评审 S2）
 *      ⇒ 固定占位用例变红 —— 会把用户 pin 的占位页回收掉。
 *   M7 删掉「存不进的页面不关」判据（回到「其余全关」，Zela 2026-12-01）
 *      ⇒ data: 用例变红 —— 关掉就再也没有副本。
 *   M8 「有副本」判据退回 resolveStorableUrl 单判（与保存侧不同集合，复审 blocker）
 *      ⇒ 「url=data: / pendingUrl=https」用例变红 —— 关闭侧误判有副本。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  runMutationCases,
  assertMutationOutcome,
  type MutationCase,
} from '../_helpers/mutationSandbox.ts';

const GUARD = 'tests/guards/saveAllTabsCloseScope.test.ts';
const SOURCE = 'src/background/TabManager.ts';

const CLOSE_PLAN = `      const closePlan = planSaveAllClose(windowTabs, {
        includePinned: collectPinnedTabs,
        managerTabIds: managerTabIdsInScope,
        survivingTabIds,
        persistedTabIds,
      });`;

const FILTERS = 'src/domain/tabGroup/filters.ts';

const SURVIVING_CHECK = '  const survivingCount = options.survivingTabIds?.size ?? 0;';
const SURVIVING_CHECK_OLD = '  const survivingCount = 0; // 变异：只按本批判空窗';

const ID_GUARD = '    if (tab.id === undefined) continue;';
const ID_GUARD_OLD = '    // 变异：删掉「没有 id 的标签不关」守卫';

const PINNED_PLACEHOLDER = `      const pinnedPlaceholder =
        closePlan.placeholderTab?.pinned === true && !collectPinnedTabs;`;
const PINNED_PLACEHOLDER_FALSE = '      const pinnedPlaceholder = false;';

const UNSTORABLE_GUARD = `    if (!hasRecoverableCopy && !isInternalTab(tab)) {
      unstorableKeptCount += 1;
      continue;
    }`;
const SAVED_SET_CHECK = '    const hasRecoverableCopy = options.persistedTabIds.has(tab.id);';
const SAVED_SET_CHECK_OLD = '    const hasRecoverableCopy = resolveStorableUrl(tab).length > 0; // 变异：与保存侧不同集合';
const UNSTORABLE_GUARD_OLD = '    // 变异：回到「其余全关」';

/** 旧语义：只关「可保存」的标签（内部页永远不在名单里），且每次都新建占位。 */
const CLOSE_PLAN_OLD = `      const closePlan = {
        needsPlaceholder: true,
        tabIdsToClose: windowTabs
          .filter(tab => tab.id !== undefined)
          .filter(tab => (tab.url ? !isInternalUrl(tab.url) : !!tab.title))
          .filter(tab => collectPinnedTabs || !tab.pinned)
          .map(tab => tab.id as number),
      };`;

const PLACEHOLDER_CONDITION = 'if (closePlan.needsPlaceholder) {';
const PLACEHOLDER_ALWAYS = 'if (true) {';
const PLACEHOLDER_EQUIVALENT = 'if (closePlan.needsPlaceholder === true) {';

const cases: MutationCase[] = [
  {
    name: 'M1 关闭判据退回「只关可保存的标签」',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: '内部页（newtab / about:blank）也必须被关掉',
    targets: [
      {
        path: SOURCE,
        mutate: source => {
          const next = source.replace(CLOSE_PLAN, CLOSE_PLAN_OLD);
          assert.notEqual(next, source, 'M1 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M2 占位退回无条件 create',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: 'chrome://settings 同样能撑住窗口',
    targets: [
      {
        path: SOURCE,
        mutate: source => {
          const next = source.replace(PLACEHOLDER_CONDITION, PLACEHOLDER_ALWAYS);
          assert.notEqual(next, source, 'M2 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M4 占位判据退回「只按本批判空窗」（评审 B2）',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: '不能新建占位',
    targets: [
      {
        path: FILTERS,
        mutate: source => {
          const next = source.replace(SURVIVING_CHECK, SURVIVING_CHECK_OLD);
          assert.notEqual(next, source, 'M4 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M5 删掉「没有 id 的标签不关」守卫（评审 S1）',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: '不许计入无法保存',
    targets: [
      {
        path: FILTERS,
        mutate: source => {
          const next = source.replace(ID_GUARD, ID_GUARD_OLD);
          assert.notEqual(next, source, 'M5 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M6 pinnedPlaceholder 恒 false（评审 S2）',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: 'pinned 占位不归图标路径回收',
    targets: [
      {
        path: SOURCE,
        mutate: source => {
          const next = source.replace(PINNED_PLACEHOLDER, PINNED_PLACEHOLDER_FALSE);
          assert.notEqual(next, source, 'M6 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M7 删掉「存不进的页面不关」判据（Zela 口径）',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: '独立计数：1 个页面想存存不下',
    targets: [
      {
        path: FILTERS,
        mutate: source => {
          const next = source.replace(UNSTORABLE_GUARD, UNSTORABLE_GUARD_OLD);
          assert.notEqual(next, source, 'M7 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M8 「有副本」退回 resolveStorableUrl 单判（复审 blocker）',
    testFile: GUARD,
    expectRed: true,
    expectedFailure: '必须留在原处',
    targets: [
      {
        path: FILTERS,
        mutate: source => {
          const next = source.replace(SAVED_SET_CHECK, SAVED_SET_CHECK_OLD);
          assert.notEqual(next, source, 'M8 变异没有生效');
          return next;
        },
      },
    ],
  },
  {
    name: 'M3 等价改写（同一个判据换个写法）',
    testFile: GUARD,
    expectRed: false,
    targets: [
      {
        path: SOURCE,
        mutate: source => {
          const next = source.replace(PLACEHOLDER_CONDITION, PLACEHOLDER_EQUIVALENT);
          assert.notEqual(next, source, 'M3 变异没有生效');
          return next;
        },
      },
    ],
  },
];

describe('保存并关闭守卫的变异自证', () => {
  it('每条变异都落在预期的断言上（且等价改写不误报）', () => {
    const outcomes = runMutationCases(cases);
    assert.equal(outcomes.length, cases.length);
    outcomes.forEach((outcome, i) => {
      const testCase = cases[i];
      assertMutationOutcome(
        outcome,
        testCase.expectRed,
        `${testCase.name}（守卫：${testCase.testFile}）`
      );
    });
  });
});
