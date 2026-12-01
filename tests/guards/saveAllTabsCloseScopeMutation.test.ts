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
      });`;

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
