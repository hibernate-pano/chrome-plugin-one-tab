/**
 * 「保存并关闭」= 把窗口腾空（2026-12-01，线上 1.33.0 缺陷）。
 *
 * ── 要防的回归 ────────────────────────────────────────────────────────────
 *
 * 用户点「保存所有标签并关闭」，窗口里还留着好几个新标签页。两轮真机复现：
 *   · 第 1 轮：6 个标签（about:blank + 3 http + 2 chrome://newtab）→
 *     保存回 `{success:true,savedCount:3}` → 还剩 5 个；
 *   · 第 2 轮：再造 2 个 http 页 → 保存后还剩 6 个（又多 1 个 newtab）。
 *
 * 根因两半，都在「关谁」这一侧：
 *   ① `filterValidTabs` 是**保存**判据（内部页不可存）却被拿来决定**关闭**
 *      ⇒ chrome:// / about: / 扩展页永远关不掉；
 *   ② 关标签前那个占位 `chrome://newtab` 自己也是内部页，同样关不掉，
 *      而且每次保存都无条件再 create 一个 ⇒ 每点一次多一个空白页。
 *
 * ── 本守卫钉的行为（产品定：保存只存可存页，关闭把窗口腾空）────────────
 *
 *   1. 除「管理页 / 占位内部页 / 未开启收集的固定标签 / 无法保存而保留的页」外
 *      全部关掉（含内部页）；
 *   2. 窗口里已有任何内部页（newtab / settings / about:blank / 管理页）⇒
 *      `chrome.tabs.create` **一次都不调**；一个内部页都没有才 create 一次；
 *   3. 连点两次不累积标签；
 *   4. 固定标签页语义不变：`collectPinnedTabs=false` 时既不存也不关；
 *   5. 关失败必须出声：只关掉一部分 ⇒ error 通知 + 摘要带未关数量。
 *
 * ⚠️ 判据是**行为**（调用 TabManager 后观测 chrome.* 调用与窗口状态），
 * 不是源码里出现了某个字符串。
 *
 * ⚠️ TabManager 必须用**动态 import**：模块顶层会读 chrome.*，而 mock 必须在
 * 加载之前装好。静态 import 会被提升到 mock 之前 —— 这是模块加载边界的例外。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const WINDOW_ID = 7;
const MANAGER_URL = 'chrome-extension://test/src/popup/index.html';

interface CreatedTab {
  url?: string;
  windowId?: number;
}

interface NotificationCall {
  title?: string;
  message?: string;
}

interface QueryFilter {
  windowId?: number;
  currentWindow?: boolean;
  url?: string;
  active?: boolean;
}

const makeTab = (
  id: number,
  url: string,
  options: { pinned?: boolean; windowId?: number } = {}
) =>
  ({
    id,
    url,
    title: `Tab ${id}`,
    pinned: options.pinned ?? false,
    windowId: options.windowId ?? WINDOW_ID,
    index: id,
    active: false,
    highlighted: false,
    incognito: false,
    selected: false,
    discarded: false,
    autoDiscardable: true,
    groupId: -1,
    lastAccessed: 0,
  }) as unknown as chrome.tabs.Tab;

/**
 * 装一套「有状态的窗口」mock：`tabs.query` 返回窗口当前内容，
 * `tabs.remove` 真的从窗口里删（可配置只删一部分），`tabs.create` 真的加。
 *
 * 只 mock 观测得到的副作用；本地存储是 no-op（落盘不影响被观测的行为）。
 */
function installChromeMock(
  initialTabs: chrome.tabs.Tab[],
  options: {
    removeOnly?: number;
    collectPinnedTabs?: boolean;
    /** 让「查询已打开管理页」这一步抛错（评审 S4）。 */
    managerQueryThrows?: boolean;
    /** 打开成功通知，用来断言「无法保存、留在原处」的措辞。 */
    showNotifications?: boolean;
  } = {}
) {
  const windowTabs = [...initialTabs];
  const created: CreatedTab[] = [];
  const removedIds: number[][] = [];
  const notifications: NotificationCall[] = [];
  let nextId = 1000;

  const lsData = new Map<string, string>();
  const localStorageStub = {
    get length() { return lsData.size; },
    key: (i: number) => [...lsData.keys()][i] ?? null,
    getItem: (k: string) => lsData.get(k) ?? null,
    setItem: (k: string, v: string) => { lsData.set(k, String(v)); },
    removeItem: (k: string) => { lsData.delete(k); },
    clear: () => lsData.clear(),
  };
  (globalThis as Record<string, unknown>).window = { localStorage: localStorageStub };
  (globalThis as Record<string, unknown>).localStorage = localStorageStub;
  // 「显示通知提醒」默认关 —— 正是这个默认值会让失败通知一旦标错 kind 就消失。
  lsData.set(
    'user_settings',
    JSON.stringify({
      showNotifications: options.showNotifications ?? false,
      collectPinnedTabs: options.collectPinnedTabs ?? false,
    })
  );

  (globalThis as Record<string, unknown>).chrome = {
    runtime: {
      getManifest: () => ({ version: 'test' }),
      getURL: (p: string) => `chrome-extension://test/${p}`,
      sendMessage: () => Promise.resolve(),
    },
    storage: {
      local: {
        async get(keys: string | string[]) {
          const out: Record<string, unknown> = {};
          for (const k of Array.isArray(keys) ? keys : [keys]) out[k] = undefined;
          return out;
        },
        async set() { /* noop */ },
        async remove() { /* noop */ },
      },
    },
    notifications: {
      create(call: NotificationCall) {
        notifications.push(call);
        return Promise.resolve('generated-id');
      },
    },
    action: {
      async setBadgeText() { /* noop */ },
      async setBadgeBackgroundColor() { /* noop */ },
      async setTitle() { /* noop */ },
    },
    alarms: {
      create() { /* noop */ },
      async clear() { return true; },
    },
    tabs: {
      async query(filter: QueryFilter) {
        if (options.managerQueryThrows && filter.url) {
          throw new Error('manager query failed');
        }
        let result = windowTabs.slice();
        if (typeof filter.windowId === 'number') {
          result = result.filter(tab => tab.windowId === filter.windowId);
        }
        if (filter.url) {
          const prefix = filter.url.endsWith('*') ? filter.url.slice(0, -1) : filter.url;
          result = result.filter(tab => (tab.url ?? '').startsWith(prefix));
        }
        if (filter.active) result = result.filter(tab => tab.active === true);
        return result;
      },
      async create(props: CreatedTab) {
        created.push({ url: props.url, windowId: props.windowId });
        const tab = makeTab(nextId, props.url ?? 'chrome://newtab', {
          windowId: props.windowId ?? WINDOW_ID,
        });
        nextId += 1;
        windowTabs.push(tab);
        return tab;
      },
      async remove(ids: number | number[]) {
        const list = Array.isArray(ids) ? ids : [ids];
        removedIds.push([...list]);
        // removeOnly === undefined 表示全部关掉；否则只关掉前 N 个（模拟「只关了一部分」）。
        const toRemove = options.removeOnly === undefined ? list : list.slice(0, options.removeOnly);
        for (const id of toRemove) {
          const index = windowTabs.findIndex(tab => tab.id === id);
          if (index >= 0) windowTabs.splice(index, 1);
        }
      },
    },
  };

  return {
    windowTabs: () => windowTabs.map(tab => ({ id: tab.id, url: tab.url ?? '' })),
    currentTabs: () => windowTabs.slice(),
    closeTab: async (tabId: number) => {
      const index = windowTabs.findIndex(tab => tab.id === tabId);
      if (index >= 0) windowTabs.splice(index, 1);
    },
    created,
    removedIds,
    notifications,
    addTab: (tab: chrome.tabs.Tab) => { windowTabs.push(tab); },
  };
}

describe('保存并关闭：窗口按「关闭」语义腾空', () => {
  it('3 http + 2 newtab + 已打开的管理页 ⇒ 关完后只剩管理页', async () => {
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      makeTab(2, 'https://example.com/2'),
      makeTab(3, 'https://example.com/3'),
      makeTab(4, 'chrome://newtab/'),
      makeTab(5, 'about:blank'),
      makeTab(6, MANAGER_URL),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary, '3 个可保存页 ⇒ 必须真的存成会话');
    assert.equal(summary.savedCount, 3);
    assert.deepEqual(
      handles.windowTabs(),
      [{ id: 6, url: MANAGER_URL }],
      '保存并关闭后窗口里只剩管理页 —— 内部页（newtab / about:blank）也必须被关掉'
    );
    assert.deepEqual(
      handles.removedIds.flat().sort((a, b) => a - b),
      [1, 2, 3, 4, 5],
      '该关的是除管理页以外的全部标签'
    );
    assert.equal(
      handles.created.length,
      0,
      '窗口里已有管理页（内部页）⇒ 不该再开占位新标签'
    );
    assert.equal(summary.notClosedCount, 0);
  });

  it('管理页已打开时它自己就是终点：不许被当内部页关掉', async () => {
    const manager = makeTab(9, MANAGER_URL);
    const tabs = [makeTab(1, 'https://example.com/1'), manager];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    await tabManager.saveAllTabs(tabs);

    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id),
      [9],
      '管理页 URL 命中 chrome-extension:// 前缀，但它是图标点击路径的终点，必须留下'
    );
  });

  it('管理页在窗口里但不在传入快照里 ⇒ 仍以窗口实况为准：不关它、也不再开占位', async () => {
    // 调用方手里的快照可能过期（保存发生在 openManager 之后、用户又没关管理页）。
    // 关闭侧必须以 chrome.tabs.query 的窗口实况为准，否则会把终点页当内部页。
    const manager = makeTab(9, MANAGER_URL);
    const handles = installChromeMock([makeTab(1, 'https://example.com/1'), manager]);
    const { tabManager } = await import('@/background/TabManager');

    await tabManager.saveAllTabs([makeTab(1, 'https://example.com/1')]);

    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id),
      [9],
      '窗口实况里已有管理页 ⇒ 关完只剩它；不该再凭空开一个占位空白页'
    );
    assert.equal(handles.created.length, 0);
  });
});

describe('占位复用：窗口里已有任何内部页就不新建', () => {
  it('窗口里只有 chrome://settings（没有 newtab）⇒ create 调用次数为 0', async () => {
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      makeTab(2, 'https://example.com/2'),
      makeTab(3, 'chrome://settings/'),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    await tabManager.saveAllTabs(tabs);

    assert.equal(
      handles.created.length,
      0,
      'chrome://settings 同样能撑住窗口 —— 按「有没有内部页」判，不按「是不是 newtab」判'
    );
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id),
      [3],
      '已有内部页就是占位，复用而不是新开'
    );
    assert.deepEqual(handles.removedIds.flat(), [1, 2]);
  });

  it('窗口里一个内部页都没有 ⇒ 恰好新建一个占位（带那个窗口的 windowId）', async () => {
    const tabs = [makeTab(1, 'https://example.com/1'), makeTab(2, 'https://example.com/2')];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    await tabManager.saveAllTabs(tabs);

    assert.equal(handles.created.length, 1, '没有内部页时才允许 create，且只允许一次');
    assert.equal(handles.created[0].windowId, WINDOW_ID, '占位必须开在被关标签所在的那个窗口');
    assert.equal(handles.windowTabs().length, 1, '关完后窗口里只剩刚开的占位');
    assert.deepEqual(handles.removedIds.flat(), [1, 2]);
  });

  it('连点两次不累积标签：第二次保存后标签数不增加', async () => {
    const manager = makeTab(6, MANAGER_URL);
    const handles = installChromeMock([makeTab(1, 'https://example.com/1'), manager]);
    const { tabManager } = await import('@/background/TabManager');

    const first = await tabManager.saveAllTabs([makeTab(1, 'https://example.com/1'), manager]);
    assert.ok(first);
    assert.equal(handles.windowTabs().length, 1, '第一次保存后只剩管理页');

    // 用户又在同一个窗口里开了几个页签。
    const extra = [makeTab(7, 'https://example.com/7'), makeTab(8, 'chrome://newtab/')];
    for (const tab of extra) handles.addTab(tab);
    const second = await tabManager.saveAllTabs([...extra, manager]);

    assert.ok(second);
    assert.equal(handles.windowTabs().length, 1, '第二次保存后标签数不增加（这就是「累积新标签」的回归点）');
    assert.equal(handles.created.length, 0, '两次都不该新建占位');
  });
});

describe('图标点击路径的终态：只剩管理页', () => {
  it('管理页打开后回收占位 ⇒ 窗口里只剩管理页', async () => {
    const http = makeTab(1, 'https://example.com/1');
    const newtab = makeTab(2, 'chrome://newtab/');
    const handles = installChromeMock([http, newtab]);
    const { tabManager } = await import('@/background/TabManager');
    const { runIconClick } = await import('@/background/iconClickAction');
    const closed: number[] = [];

    const outcome = await runIconClick(
      { windowId: WINDOW_ID },
      {
        queryTabs: async () => handles.currentTabs(),
        countCollectableTabs: async () => 1,
        saveAllTabs: tabs => tabManager.saveAllTabs(tabs),
        // 模拟真实 openTabManager：管理页开在同一个窗口里。
        openTabManager: async () => {
          handles.addTab(makeTab(500, MANAGER_URL));
        },
        closeTab: async tabId => {
          closed.push(tabId);
          await handles.closeTab(tabId);
        },
        notify: async () => { /* noop */ },
      }
    );

    assert.equal(outcome.kind, 'saved');
    assert.deepEqual(closed, [2], '占位（那个 newtab）必须在管理页打开后被回收');
    assert.deepEqual(
      handles.windowTabs(),
      [{ id: 500, url: MANAGER_URL }],
      '图标点击的终态只剩管理页 —— 这正是用户报的「还留着好几个新标签页」'
    );
  });
});

describe('评审返工：本批之外的标签 / 无 id 标签 / 固定占位', () => {
  it('B2 本批之外还有活动页 ⇒ 关完不会空窗，一次 create 都不该有', async () => {
    const active = makeTab(1, 'https://active.example.com/');
    const a = makeTab(2, 'https://example.com/a');
    const b = makeTab(3, 'https://example.com/b');
    const handles = installChromeMock([active, a, b]);
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs([a, b]);

    assert.ok(summary);
    assert.equal(
      handles.created.length,
      0,
      '右键「保存其他标签」传的是「全窗 − 活动页」：活动页还在，窗口不会空 ⇒ 不能新建占位'
    );
    assert.deepEqual(handles.windowTabs().map(tab => tab.id), [1], '活动页留在原地');
    assert.deepEqual(handles.removedIds.flat(), [2, 3]);
  });

  it('S1 批里有一个没有 id 的标签 ⇒ 它不进 remove 列表，其余照常关', async () => {
    const orphan = makeTab(9, 'https://orphan.example.com/');
    orphan.id = undefined;
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      orphan,
      makeTab(2, 'https://example.com/2'),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(
      summary.unstorableKeptCount,
      0,
      '没有 id 的标签不是「存不下」，只是判不准；不许计入无法保存'
    );
    assert.deepEqual(
      handles.removedIds.flat(),
      [1, 2],
      '没有 id 的标签判不准 ⇒ 不关（进 remove 列表只会得到一次无效 id）'
    );
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.url),
      ['https://orphan.example.com/'],
      '没有 id 的标签仍在窗口里'
    );
  });

  it('S4 管理页 query 抛错 ⇒ 保存仍报成功，不弹「保存失败」', async () => {
    const tabs = [makeTab(1, 'https://example.com/1'), makeTab(2, MANAGER_URL)];
    const handles = installChromeMock(tabs, { managerQueryThrows: true });
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary, '会话已经落盘 ⇒ 不能因为「查管理页」失败就抛成保存失败');
    assert.equal(summary.savedCount, 1);
    assert.equal(
      handles.notifications.filter(call => /保存失败/.test(call.message ?? '')).length,
      0,
      '不许谎报保存失败（用户会重试 ⇒ 重复会话）'
    );
    assert.deepEqual(
      handles.removedIds.flat(),
      [1],
      '管理页 id 退回按 URL 前缀识别 ⇒ 仍然不关它（宁可不关）'
    );
    assert.ok(handles.windowTabs().some(tab => tab.id === 2), '管理页仍在');
  });

  it('存不进的页面不关：2 http + data: + 已打开的管理页 ⇒ 只剩管理页与 data:', async () => {
    const dataUrl = 'data:text/html,<h1>hello</h1>';
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      makeTab(2, 'https://example.com/2'),
      makeTab(3, dataUrl),
      makeTab(4, MANAGER_URL),
    ];
    const handles = installChromeMock(tabs, { showNotifications: true });
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(summary.savedCount, 2, 'data: 存不进会话');
    assert.equal(summary.unstorableKeptCount, 1, '独立计数：1 个页面想存存不下');
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id).sort((a, b) => (a ?? 0) - (b ?? 0)),
      [3, 4],
      '窗口里除管理页与「无法保存而保留的页」之外没有其他标签'
    );
    assert.deepEqual(handles.removedIds.flat(), [1, 2], '只关有可恢复副本的页面');
    const notice = handles.notifications.find(call => /无法保存/.test(call.message ?? ''));
    assert.ok(notice, '必须有一条通知说清「无法保存的页面留在原处」');
    assert.match(notice.message ?? '', /1/, '必须带数量');
    assert.match(notice.message ?? '', /留在原处/, '措辞是「留在原处」，不是「已关闭」');
    assert.doesNotMatch(notice.message ?? '', /已关闭/, '不许把「留在原处」说成「已关闭」');
  });

  it('url 是 data:、pendingUrl 可存 ⇒ 保存侧不入册，关闭侧也不许关', async () => {
    // isValidTab 只看非空 url（data: ⇒ 不入册）；resolveStorableUrl 会看
    // pendingUrl（https ⇒ 非空）。两判据在这组构造上分叉 —— 关闭侧若单用
    // 后者就会关掉一个根本没进会话的页面（复审 blocker）。
    const pendingOnly = makeTab(2, 'data:text/html,<h1>x</h1>');
    pendingOnly.pendingUrl = 'https://example.com/pending';
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      pendingOnly,
      makeTab(4, MANAGER_URL),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(summary.savedCount, 1, 'data:（url）不会被入册');
    assert.equal(
      summary.unstorableKeptCount,
      1,
      'url 是 data: 时该标签不会入册（即使 pendingUrl 可存）⇒ 必须留在原处'
    );
    assert.deepEqual(handles.removedIds.flat(), [1], '该页没有副本 ⇒ 不许关');
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id).sort((a, b) => (a ?? 0) - (b ?? 0)),
      [2, 4],
      '窗口里只剩管理页与那个没入册的页面'
    );
  });

  it('url 是内部页、pendingUrl 可存 ⇒ 按内部页关掉，不计入「无法保存」', async () => {
    // 反向分叉：isInternalTab 只看 url 就命中 chrome://settings ⇒ 它是
    // 可丢弃内部页，必须走 isInternalTab 这条路关掉；不能因为 pendingUrl
    // 可存/不可存就把它算成「无法保存而保留」（否则窗口里永远留下设置页）。
    const internalPending = makeTab(2, 'chrome://settings/');
    internalPending.pendingUrl = 'https://example.com/pending';
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      internalPending,
      makeTab(4, MANAGER_URL),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(summary.savedCount, 1, '内部页不会入册');
    assert.equal(
      summary.unstorableKeptCount,
      0,
      '内部页是可丢弃的，不算「无法保存而保留」'
    );
    assert.deepEqual(handles.removedIds.flat(), [1, 2], '内部页必须被关掉');
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id),
      [4],
      '窗口里除管理页与「无法保存而保留的页」（本构造为 0）之外没有其他标签'
    );
  });

  it('S2 占位是固定标签页（collectPinnedTabs=false）⇒ 不回收、也不进 remove 列表', async () => {
    const http = makeTab(1, 'https://example.com/1');
    const pinnedNewTab = makeTab(2, 'chrome://newtab/', { pinned: true });
    const handles = installChromeMock([http, pinnedNewTab], { collectPinnedTabs: false });
    const { tabManager } = await import('@/background/TabManager');
    const { runIconClick } = await import('@/background/iconClickAction');
    const closed: number[] = [];

    await runIconClick(
      { windowId: WINDOW_ID },
      {
        queryTabs: async () => handles.currentTabs(),
        countCollectableTabs: async () => 1,
        saveAllTabs: tabs => tabManager.saveAllTabs(tabs),
        openTabManager: async () => {
          handles.addTab(makeTab(500, MANAGER_URL));
        },
        closeTab: async tabId => {
          closed.push(tabId);
          await handles.closeTab(tabId);
        },
        notify: async () => { /* noop */ },
      }
    );

    assert.deepEqual(closed, [], 'pinned 占位不归图标路径回收 —— 错关 = 丢');
    assert.deepEqual(handles.removedIds.flat(), [1], 'pinned 占位也不进 remove 列表');
    assert.deepEqual(handles.windowTabs().map(tab => tab.id), [2, 500], 'pinned 占位仍在原处');
  });
});

describe('固定标签页语义不变', () => {
  it('collectPinnedTabs=false ⇒ pinned 既不在保存结果里、也不在 remove 的 id 里', async () => {
    const pinned = makeTab(1, 'https://pinned.example.com/', { pinned: true });
    const tabs = [
      pinned,
      makeTab(2, 'https://example.com/2'),
      makeTab(3, 'https://example.com/3'),
    ];
    const handles = installChromeMock(tabs, { collectPinnedTabs: false });
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(summary.savedCount, 2, 'pinned 不保存');
    assert.equal(summary.droppedPinnedCount, 1, '丢弃数必须如实回报');
    assert.deepEqual(handles.removedIds.flat().sort((a, b) => a - b), [2, 3], 'pinned 不关闭');
    assert.deepEqual(
      handles.windowTabs().map(tab => tab.id),
      [1],
      'pinned 仍在原地，窗口不会空（也不该多开占位）'
    );
    assert.equal(handles.created.length, 0);
  });
});

describe('关失败不许静默', () => {
  it('只关掉一部分 ⇒ error 通知带未关数量，摘要反映未关完', async () => {
    const tabs = [
      makeTab(1, 'https://example.com/1'),
      makeTab(2, 'https://example.com/2'),
      makeTab(3, 'https://example.com/3'),
      makeTab(4, 'chrome://newtab/'),
    ];
    // 只关掉 1 个：tab 2 / 3 本该关却没关。
    const handles = installChromeMock(tabs, { removeOnly: 1 });
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary, '保存本身成功了，摘要必须照常返回');
    assert.equal(summary.notClosedCount, 2, '关完之后重新查窗口：2 个本该关掉的标签还在');
    assert.equal(
      handles.notifications.length,
      1,
      '「显示通知提醒」默认关闭，失败通知必须是 kind:error 才发得出来'
    );
    assert.match(handles.notifications[0].message ?? '', /2/, '必须说清未关掉几个');
    assert.match(handles.notifications[0].message ?? '', /没能关闭/, '必须说清发生了什么');
    assert.match(
      handles.notifications[0].message ?? '',
      /可能重复保存/,
      '部分关闭的用户动作是「手动关掉剩下的」，不能混同于「功能没生效」'
    );
  });

  it('一个都没关掉 ⇒ 文案说「关闭功能未生效」，不谎报成功', async () => {
    const tabs = [makeTab(1, 'https://example.com/1'), makeTab(2, 'https://example.com/2')];
    const handles = installChromeMock(tabs, { removeOnly: 0 });
    const { tabManager } = await import('@/background/TabManager');

    const summary = await tabManager.saveAllTabs(tabs);

    assert.ok(summary);
    assert.equal(summary.notClosedCount, 2);
    assert.match(handles.notifications[0].message ?? '', /全都没能关闭/);
    assert.match(handles.notifications[0].message ?? '', /未生效/);
  });
});

describe('跨窗口零风险', () => {
  it('只关传进来的那批标签所属的窗口里的标签', async () => {
    const tabs = [
      makeTab(1, 'https://example.com/a', { windowId: WINDOW_ID }),
      makeTab(2, 'https://example.com/b', { windowId: WINDOW_ID + 1 }),
    ];
    const handles = installChromeMock(tabs);
    const { tabManager } = await import('@/background/TabManager');

    await tabManager.saveAllTabs(tabs);

    assert.deepEqual(
      handles.removedIds.flat(),
      [1],
      '另一个窗口的标签绝不能被这个窗口的调用关掉'
    );
  });
});
