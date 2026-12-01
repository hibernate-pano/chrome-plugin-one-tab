import { logInfo } from '../../utils/log';
import { isStorableTabUrl } from '../../utils/inputValidation';

/**
 * 内部 URL = 浏览器 / 扩展自己的页面：保存下来没有意义（恢复时也开不出来），
 * 所以 filterValidTabs 直接丢掉。
 *
 * ── 这是本仓库的 URL 策略单源（2026-10-05 起）──────────────────────────
 * 本表答的是「这是不是我们自己的页面」，按**前缀**拒；下面引用的
 * isStorableTabUrl 答的是「这个 URL 能不能存进数据库」，按**协议**拒。
 * 两道门串联：先过协议表（拒 javascript:/vbscript:/data: 这类危险 schema），
 * 再过本表（拒 chrome:// / edge:// / chrome-extension:// / about:）。
 *
 * ⚠️ 别再加第三套表。历史上这里是「两套表对 about: 给出相反答案」的根源：
 * 本表判它内部（不保存）、旧版 sanitizeTabUrl 放行它（合法可导航）。
 * 现在 sanitizeTabUrl 已拆成 isStorableTabUrl（存） / isOpenableTabUrl（开），
 * about: 在**存储门**下不可存（about:blank 无内容），在本表下也判内部——
 * 两个问题各自的答案都由唯一一处给出。
 *
 * ⚠️ 2026-10-05 之前 isValidTab **只看本表**，于是 file: / blob: / devtools: /
 * view-source: 全部放行并入库，而当时的还原侧（sanitizeTabUrl 等价于
 * 「可打开」）会把它们滤掉——产生「存得下、回不来」的会话，且还原率判据
 * 按整组生效会把同组正常标签一起隐藏。现在协议由 isStorableTabUrl 统一裁决，
 * file:/blob: 这类「有保存价值但本设备打不开」的地址可以入库（打开与否由
 * isOpenableTabUrl 在渲染/点击时判定），危险 schema 则在入库前就拒。
 *
 * 若要增删内部协议，只改这里一处。
 */
const INTERNAL_URL_PREFIXES = ['chrome://', 'chrome-extension://', 'edge://', 'about:'];

export const isInternalUrl = (url: string): boolean =>
  INTERNAL_URL_PREFIXES.some(prefix => url.startsWith(prefix));

export const isValidTab = (tab: chrome.tabs.Tab): boolean => {
  if (tab.url) {
    // 协议门 + 内部页门：任一不过即丢弃
    return isStorableTabUrl(tab.url) && !isInternalUrl(tab.url);
  }
  // 加载中的标签：url 为空但 pendingUrl 有值 —— 保留它，让 factory 用
  // pendingUrl 落盘（见 resolveStorableUrl）。两者都空才靠 title 兜底。
  if (tab.pendingUrl) {
    return isStorableTabUrl(tab.pendingUrl) && !isInternalUrl(tab.pendingUrl);
  }
  return !!tab.title && tab.title.trim().length > 0;
};

/**
 * 这个标签**真正**的网址是什么（2026-10-19 审计 F-2）。
 *
 * 【为什么需要这个函数】Chrome 在标签仍在加载时给出 `url: ''` +
 * `pendingUrl: 'https://…'`。原先 factory 写死 `tab.url || 'about:blank'`，
 * 于是恢复出来的会话里躺着一条空白页，真实网址**永久丢失** —— 而保存动作
 * 同时把原标签关掉了，用户连「那个页面是什么」都无从得知。
 *
 * 判据顺序（唯一口径，两个调用方共用）：
 *   1. `tab.url`  —— 正式地址
 *   2. `tab.pendingUrl` —— 加载中的目标地址
 *   3. 都没有 → **返回空串**，由调用方丢弃这条标签
 *
 * 【为什么第 3 步不兜底成 about:blank】about:blank 是能存、能同步、能恢复的
 * 假地址：它会出现在会话里、恢复时开出一个空白页，让用户以为那个网页还在。
 * 「这条标签没存下来」比「存了一条空的」诚实得多 —— 前者会少一条记录，
 * 后者会让用户反复去找一个已经找不到的页面。
 *
 * pendingUrl 也要过协议门：它是浏览器即将导航到的地址，与 url 同一套策略
 * （危险 schema / 内部页同样不存）。
 */
export const resolveStorableUrl = (tab: chrome.tabs.Tab): string => {
  const candidates = [tab.url, tab.pendingUrl].filter(
    (value): value is string => typeof value === 'string' && value.length > 0
  );
  for (const candidate of candidates) {
    if (isStorableTabUrl(candidate) && !isInternalUrl(candidate)) {
      return candidate;
    }
  }
  return '';
};

export interface FilterTabsOptions {
  /**
   * 是否包含固定标签页（pinned tabs）
   * - true：包含 pinned 标签页
   * - false：排除所有 pinned 标签页（默认）
   */
  includePinned?: boolean;
}

export const filterValidTabs = (
  tabs: chrome.tabs.Tab[],
  options: FilterTabsOptions = {}
): chrome.tabs.Tab[] => {
  const includePinned = options.includePinned ?? false;

  logInfo(`[DEBUG filterValidTabs] ========== 过滤标签页 ==========`);
  logInfo(`[DEBUG filterValidTabs] options 参数:`, options);
  logInfo(`[DEBUG filterValidTabs] includePinned 值: ${includePinned}`);
  logInfo(`[DEBUG filterValidTabs] includePinned 类型: ${typeof includePinned}`);
  logInfo(`[DEBUG filterValidTabs] 输入标签页数量: ${tabs.length}`);
  logInfo(`[DEBUG filterValidTabs] 固定标签页数量: ${tabs.filter(t => t.pinned).length}`);

  const filtered = tabs.filter(tab => {
    if (!isValidTab(tab)) {
      logInfo(`[DEBUG filterValidTabs] 跳过无效标签页: ${tab.title}`);
      return false;
    }
    if (!includePinned && tab.pinned) {
      logInfo(`[DEBUG filterValidTabs] 跳过固定标签页: ${tab.title} (includePinned=${includePinned})`);
      return false;
    }
    return true;
  });

  logInfo(`[DEBUG filterValidTabs] 过滤后标签页数量: ${filtered.length}`);
  logInfo(`[DEBUG filterValidTabs] 过滤后的标签页:`, filtered.map(t => ({ title: t.title, pinned: t.pinned })));

  return filtered;
};

/**
 * 这批标签里**真正能被收集**的是哪些（= 会被存进会话的那些）。
 *
 * ── 为什么需要这个函数（2026-10-26 产品定案）──────────────────────────────
 *
 * 点扩展图标的契约变成了「**无论有没有可收集的标签，都打开标签管理器**」：
 * 有 ⇒ 先收集再打开；没有 ⇒ 直接打开。
 * ⇒ 调用方必须能**先判断**「有没有可收集的标签」——
 *   而这个判断必须与**保存路径**用的是**同一套**判据，
 *   否则会出现「图标说有、实际一个都存不下」（用户看到管理器打开却什么都没存，
 *   或者反过来：明明有标签，图标却说没有、直接跳过了收集）。
 *
 * ⇒ 判据 = `filterValidTabs`（内部页 / 危险 schema / 固定标签开关）
 *   **加上**「URL 解析得出来」（`resolveStorableUrl` 非空）——
 *   后者与 factory 里落盘用的 URL 是同一个判据：解析不出来的标签落盘就是
 *   一条空地址（`about:blank` 那种假记录）。
 *
 * ⚠️ `createTabGroupFromChromeTabs` 用的就是它 ⇒ 两条路**不可能**漂移。
 */
export const collectableTabs = (
  tabs: chrome.tabs.Tab[],
  options: FilterTabsOptions = {}
): chrome.tabs.Tab[] =>
  filterValidTabs(tabs, options).filter(tab => resolveStorableUrl(tab).length > 0);

// ─────────────────────────────────────────────────────────────────────────
// 「保存并关闭」的关闭侧判据（2026-12-01）
// ─────────────────────────────────────────────────────────────────────────

/**
 * 这个标签是不是浏览器 / 扩展自己的页面（= `isInternalUrl` 的标签版）。
 *
 * ⚠️ 与 `isValidTab` **不是**一回事：`isValidTab` 答的是「能不能存」，
 * 它把内部页判掉是对的；本函数答的是「能不能当占位 / 是不是终点页」。
 * 2026-12-01 线上缺陷正是拿前者当后者：
 * `saveAllTabs` 用 `filterValidTabs` 决定关谁 ⇒ 内部页永远不在关闭名单里
 * ⇒ 每保存一次，窗口里就多留一个关不掉的 `chrome://newtab`。
 */
export const isInternalTab = (tab: chrome.tabs.Tab): boolean => {
  const candidates = [tab.url, tab.pendingUrl];
  return candidates.some(
    (url): boolean => typeof url === 'string' && url.length > 0 && isInternalUrl(url)
  );
};

/** 标签的真实地址（含加载中的 pendingUrl），供关闭侧判据使用。 */
const tabUrlCandidates = (tab: chrome.tabs.Tab): string[] => {
  const candidates = [tab.url, tab.pendingUrl];
  return candidates.filter(
    (url): url is string => typeof url === 'string' && url.length > 0
  );
};

/** `chrome://newtab` / `about:blank` —— 最理想的占位形态（用户最习惯看到它）。 */
const isNewTabPlaceholder = (tab: chrome.tabs.Tab): boolean =>
  tabUrlCandidates(tab).some(
    url => url === 'about:blank' || url === 'chrome://newtab' || url.startsWith('chrome://newtab/')
  );

export interface SaveAllClosePlanOptions {
  /** 固定标签页是否参与保存/关闭（用户设置）。false ⇒ pinned 既不存也不关。 */
  includePinned: boolean;
  /**
   * 目标窗口里**已打开的管理页 id**。
   *
   * ⚠️ 必须来自 `chrome.tabs.query`（`getExistingTabManagerTabs`），
   * 不能由调用方传「保存时那一批标签」：管理页 URL 命中内部页前缀，
   * 若只按前缀判就会被当占位/普通内部页关掉——而它是图标点击路径的**终点页**。
   */
  managerTabIds: ReadonlySet<number>;
  /**
   * 目标窗口里**不在本批 `tabs` 里**、关完之后仍会活着的标签 id
   * （来自 `chrome.tabs.query({ windowId })` 的窗口实况）。
   *
   * ⚠️ 为什么必须有它：传进来的 `tabs` 不一定是整窗。右键「保存其他标签」
   * 传的是「全窗 − 当前活动标签」⇒ 这批**全部可关**，但窗口并不会空。
   * 只按批次判「关完是否空窗」会多开一个 `chrome://newtab`，而那条路径
   * 不打开管理页、也没人回收它 ⇒ 用户窗口里凭空多一个空白页（2026-12-01
   * 评审 B2，与 Jasper 报的症状同形）。
   */
  survivingTabIds?: ReadonlySet<number>;
  /**
   * 保存侧**实际持久化成功**的标签 id 集合（必填，无默认值）。
   * 调用方传「真正写进会话的那批 chrome 标签」的 id —— 本项目里就是
   * `collectableTabs(tabs, { includePinned })` 的 id（`createTabGroupFromChromeTabs`
   * 落盘用的正是这同一个集合）。
   *
   * ⚠️ 不要在关闭侧各自再判一次「能不能存」：`resolveStorableUrl(tab)` 与
   * `isValidTab(tab)` 在「`url` 是危险 schema、`pendingUrl` 可存」时会分叉
   * （`isValidTab` 只看非空 url ⇒ 不入册；`resolveStorableUrl` 会取 pendingUrl
   * ⇒ 关闭侧误判有副本 ⇒ 关掉且会话里没有它）。关闭侧的「有副本」口径必须
   * 与保存侧**同一集合**，否则就是 S5 的翻版。
   */
  persistedTabIds: ReadonlySet<number>;
}

export interface SaveAllClosePlan {
  /**
   * 窗口里已有的、留作占位的内部页（复用，不新建）。null = 窗口里没有内部页
   * （或已有管理页 —— 管理页自己就能撑住窗口）。
   */
  placeholderTab: chrome.tabs.Tab | null;
  /** 必须先 create 一个占位再关：窗口里一个内部页都没有，关完窗口会消失。 */
  needsPlaceholder: boolean;
  /** 要关掉的标签 id（已剔除固定标签 / 占位 / 管理页 / 无法保存的页面）。 */
  tabIdsToClose: number[];
  /**
   * 因为**存不进会话**而留在原处的页面数（`data:` / `javascript:` /
   * 未知协议 / URL 解析不出来）。
   *
   * 与 `droppedPinnedCount` 是两件事：「按设置不存」vs「想存存不下」，
   * 用户动作不同（后者必须自己处理，关掉就没有副本了）。
   */
  unstorableKeptCount: number;
}

/**
 * 规划「保存并关闭」要关哪些标签。
 *
 * ── 语义（产品定：保存 ≠ 清空）──────────────────────────────────────────
 * 「保存」只存可存页（`filterValidTabs`，语义不变）；「关闭」按用户点的
 * 「保存并关闭」把窗口腾空，但**只有两种情况允许关**（二者满足其一）：
 *
 *   ① 这一批里已经有它的可恢复副本 —— 它的 id 在 `persistedTabIds` 里
 *      （= 保存侧实际入册的 `collectableTabs` 集合，见 TabManager）；
 *   ② 它本身是可丢弃的内部页 —— `isInternalUrl(url || pendingUrl)`
 *      （chrome:// / about: / edge:// / chrome-extension://，关掉能重开，零损失）。
 *
 * 两者都不满足的页面（`data:` / `javascript:` / 未知协议 / URL 解析不出来）
 * **留在原处**：存不进会话、关掉就再也回不来。
 *
 * 此外三类标签**永远不关**：
 *   · 固定标签页且 `includePinned === false` —— 不存也不关（既有产品决定）；
 *   · 占位标签 —— 窗口里已有的内部页（优先 newtab/about:blank）。留一个，
 *     否则 Chrome 会把空窗口整个关掉；窗口里没有任何内部页时才需要新建；
 *   · 已打开的管理页 —— 图标点击路径的终点，关掉等于把用户丢在空白页上。
 *
 * 优先级：**漏关是脏，错关是丢** ⇒ 判不准（没有 id / 存不下）一律不关。
 */
export const planSaveAllClose = (
  tabs: chrome.tabs.Tab[],
  options: SaveAllClosePlanOptions
): SaveAllClosePlan => {
  // 管理页是否存在以 query 结果为准（不是这批标签）：用户上次没关的管理页
  // 可能不在这批快照里，但它此刻确实在窗口中撑住窗口，且是终点页。
  const hasManagerPage = options.managerTabIds.size > 0;

  // 管理页在窗口里 ⇒ 它就是撑住窗口的那个标签，不再需要占位。
  // 窗口里没有任何内部页 ⇒ 关完全部可关标签后窗口会消失 ⇒ 需要新建占位。
  // 否则复用已有的内部页（任何 chrome:// / chrome-extension:// / edge:// /
  // about: 都行，chrome://settings 同样能让窗口不被关掉）。
  const internalTabs = tabs.filter(isInternalTab);
  const placeholderTab = hasManagerPage
    ? null
    : internalTabs.find(isNewTabPlaceholder) ?? internalTabs[0] ?? null;

  const keepIds = new Set<number>(options.managerTabIds);
  if (placeholderTab?.id !== undefined) keepIds.add(placeholderTab.id);

  const tabIdsToClose: number[] = [];
  let unstorableKeptCount = 0;
  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    if (keepIds.has(tab.id)) continue;
    if (!options.includePinned && tab.pinned === true) continue;
    // 关它的资格：这批里已有可恢复副本（①，与保存侧同一集合），
    // 或它本身是可丢弃的内部页（②）。
    // 两者都不满足 ⇒ 留在原处 —— 关掉就再也没有这份页面了。
    const hasRecoverableCopy = options.persistedTabIds.has(tab.id);
    if (!hasRecoverableCopy && !isInternalTab(tab)) {
      unstorableKeptCount += 1;
      continue;
    }
    tabIdsToClose.push(tab.id);
  }

  // 需要新建占位的唯一情形：窗口里**一个内部页都没有**，这一轮确实有关闭动作，
  // 且关完之后**整窗**不会剩下任何标签 —— 否则 Chrome 会把空窗口整个关掉。
  // 「整窗」= 本批可关的 + 本批之外仍活着的（survivingTabIds）。
  const closeSet = new Set(tabIdsToClose);
  const windowWouldBeEmpty =
    tabs.length > 0 && tabs.every(tab => tab.id !== undefined && closeSet.has(tab.id));
  // 本批之外还有标签活着（例如「保存其他标签」时留下的当前活动页）⇒
  // 窗口不会空，既不需要也不可能用占位去撑它。
  const survivingCount = options.survivingTabIds?.size ?? 0;
  const needsPlaceholder =
    !hasManagerPage &&
    internalTabs.length === 0 &&
    windowWouldBeEmpty &&
    survivingCount === 0 &&
    tabIdsToClose.length > 0;

  return { placeholderTab, needsPlaceholder, tabIdsToClose, unstorableKeptCount };
};
