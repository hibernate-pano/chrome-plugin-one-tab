import { storage } from '@/utils/storage';
import { UPLOAD_DEBOUNCE_MS } from '@/core/syncTiming';
import { createTabGroupFromChromeTabs, collectableTabs, planSaveAllClose, isInternalUrl } from '@/domain/tabGroup';
import { cacheManager } from '@/utils/performance';
import { trackProductEvent } from '@/utils/productEvents';
import { syncEngine } from '@/services/syncEngine';
import { sanitizeTabUrl, isOpenableTabUrl } from '@/utils/inputValidation';
import { enqueue } from './mutationQueue';
import { createSeqRegistry } from '@/utils/seqRegistry';
import { getDeviceId } from '@/utils/deviceUtils';
import { saveAllSuccessMessage, type SaveAllSummary } from '@/domain/tabGroup/saveFeedbackCopy';
import { issueSaveReceipt, paintSaveReceipt } from './saveReceipt';
import { MANAGER_PAGE_PATH } from '@/core/managerPage';
import { kvGet, kvSet } from '@/storage/storageAdapter';
import type { OpStamp } from '@/core/opStamp';
import { logError, logInfo, logWarn } from '../utils/log';

// 保存路径也走同一套印记（与 mutationService 的 registry 各持一实例，但无 memo、
// 同一持久化 key + Lamport 推导，因此互相一致）。无印记的组在合并中等价于
// EMPTY_STAMP（全序最小值）：一旦它被云端带上印记的副本碰上，本地标签列表会整体输掉。
const seqRegistry = createSeqRegistry({
  kvGet,
  kvSet,
  getGroups: () => storage.getGroups(),
});

/** 新实体的印记：本设备下一个 Lamport 序号 */
async function stampForNewEntity(): Promise<OpStamp> {
  return { d: await getDeviceId(), s: await seqRegistry.nextSeq() };
}

/**
 * 统一的标签页管理器
 * 负责处理所有与标签页相关的操作，避免代码重复
 */
export class TabManager {
  private static instance: TabManager;

  private constructor() { }

  static getInstance(): TabManager {
    if (!TabManager.instance) {
      TabManager.instance = new TabManager();
    }
    return TabManager.instance;
  }

  /**
   * 获取扩展页面URL
   *
   * 路径来自 `@/core/managerPage` 的单源常量 —— 此前这里是手抄的字符串，
   * 而设置页的「回到 TapStack」出口也要同一个路径。各自手抄早晚会漂，
   * 而漂了之后的症状是「先白屏再跳转」，极难查。
   */
  private getExtensionUrl(): string {
    return chrome.runtime.getURL(MANAGER_PAGE_PATH);
  }

  /**
   * 检查是否已有标签管理页面打开
   *
   * @param windowId 只在这个窗口里找（给了就别去动别的窗口的页面）
   */
  private async getExistingTabManagerTabs(windowId?: number): Promise<chrome.tabs.Tab[]> {
    const extensionUrl = this.getExtensionUrl();
    if (windowId === undefined) {
      return await chrome.tabs.query({ url: extensionUrl + '*' });
    }
    return await chrome.tabs.query({ url: extensionUrl + '*', windowId });
  }

  /**
   * 关标签之后，目标窗口里还有几个「本该关掉却没关掉」的标签。
   *
   * 为什么重新 query 而不是信任 `chrome.tabs.remove` 的 resolve：批量 remove
   * 只保证「没有抛错」，不保证每个 id 都真的被关掉；而它抛错也不代表一个都
   * 没关（过期 id 会让整批 promise reject，有效的那部分已经关掉了）。
   * 唯一能回答「关干净了没有」的是窗口的当前状态。
   *
   * 查询本身失败时按「都没关掉」处理并打日志 —— 宁可多报一次失败，
   * 也不许把「不知道」说成「成功」。
   */
  private async countTabsLeftOpen(
    windowId: number | undefined,
    expectedClosedIds: number[]
  ): Promise<number> {
    const expected = new Set(expectedClosedIds);
    try {
      const remaining = windowId === undefined
        ? await chrome.tabs.query({ currentWindow: true })
        : await chrome.tabs.query({ windowId });
      return remaining.filter(
        tab => tab.id !== undefined && expected.has(tab.id)
      ).length;
    } catch (error) {
      logWarn('关闭标签页后无法确认窗口状态，按「都没关掉」处理:', error);
      return expectedClosedIds.length;
    }
  }

  /**
   * 这批标签里**有几个是能被收集的**（= 会被存进会话的那些）。
   *
   * ── 为什么要有它（2026-10-26 产品定案）─────────────────────────────────
   *
   * 点扩展图标的契约是「**无论有没有可收集的标签，都打开标签管理器**」：
   * 有 ⇒ 先收集再打开；没有 ⇒ 直接打开（**不**报「没有可保存的标签页」——
   * 那条错误是给「按了快捷键什么也没发生」准备的，而这一次用户**确实**得到
   * 了东西：管理器）。
   *
   * ⇒ 调用方必须能**先判断**，而这个判断必须与**保存路径**同一套判据
   *   ⇒ 这里直接用 domain 层的 `collectableTabs`（factory 落盘也用它）。
   *
   * @param tabs 要判断的那批标签（通常是被点的那一个窗口的全部标签）
   * @returns 可收集的条数（0 = 这一窗没有能存成会话的标签）
   */
  async countCollectableTabs(tabs: chrome.tabs.Tab[]): Promise<number> {
    // 与 saveAllTabs 读的是同一份设置（固定标签页收不收集由用户开关决定）。
    const settings = await storage.getSettingsForLocalUse();
    const includePinned = settings.collectPinnedTabs ?? false;
    return collectableTabs(tabs, { includePinned }).length;
  }

  /**
   * 打开或激活标签管理器页面
   *
   * @param shouldRefresh 是否刷新已存在的页面
   * @param windowId 打开在哪个窗口（给了就在那个窗口里找/开）。
   *   ⚠️ **多实例共存的命门**：不传就跨窗口找 —— 找到的是「另一个窗口里的
   *   管理器」时，`tabs.update(active:true)` 会把**那个窗口**带到前台，
   *   而用户是在**这边**点的图标 ⇒ 看着像「点了没反应」。
   *   点图标那条路必须传 windowId（= 点图标那个窗口）。
   */
  async openTabManager(shouldRefresh: boolean = false, windowId?: number): Promise<void> {
    const existingTabs = await this.getExistingTabManagerTabs(windowId);

    if (existingTabs.length > 0) {
      const tab = existingTabs[0];
      if (tab.id) {
        await chrome.tabs.update(tab.id, { active: true });
        if (shouldRefresh) {
          await chrome.tabs.reload(tab.id);
        }
      }
    } else {
      // ⚠️ 窗口作用域：不传 windowId ⇒ 新标签开在「最后被聚焦的窗口」，
      //   多实例时用户在自己这边看着「点了没反应」⇒ 点图标那条路必须传。
      await chrome.tabs.create({
        url: this.getExtensionUrl(),
        ...(windowId === undefined ? {} : { windowId }),
      });
    }
  }

  /**
   * 保存所有标签页
   *
   * @returns 成功时返回保存摘要（保存了多少、丢了多少固定标签），
   *          失败时返回 null。
   *
   * ── 2026-10-18：不许对没发生的事报成功 ───────────────────────────────
   * 本函数在「清洗后一个标签都不剩」（整窗都是内部页 / 危险 schema，或固定标签页
   * 开关关闭导致全被过滤）时弹一条通知然后 `return` —— 而调用方原先**不看返回值**，
   * `SAVE_ALL_TABS` 照样回 `success:true`，popup 的保存按钮就地显示「已保存」。
   * 用户看到「已保存」，实际列表里没有新会话（与 1.22.16 修掉的 saveCurrentTab
   * 是同一类缺陷：预检失败仍报成功）。
   *
   * ── 2026-10-20 审计 A-4：返回摘要而不只是 boolean ────────────────────
   * 「保存成功」不是全部事实：默认配置下固定标签页**既没保存也没关闭**，
   * 而通知只报成功的那一半。调用方（popup 按钮反馈）需要知道丢了多少，
   * 才能说出「已保存 12 个，另有 3 个固定标签未保存」。
   * 返回 boolean 时这些信息只能留在 SW 内部 —— popup 看不到，
   * 而 popup 的按钮反馈恰恰是用户盯着的那块屏幕。
   */
  async saveAllTabs(inputTabs?: chrome.tabs.Tab[]): Promise<SaveAllSummary | null> {
    try {
      let tabs = inputTabs ?? [];

      if (!inputTabs) {
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            tabs = await chrome.tabs.query({ currentWindow: true });
            break;
          } catch (error) {
            logWarn(`查询标签页失败，重试 ${attempt + 1}/3`, error);
            if (attempt === 2) {
              throw error;
            }
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        }
      }

      const cache = cacheManager.getCache('storage');
      cache.delete('settings');
      // 本地保存路径：读失败降级为默认值即可（collectPinnedTabs 只是本地行为开关）。
      // 不能让一次瞬时存储错误把「保存全部标签」整条打死——那是为了一个只影响云端的
      // 隐患赔上本地保存功能，不成比例。见 storage.getSettingsForLocalUse 的分流理由。
      const settings = await storage.getSettingsForLocalUse();
      const collectPinnedTabs = settings.collectPinnedTabs ?? false;

      // ── 2026-10-20 审计 A-4：被丢弃的固定标签从不被提起 ────────────────
      // 默认配置下 collectPinnedTabs=false ⇒ 用户 pin 在窗口里的标签
      // **既不会被保存、也不会被关闭**，它们就那么留在原处。
      // 而成功通知只写「已将 N 个标签页保存为新会话」—— 用户 pin 了 3 个
      // 工作台，收到「已保存 12 个」，那 3 个去哪了？它们通常正是最重要的
      // 页面，而用户无从得知。这是「声明 ≠ 行为」的直接违反。
      //
      // 丢弃数必须**同时**出现在：① 系统通知；② 回给 popup 的结果里
      // （popup 的按钮反馈是用户真正盯着的那块屏幕）。
      const droppedPinnedCount = collectPinnedTabs
        ? 0
        : tabs.filter(tab => tab.pinned === true).length;

      const tabGroup = createTabGroupFromChromeTabs(tabs, {
        includePinned: collectPinnedTabs,
      });

      // URL 清洗（2026-10-05 起语义明确为「能不能存」）：拒绝 javascript:/
      // data:/vbscript: 这类危险 schema。注意 **file: / blob: 现在会通过**——
      // 它们能存进数据库（保存时用户确实打得开），只是在别的设备上未必打得开，
      // 那种情况由读取侧的 unopenable 标记 + 打开时的兜底提示处理。
      // 失败计数用日志告知，不污染 storage，也不打断保存流程。
      const sanitizedTabs: typeof tabGroup.tabs = [];
      let droppedTabs = 0;
      for (const t of tabGroup.tabs) {
        const url = sanitizeTabUrl(t.url);
        if (url) sanitizedTabs.push({ ...t, url });
        else droppedTabs++;
      }
      if (droppedTabs > 0) {
        logWarn(`[TabManager] 保存时丢弃 ${droppedTabs} 个危险 URL 标签`);
      }
      const safeGroup = { ...tabGroup, tabs: sanitizedTabs };

      if (safeGroup.tabs.length === 0) {
        await this.showNotification({
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: 'TapStack',
          message: '当前窗口里没有可保存的标签页',
          // **失败**（一个标签都没存下），不是「操作的一部分」：必须 'error'，
          // 否则默认关闭的「显示通知提醒」会把它整条吞掉 —— 用户按了快捷键、
          // 标签没保存、标签没关、屏幕上什么都不动，只能猜「没点上还是坏了」。
          // 同文件其余失败通知（内部页面/固定页开关/危险 URL）都是 'error'。
          kind: 'error',
        });
        // 一个标签都没存下 ⇒ 不是成功。调用方据此不得报「已保存」。
        return null;
      }

      // 单写者：读-改-写必须整体在队列内（只把读放进队列、写在队列外 =
      // 与其他 job 交错读改写，会丢刚写入的会话）。写走直写：SW 可随时被挂起，
      // 防抖窗口期内的保存会丢失；且 SW 内 mutation 已是直写，混用会互相覆盖。
      await enqueue('saveAllTabs', async () => {
        const existingGroups = await storage.getGroupsForWrite();
        const stamped: typeof safeGroup = { ...safeGroup, lastOp: await stampForNewEntity() };
        await storage.setGroupsImmediate(
          [stamped, ...existingGroups].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
        // ponytail: 自动上传承诺接入点。SW 保存路径完全绕过 Redux（直接 setGroups），
        // autoSyncMiddleware 永远监听不到 saveGroup.fulfilled——这里补上 scheduleUpload
        // 让"保存后自动同步云端"实际生效（未登录时 syncEngine 安全跳过）。
        // 第二个参数＝本次改动过的会话 id：WebDAV 归属待决期只允许上传这些，
        // 否则「保存一个标签页」会把全部历史会话推上用户的云盘（P1#4 第二半）。
        //
        // ── 2026-10-23（DS-43-19）：为什么**搬进队列内**并 await ─────────────
        // 「本次改动的会话 id」的登记与「上传轮次结束时清白名单」是两个
        // 没有互斥的写者 ⇒ 登记还在飞行中就返回 ⇒ 那一轮上传既看不到它、
        // 又会把它连坐清掉 ⇒ **这次改动永远不上云**，而界面报「同步成功」。
        // 放进队列内并 await ⇒ 登记与上传轮次**不可能交错**（单写者），
        // 且命令返回前登记已落盘（顺带关掉 MV3「SW 在两条写之间被回收」的窗口）。
        await syncEngine.scheduleUpload(UPLOAD_DEBOUNCE_MS, [safeGroup.id]);
      }, { priority: 'high' });

      // ── 2026-10-23：徽标回执（不依赖任何开关的成功凭据）───────────────
      //
      // 为什么必须有这一句：上面那条通知**没有 kind** ⇒ 按 showNotification
      // 的分流规则按 'success' 处理 ⇒ **受「显示通知提醒」开关约束**，而那个
      // 开关**默认关闭**（src/utils/storage.ts）⇒ 默认配置下这条通知根本不发。
      // 加上快捷键路径**明确不打开管理页** ⇒ 管理页那个「已保存 N」的内联反馈
      // 在这条路上也没有。
      // ⇒ 用户按 ⌘⇧S 保存整窗 → 标签被关掉、窗口被腾空 → **屏幕上零反馈**。
      //   而「我刚才那 20 个标签存到哪了？叫什么名字？」正是他此刻的问题。
      //
      // 为什么是徽标而不是通知：
      //   · 「显示通知提醒」默认关闭是**已拍板的产品决定**（用户偏好，不能推翻）；
      //     把成功通知改成无条件发 = 推翻一个已决定的用户偏好。
      //   · 徽标**零新权限**（chrome.action.setBadgeText 不需要 permission）、
      //     零打扰（长在图标上，不跨应用）、**且不依赖任何开关**。
      //   · 它守的是本仓第一性原则「用户按了键没反应必须有一句话解释」的镜像：
      //     键按了、世界变了，一句话没有。
      //
      // 放在「落盘之后、关标签之前」：回执必须晚于「真的存下了」，
      // 早于「把屏幕夺走」—— 用户在标签消失的那一刻就该看到凭据。
      //
      // 会话名一起带上：用户此刻问的是「存到哪了？**叫什么名字？**」，
      // 而徽标只有 4 个字符放不下一个域名 ⇒ 名字进 tooltip（悬停可见）。
      // ── 2026-12-01：保存 ≠ 清空 —— 「关谁」单独判 ─────────────────────────
      // 旧实现用 filterValidTabs 决定关谁 ⇒ 内部页（chrome:// / about: /
      // 扩展页）永远进不了关闭名单，而关标签前的占位 newtab 自己也是内部页
      // ⇒ 每保存一次就多留一个关不掉的空白页（线上 1.33.0 可复现：
      // 连续两次「保存并关闭」，窗口里累积两个 chrome://newtab）。
      // 保存侧仍用 filterValidTabs（语义不变）；关闭侧判据见 planSaveAllClose。
      //
      // ⚠️ 管理页 URL 同样命中 chrome-extension://，而关闭发生在 openManager
      // **之前** ⇒ 用户上次没关的管理页此刻就在窗口里。必须在这里用
      // getExistingTabManagerTabs 拿已打开管理页的 id 并从待关列表剔除；
      // 不能靠调用方传（Header / TabList / iconClickAction 三条路径，漏一条
      // 就会把终点页关掉，用户落到空白页上）。
      const targetWindowId = tabs.find(
        tab => typeof tab.windowId === 'number'
      )?.windowId;
      // 只操作传进来的那批标签所属的那个窗口：批里混进别的窗口时（理论上
      // 不该发生），宁可不关，也不替另一个窗口做决定。
      const windowTabs =
        targetWindowId === undefined
          ? tabs
          : tabs.filter(tab => tab.windowId === targetWindowId);

      // ── 管理页 id：query 失败不许把「保存成功」说成失败（评审 S4）────────
      // 本段在**落盘之后**：抛出去会被外层 catch 报「保存标签页时发生错误」，
      // 而会话其实已经写进去了 ⇒ 用户重试 ⇒ 重复会话。
      // 失败时退回「按 URL 前缀从本批里认出管理页」，宁可不关，不改保存结论。
      let managerTabIdsInScope: Set<number>;
      try {
        const managerTabs = await this.getExistingTabManagerTabs(targetWindowId);
        managerTabIdsInScope = new Set(
          managerTabs
            .filter(tab => tab.id !== undefined)
            // 没有 windowId 时 query 是跨窗口的 ⇒ 只认本次这批标签里的管理页。
            .filter(
              tab =>
                targetWindowId !== undefined ||
                windowTabs.some(candidate => candidate.id === tab.id)
            )
            .map(tab => tab.id as number)
        );
      } catch (error) {
        logWarn('查询已打开的管理页失败，按 URL 前缀识别管理页（宁可不关）:', error);
        const managerPageUrl = this.getExtensionUrl();
        managerTabIdsInScope = new Set(
          windowTabs
            .filter(tab => tab.id !== undefined)
            .filter(tab =>
              [tab.url, tab.pendingUrl].some(
                url => typeof url === 'string' && url.startsWith(managerPageUrl)
              )
            )
            .map(tab => tab.id as number)
        );
      }

      // ── 窗口实况（评审 B2）────────────────────────────────────────────────
      // 传进来的 `tabs` 可能只是整窗的一部分：右键「保存其他标签」传的是
      // 「全窗 − 当前活动标签」。此时这批全部可关，但窗口并不会空 ⇒
      // 只按本批判空窗会多开一个 chrome://newtab，且这条路径不打开管理页、
      // 没人回收 ⇒ 用户窗口里凭空多一个空白页。
      const batchTabIds = new Set(
        windowTabs
          .map(tab => tab.id)
          .filter((id): id is number => id !== undefined)
      );
      const survivingTabIds = new Set<number>();
      if (targetWindowId !== undefined) {
        try {
          const liveTabs = await chrome.tabs.query({ windowId: targetWindowId });
          for (const tab of liveTabs) {
            if (tab.id !== undefined && !batchTabIds.has(tab.id)) {
              survivingTabIds.add(tab.id);
            }
          }
        } catch (error) {
          logWarn('查询窗口实况失败，占位判据退回按本批计算:', error);
        }
      }

      // 关闭侧「有副本」必须用保存侧**实际入册**的同一集合（评审 blocker）：
      // 不能各自用 resolveStorableUrl 再判一次 —— `url` 是 data:、`pendingUrl`
      // 可存时两者会分叉，关闭侧会关掉一个根本没进会话的页面。
      const persistedTabIds = new Set(
        collectableTabs(tabs, { includePinned: collectPinnedTabs })
          .map(tab => tab.id)
          .filter((id): id is number => id !== undefined)
      );
      const closePlan = planSaveAllClose(windowTabs, {
        includePinned: collectPinnedTabs,
        managerTabIds: managerTabIdsInScope,
        survivingTabIds,
        persistedTabIds,
      });
      const tabIdsToClose = closePlan.tabIdsToClose;

      await this.showSaveReceipt(safeGroup.tabs.length, safeGroup.name);

      await this.showNotification({
        type: 'basic',
        iconUrl: chrome.runtime.getURL('icons/icon128.png'),
        title: 'TapStack',
        message: saveAllSuccessMessage({
          savedCount: safeGroup.tabs.length,
          droppedPinnedCount,
          unstorableKeptCount: closePlan.unstorableKeptCount,
        })
      });

      await trackProductEvent('session_saved', {
        sessionId: safeGroup.id,
        sessionName: safeGroup.name,
        tabCount: safeGroup.tabs.length,
        pinnedCount: safeGroup.tabs.filter(tab => tab.pinned).length,
      });

      this.notifyTabManagerRefresh();


      // 占位只是在管理页打开前**撑住窗口**的临时标签：固定标签例外（pinned
      // 不归这条路径关，宁可不关也不许关错），其余占位在图标点击路径打开
      // 管理页之后会被回收（见 iconClickAction），终态才是「只剩管理页」。
      const pinnedPlaceholder =
        closePlan.placeholderTab?.pinned === true && !collectPinnedTabs;
      let placeholderTabId = pinnedPlaceholder
        ? undefined
        : closePlan.placeholderTab?.id;

      let notClosedCount = 0;
      if (tabIdsToClose.length > 0) {
        try {
          if (closePlan.needsPlaceholder) {
            // ⚠️ 2026-10-24：占位新标签必须开在**被关标签所在的那个窗口**里。
            // `chrome.tabs.create` 不带 windowId ⇒ 开在「最后被聚焦的窗口」，
            // 而多窗口 / 多 Chrome 实例并存时那可能是**另一个**窗口 ⇒
            // 用户在点的那一边看着窗口被清空，另一个窗口凭空多出一个新标签
            // （用户描述的「单独 Chrome APP 实例里点了，标签页和管理器都没出现」）。
            //
            // 为什么需要这个占位标签：Chrome 在「窗口最后一个标签被关掉」时会
            // **把整个窗口关掉** ⇒ 用户的窗口凭空消失。
            // 窗口里已有任何内部页（newtab / settings / about:blank / 管理页）
            // 时一律复用它、不新建 —— 否则每保存一次就多一个空白页。
            const createdPlaceholder = await chrome.tabs.create(
              targetWindowId === undefined
                ? { url: 'chrome://newtab' }
                : { url: 'chrome://newtab', windowId: targetWindowId }
            );
            placeholderTabId = createdPlaceholder?.id;
          }
          await chrome.tabs.remove(tabIdsToClose);
        } catch (error) {
          logWarn('关闭标签页时出错:', error);
        }

        // ── 关失败不许静默（2026-12-01）────────────────────────────────────
        // 批量 remove 只保证「没抛错」，不保证每个 id 都真的关掉了；抛错也
        // 不代表一个都没关。唯一诚实的判据是**关完之后再查一次窗口**：
        // 还有多少「本该关掉」的标签仍在原地。
        notClosedCount = await this.countTabsLeftOpen(targetWindowId, tabIdsToClose);
        const closedCount = tabIdsToClose.length - notClosedCount;
        if (notClosedCount > 0) {
          // 用户要求的动作没发生 ⇒ 'error'（不受「显示通知提醒」开关约束）。
          // 两种失败的用户动作不同，必须分开说：
          //   · 一个都没关掉 = 关闭功能没生效 ⇒ 重试；
          //   · 关了一部分   = 可能重复保存 ⇒ 手动关掉剩下的。
          const message =
            closedCount === 0
              ? `已保存 ${safeGroup.tabs.length} 个标签页，但 ${notClosedCount} 个标签页全都没能关闭（关闭功能未生效），请重试`
              : `已保存 ${safeGroup.tabs.length} 个标签页；已关闭 ${closedCount} 个，还剩 ${notClosedCount} 个没能关闭（可能重复保存，请手动关闭）`;
          await this.showNotification({
            type: 'basic',
            iconUrl: chrome.runtime.getURL('icons/icon128.png'),
            title: 'TapStack - 关闭标签页失败',
            message,
            kind: 'error',
          });
        }
      }

      // 走到这里 = 会话已落盘（关标签失败不影响保存本身，但必须如实回报）。
      return {
        savedCount: safeGroup.tabs.length,
        droppedPinnedCount,
        notClosedCount,
        unstorableKeptCount: closePlan.unstorableKeptCount,
        placeholderTabId,
      };

    } catch (error) {
      logError('保存标签页失败:', error);

      // 显示错误通知
      await this.showNotification({
        type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: 'TapStack - 保存失败',
          message: '保存标签页时发生错误，请重试',
          kind: 'error',
        });

      throw error;
    }
  }

  /**
   * 保存当前标签页
   *
   * @returns 是否**真的保存了**。
   *
   * ── 2026-10-09 专家团体检 P0：不许对没发生的事报成功 ──────────────────
   * 本函数有 3 条预检早退（内部页 / 固定页开关关闭 / URL 清洗后为空），
   * 每条都自己弹了失败通知然后 `return` —— 而调用方原先**不看返回值**，
   * 无条件再弹一条「当前标签页已保存」。用户于是连收两条互相矛盾的通知：
   *   ① 「无法保存此页面」  ② 「当前标签页已保存」
   * 这正是「预检失败但仍继续执行并报成功」。
   *
   * 现在返回 boolean：只有走到 `chrome.tabs.remove` 之后才算 true。
   * 调用方（快捷键 / 右键菜单）据此决定要不要发成功通知。
   * 失败通知仍由本函数在**判定失败的那一刻**发（原因更具体），
   * 调用方不得再补发一条泛化的成功文案。
   */
  async saveCurrentTab(tab: chrome.tabs.Tab): Promise<boolean> {
    logInfo('保存当前标签页:', tab.url);

    // 内部 URL 判定收敛到 domain/tabGroup/filters.isInternalUrl（唯一真相源）。
    // 原先这里内联了一份残缺列表（只认 chrome:// 与 chrome-extension://，
    // 漏了 edge:// 与 about:），与同文件上方 filterValidTabs 用的完整列表给出
    // 不同答案。改成引用后**可观测行为不变**——下方 createTabGroupFromChromeTabs
    // 内部先走 filterValidTabs → isValidTab → isInternalUrl，那两类页面在那里
    // 已经被丢弃。消除的是「同一判断两处不同答案」的隐患（下次往 filters 里加
    // 协议时旧代码会静默漏掉这条路径），不是修一个正在漏的数据 bug。
    // 注意这与后面的 sanitizeTabUrl 是两道正交的串联门：先按前缀滤掉自己的
    // 页面，再按协议滤掉危险地址。about: 是唯一被两表同时点名的协议
    // （这里拒、sanitizeTabUrl 放行），必须靠这道门挡住。
    if (!tab.url || isInternalUrl(tab.url)) {
      // 2026-10-07 P2（静默失败清单 #6）：原先直接 return，用户按了 Alt+S
      // 什么都没发生、连通知都没有 —— 与「按了键没反应」无法区分。
      await this.showNotification({
        type: 'basic',
        iconUrl: chrome.runtime.getURL('icons/icon128.png'),
        title: '无法保存此页面',
        message: '浏览器内部页面（设置、扩展商店等）无法保存为会话',
        kind: 'error',
      });
      return false;
    }

    try {
      // 同 saveAllTabs：本地保存路径，读失败降级而非抛错
      const settings = await storage.getSettingsForLocalUse();
      const collectPinnedTabs = settings.collectPinnedTabs ?? false;

      if (!collectPinnedTabs && tab.pinned) {
        // 2026-10-07 P2（静默失败清单 #7）：原先静默 return，用户会以为
        // 快捷键坏了。固定标签页默认不保存是产品决定，但必须说出来。
        await this.showNotification({
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: '未保存固定标签页',
          message: '设置中未开启「保存固定标签页」，如需保存请在设置里开启',
          kind: 'error',
        });
        return false;
      }

      const tabGroup = createTabGroupFromChromeTabs([tab], {
        includePinned: collectPinnedTabs,
      });

      // URL 清洗（saveAllTabs 同语义，单标签版本）
      const sanitizedTabs: typeof tabGroup.tabs = [];
      for (const t of tabGroup.tabs) {
        const url = sanitizeTabUrl(t.url);
        if (url) sanitizedTabs.push({ ...t, url });
      }
      const safeGroup = { ...tabGroup, tabs: sanitizedTabs };

      if (safeGroup.tabs.length === 0) {
        // 2026-10-07 P2（静默失败清单 #8）：URL 清洗后全部被丢弃时，
        // 至少要告诉用户为什么没保存成。
        await this.showNotification({
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: '无法保存此页面',
          message: '此页面的地址无法安全保存（本地文件或危险协议）',
          kind: 'error',
        });
        return false;
      }

      // 单写者 + 盖印记：与 saveAllTabs 同一语义（原先连 enqueue 都没有，属丢更新路径）。
      // 写走直写，理由同 saveAllTabs（SW 挂起丢保存 + 与 mutation 直写混用覆盖）。
      await enqueue('saveCurrentTab', async () => {
        const existingGroups = await storage.getGroupsForWrite();
        const stamped: typeof safeGroup = { ...safeGroup, lastOp: await stampForNewEntity() };
        await storage.setGroupsImmediate([stamped, ...existingGroups]);
        // ponytail: 关闭单标签时也会触发数据变更（保存到当前会话）——同样需自动上传。
        // 搬进队列内并 await 的理由同 saveAllTabs（DS-43-19：登记与清白名单
        // 必须不可能交错，且命令返回前登记已落盘）。
        await syncEngine.scheduleUpload(UPLOAD_DEBOUNCE_MS, [safeGroup.id]);
      }, { priority: 'high' });

      // ── 2026-10-23：徽标回执（同 saveAllTabs 的理由）──────────────────
      //
      // 「保存当前标签页」这条路上有**完全相同**的缺陷：
      //   · 成功通知由**调用方**发（service-worker.ts 的快捷键 / 右键菜单分支），
      //     不传 kind ⇒ 受「显示通知提醒」开关约束 ⇒ 默认关闭时**不发**；
      //   · 这条路也**不打开管理页**（service-worker.ts 明确写死）。
      // ⇒ 快捷键 Alt+S 存完一个标签，那个标签被关掉，屏幕上零反馈。
      //
      // 这里发的是**同一个**回执通道 ⇒ 两条保存路径的回执口径一致。
      await this.showSaveReceipt(safeGroup.tabs.length, safeGroup.name);

      await trackProductEvent('session_saved', {
        sessionId: safeGroup.id,
        sessionName: safeGroup.name,
        tabCount: safeGroup.tabs.length,
        pinnedCount: safeGroup.tabs.filter(item => item.pinned).length,
      });

      this.notifyTabManagerRefresh();

      if (tab.id) {
        await chrome.tabs.remove(tab.id);
      }
      return true;

    } catch (error) {
      logError('保存当前标签页失败:', error);
      throw error;
    }
  }

  /**
   * 打开单个标签页，保留标签管理器页面
   *
   * 2026-10-05：这里原本直接 `chrome.tabs.create({ url })`，而调用方
   * （popup 的 handleOpenTab）已在上游用 isOpenableTabUrl 判过；这里再加一道
   * 是为了**兜住所有其它调用路径**（恢复整窗、键盘快捷键、消息入口）。
   * 打不开时给用户一条明确通知，而不是静默失败或抛一个看不懂的错。
   */
  async openTab(url: string): Promise<void> {
    if (!isOpenableTabUrl(url)) {
      // 2026-10-05：日志只打 origin（见 faviconUtils 的同类说明）——
      // logWarn 直通生产 console，用户贴控制台截图就等于公开访问过的站点。
      // 通知文案里也只展示 origin：路径/查询串对「为什么打不开」这个判断没有增量，
      // 却可能带着 /internal/hr/salary 这样的路径。
      let origin = '(无法解析)';
      try {
        const u = new URL(url);
        origin = `${u.protocol}//${u.host}`;
      } catch {
        /* 保持占位 */
      }
      logWarn('[TabManager] 拒绝打开本设备无法导航的地址:', origin);
      await this.showNotification({
        type: 'basic',
        iconUrl: chrome.runtime.getURL('icons/icon128.png'),
        title: '无法打开此标签',
        message: `「${origin}」是本机文件、临时链接或浏览器内部页面，无法在此设备上重新打开。该标签已保留在会话中。`,
        kind: 'error',
      });
      return;
    }
    try {
      const existingTabs = await this.getExistingTabManagerTabs();
      const tabManagerId = existingTabs.length > 0 ? existingTabs[0].id : null;

      await chrome.tabs.create({ url, active: false });

      if (tabManagerId) {
        await chrome.tabs.update(tabManagerId, { active: true });
      }

    } catch (error) {
      logError('打开标签页失败:', error);
      throw error;
    }
  }

  /**
   * 把管理页**带回用户眼前**（当前窗口恢复路径的产品选择；2026-11-02 更新）。
   *
   * ── 为什么需要它 ────────────────────────────────────────────────────────
   *
   * 当前窗口恢复是列表页上的动作 ⇒ 产品选择是**列表页留在眼前**：
   * 恢复出来的标签在同一个窗口的标签栏里等着（用户能直接看到标签栏多了几颗），
   * 并且可以接着恢复下一个会话，不用来回切。
   *
   * 历史（2026-10-23 ～ 2026-10-30）：这个函数原本是为了让「撤销提示」留在
   * 用户眼前 —— 提示挂在管理页的 DOM 上，恢复把管理页顶到后台 ⇒ 提示看不见。
   * 撤销机制已在 v1.29.0 整套下线 ⇒ 「提示要看得见」不再成立；保留这个函数
   * 是因为上面那条产品选择仍然要求管理页留在眼前。
   *
   * ⚠️ 新窗口路径**不再调用**它（2026-11-02）：那条路径的正确结果是
   * 「用户落在新窗口」，把管理页抢回前台反而会让新窗口重新沉到后台。
   *
   * ── fail-closed 的方向：失败只记警告，不把「恢复」判成失败 ────────────
   *
   * 走到这里时**标签已经开好了**（恢复已经成功且不可撤销地发生了）。
   * 若此处切焦点失败而抛错 ⇒ 调用方会回 success:false ⇒ UI 播「恢复失败」
   * ⇒ 而标签明明开好了、记录也已经被消费 ⇒ **界面在撒谎**，且用户会以为
   * 会话还在列表里（实际已没了）⇒ 比不做还糟。
   * ⇒ 因此这里吞掉失败、只记一行 warn。
   *
   * ── 为什么这里只认传进来的那个管理页，不再自己找一次 ─────────────────
   *
   * 「要留在眼前的是哪个管理页」由调用方在**新标签抢走活动位之前**问出来
   * （见 findManagerTabToReturnTo）。这里若再自己找一次，可能找到另一个
   * 管理页 ⇒ 用户被顶到错误的页面上。
   */
  private async bringManagerPageToFront(
    /** 抢焦点**之前**记下的那个管理页（null = 没有管理页可切 ⇒ 什么都不做）。 */
    target?: chrome.tabs.Tab | null,
  ): Promise<void> {
    try {
      const managerTab = target ?? null;
      if (!managerTab || managerTab.id === undefined) {
        // 没有管理页可切（用户是从别处触发的恢复）⇒ 无所谓，不算失败。
        return;
      }
      // ① 先把管理页切成**当前窗口**的活动标签。
      //    只做这一步时它可能仍在**后台窗口**里 —— 用户看不见（见下）。
      await chrome.tabs.update(managerTab.id, { active: true });
      // ② 再把它所在的**窗口**点亮。
      //    新窗口路径下，恢复出来的新窗口抢走了前台焦点 ⇒ 管理页所在窗口
      //    变成后台窗口 ⇒ 只 tabs.update 不够（tabs.update 不会把窗口带到前台）。
      //    少了这一步，「切回前台」在新窗口路径上就是空操作。
      if (managerTab.windowId !== undefined) {
        await chrome.windows.update(managerTab.windowId, { focused: true });
      }
    } catch (error) {
      // 焦点切换失败**不许**把「恢复」判成失败（见文件头末段）。
      logWarn('[TabManager] 恢复后把管理页切回前台失败（标签已开好，不影响恢复结果）:', error);
    }
  }

  /**
   * 找到「用户此刻正在看的那个管理页」。
   *
   * ── 为什么不能随便取一个 ──────────────────────────────────────────────
   *
   * 用户可能在**两个窗口**里各开着一个管理页（用右键菜单「打开标签管理器」
   * 开一个、之前又开过一个）。要留在眼前的是**他点下去的那一个** ⇒ 把另一个
   * 切到前台 = 屏幕上换了个页面，用户看到的地方并不是他操作的地方。
   *
   * 判据：管理页标签**既是活动标签、又在最后聚焦的窗口里** ⇒ 那就是用户
   * 刚刚点按钮的地方（他点的时候那个窗口必然是聚焦的、那个标签必然是活动的）。
   *
   * ⚠️ 必须在**创建/激活新标签之前**问：那之后「最后聚焦的窗口」与活动标签
   * 都变了 ⇒ 那时再问就问不出「用户刚才在哪儿」。
   *
   * ⚠️ 这个函数**绝不许抛错**：它只服务于「把管理页带回眼前」这一层，
   * 而恢复本身（标签已经开好）是不可逆地成功的。让它抛错 ⇒ 调用方回
   * success:false ⇒ UI 播「恢复失败」、说原会话还留着 —— 而标签明明开好了、
   * 记录明明被消费了 ⇒ 界面在撒谎，且比不做还糟。
   * ⇒ 找不到就返回 null（= 没有管理页可切），把「切回前台」整段降级为可选动作。
   */
  private async findManagerTabToReturnTo(): Promise<chrome.tabs.Tab | null> {
    try {
      const existing = await this.getExistingTabManagerTabs();
      if (existing.length === 0) {
        return null;
      }
      const [front] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (front && front.id !== undefined) {
        const match = existing.find(tab => tab.id === front.id);
        if (match) {
          return match;
        }
      }
      // 退而求其次：任意一个管理页（总比没有强）。
      return existing.find(tab => tab.id !== undefined) ?? null;
    } catch (error) {
      logWarn('[TabManager] 恢复后寻找管理页失败（不影响恢复结果）:', error);
      return null;
    }
  }

  /**
   * 打开多个标签页，保留标签管理器页面
   */
  async openTabsInNewWindow(tabs: Array<{ url: string; pinned?: boolean }>): Promise<void> {
    try {
      if (tabs.length === 0) {
        return;
      }

      // ── 2026-11-02：「在新窗口恢复」必须真的把用户带进新窗口 ──────────────
      // 旧实现把新窗口建成**后台窗口**（focused:false），再把管理页切回前台 ——
      // 那个决定的唯一理由是「撤销提示挂在管理页上，用户得看见它」。
      // 撤销机制 2026-10-30（v1.29.0）已整套下线 ⇒ 收益没了，只剩代价：
      // 用户点了「在新窗口打开」，眼前却还是管理页，恢复出来的标签在另一个
      // 窗口的后台 —— 看起来像**没反应**（而这次恢复是不可逆的消费）。
      //
      // ⇒ 新窗口建成就点亮它（focused:true），管理页留在后台。
      //   「结果界面自明」在这里才成立：用户直接看到恢复出来的内容。
      const [firstTab, ...remainingTabs] = tabs;
      const createdWindow = await chrome.windows.create({
        url: firstTab.url,
        focused: true,
      });
      const targetWindowId = createdWindow.id;
      const createdFirstTabId = createdWindow.tabs?.[0]?.id;

      if (!targetWindowId) {
        throw new Error('无法创建会话恢复窗口');
      }

      if (firstTab.pinned && createdFirstTabId) {
        await chrome.tabs.update(createdFirstTabId, { pinned: true });
      }

      await Promise.all(
        remainingTabs.map(tab =>
          chrome.tabs.create({
            windowId: targetWindowId,
            url: tab.url,
            active: false,
            pinned: tab.pinned,
          })
        )
      );

    } catch (error) {
      logError('在新窗口恢复会话失败:', error);
      throw error;
    }
  }

  /**
   * 在当前窗口打开多个标签页（保留已打开的标签，不新建窗口）
   */
  async openTabsInCurrentWindow(tabs: Array<{ url: string; pinned?: boolean }>): Promise<void> {
    try {
      if (tabs.length === 0) {
        return;
      }

      // 固定在当前窗口的最后一个标签页之后打开，避免打断当前浏览上下文
      const [currentTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const index = currentTab ? currentTab.index + 1 : undefined;

      // ⚠️ 在创建新标签之前记住管理页是哪一个。
      //    这一条路径不换窗口，但「要留在眼前的是用户刚操作的那一个管理页」⇒
      //    切回来时要靠 tab id 认人（多窗口多管理页时，取错一个 =
      //    用户被顶到另一个管理页上）。
      const managerTarget = await this.findManagerTabToReturnTo();

      // ── 为什么当前窗口恢复时，列表页留在眼前 ──────────────────────────
      //
      // 2026-10-26 撤销机制下线后，这里不再是「退路承诺」，而是一条
      // **产品选择**：恢复是列表页上的动作 ⇒ 列表页留在眼前，恢复出来的
      // 标签在同一个窗口的标签栏里等着（用户能直接看到标签栏多了几颗），
      // 而他可以接着恢复下一个会话，不用来回切。
      //
      // 附带的好处（不是理由）：Chrome 的**标签激活是异步落地**的 ——
      // 新标签 `active:true` 的激活事件要等它**开始加载**才触发（实测：
      // 热缓存 6–20ms，冷加载 500ms+）⇒ 若让它激活，管理页何时退到后台
      // 是不确定的（真机量到过同一段代码 5 次有 1 次结局相反）。
      // ⇒ 第一个标签也用 `active:false` 打开，结局确定。
      //
      // 没有管理页可切时（恢复是从别处触发的）⇒ 照旧把第一个标签点亮，
      //   那才是用户要的。
      const willFrontManager = managerTarget !== null;

      const [firstTab, ...remainingTabs] = tabs;
      // 第一个标签：仅当**没有**管理页可切回前台时才点亮（见上）
      await chrome.tabs.create({
        url: firstTab.url,
        active: !willFrontManager,
        pinned: !!firstTab.pinned,
        index,
      });

      await Promise.all(
        remainingTabs.map(tab =>
          chrome.tabs.create({ url: tab.url, active: false, pinned: !!tab.pinned })
        )
      );

      // ── 把管理页带回用户眼前（当前窗口恢复的产品选择，见上面那段）─────
      // 管理页本来就在这个窗口里，且因为上面的标签是「后台打开」的，
      // 活动位一直是它。仍然显式切一次：① 万一管理页此前不是活动标签
      // （恢复是从别处触发的情形），② 这条路径将来若改到别的窗口，
      // 行为不会悄悄退化。
      await this.bringManagerPageToFront(managerTarget);
    } catch (error) {
      logError('在当前窗口恢复会话失败:', error);
      throw error;
    }
  }

  /**
   * 通知标签管理器页面刷新数据
   */
  private notifyTabManagerRefresh(): void {
    chrome.runtime.sendMessage({
      type: 'REFRESH_TAB_LIST',
      data: { timestamp: Date.now() }
    }).catch(() => {});
  }

  /**
   * 显示通知。
   *
   * ── 2026-10-17 接上「显示通知提醒」开关（此前是空接线）───────────────
   * 体检发现：全仓 7 处引用 `showNotifications` **零处读取**，15 个通知点
   * 无一检查设置 ⇒ 选项页把开关关掉，用户照样弹通知。这是一个**关于用户
   * 隐私的假陈述**，且是 2026-10-12 体检的 P1、连续三轮评审都没拦住。
   *
   * ── 为什么按 kind 分流，而不是一刀切读设置 ───────────────────────────
   * 这里有个必须守住的不变式：**失败通知不能被开关关掉**。2026-10-07 那一轮
   * 修的正是「静默失败清单」：原先 Alt+S 按了没反应、内部页面不保存、
   * URL 被清洗掉，全都直接 return，用户无从分辨「按了没反应」和「坏了」。
   * 若在这里统一按设置拦掉，等于把刚修好的静默失败重新装回去 ——
   * 「关掉通知」不该变成「操作失败但用户不知道」。
   *
   * 因此语义分三类：
   *   · kind: 'success' —— 例行确认（「已保存 N 个标签页」）。默认关，符合
   *     DEFAULT_SETTINGS.showNotifications = false，也符合多数人不要弹窗的偏好。
   *   · kind: 'info'    —— 用户**主动操作后**的即时反馈，但**不是失败**的那种。
   *     同样受设置控制。
   *   · kind: 'error'   —— 失败与异常。**永远发**，不受设置影响。
   *
   * ⚠️ 这一行原先把「快捷键失败、页面无法保存」举成 'info' 的例子，与本节开头
   * 「失败通知不能被开关关掉」直接冲突，于是「一个标签都没存下」（2026-10-18
   * round 24）与「没有其他标签页需要保存」两条真失败被默认关闭的开关静默吞掉，
   * 而设置页写着「失败提示不受此开关影响，始终会通知」。
   * 判据只有一条：**用户要求的动作没发生 ⇒ 'error'**。
   *
   * ⚠️ 未标注 kind 的调用点默认按 'success' 处理（即受设置控制）。
   * 这是刻意选的方向：新加的通知默认不该打扰用户；要「无论设置都发」必须
   * 显式写 kind: 'error'，让这个选择可见、可评审。
   */
  async showNotification(options: {
    type: 'basic';
    iconUrl: string;
    title: string;
    message: string;
    /**
     * 通知性质。决定是否受「显示通知提醒」开关约束：
     * 'success' / 'info' 受控；'error' 永远发（失败不能静默）。
     */
    kind?: 'success' | 'info' | 'error';
  }): Promise<void> {
    if (options.kind !== 'error') {
      try {
        const settings = await storage.getSettings();
        if (settings.showNotifications !== true) return;
      } catch (error) {
        // 读不到设置时**按开启处理**（发通知）：读失败不是用户的意图，
        // 而通知发不出去的后果远小于「本该告诉用户的失败没告诉」。
        // 与 storage.getSettings 自身的 fail-closed 方向相反且刻意：
        // 那条保护的是「别用默认值覆盖真实云端设置」，这里保护的是「别漏报失败」。
        logWarn('[TabManager] 读取通知设置失败，按开启处理:', error);
      }
    }
    try {
      await chrome.notifications.create({
        type: options.type,
        iconUrl: options.iconUrl,
        title: options.title,
        message: options.message
      });
    } catch (error) {
      logError('显示通知失败:', error);
    }
  }

  /**
   * 保存成功的**徽标回执** —— 一句**不依赖任何开关**的在场凭据。
   *
   * ── 为什么这条通道与 {@link showNotification} 并存 ──────────────────────
   *
   * 两者服务的不是同一件事：
   *   · `showNotification` = **例行确认**。受「显示通知提醒」开关约束
   *     （默认关）—— 这是已拍板的用户偏好，不该被推翻。
   *   · 徽标回执 = **破坏性动作的完成凭据**。「保存」会**关掉用户窗口里的标签**
   *     （产品定位：保存 = 剪切），所以用户必须能确认「刚才那 20 个标签去哪了」。
   *     这类凭据**不该**被一个「我要不要被通知打扰」的开关关掉。
   *
   * ⇒ 两者**不互相替代**，也不共用开关。守卫钉的正是这条性质：
   *   「保存成功 ⇒ 存在一个对用户可见的状态变化，且它**不依赖** showNotifications」。
   *
   * ── 为什么用 chrome.action.setBadgeText（零新权限）──────────────────────
   *
   * 官方文档：action API 只要求 manifest 里有 `"action"` 键（本仓已有），
   * `permissions` 里**不需要**加 `action` ⇒ 商店页不用交代新权限。
   * 全仓 grep 过：`setBadgeText` 此前零调用方 ⇒ 不与任何既有徽标打架。
   *
   * ── 为什么走 chrome.alarms 清空，而不是 setTimeout ─────────────────────
   *
   * MV3 的 SW 随时被回收 ⇒ setTimeout 必然丢失 ⇒ 徽标会**永远留在图标上**，
   * 变成一个过期的假数字（比没有回执更糟）。alarms 是持久的 ⇒ 一定清得掉。
   *
   * ⚠️ 回执失败**绝不抛错**：一次已经成功的保存不能因为「画不出徽标」
   * 而变成一次报错（那会让用户以为保存失败，而数据其实已经存好了）。
   */
  async showSaveReceipt(savedCount: number, sessionName = ''): Promise<void> {
    try {
      const state = issueSaveReceipt(savedCount, Date.now(), sessionName);
      await paintSaveReceipt(
        {
          setBadgeText: (details) => chrome.action.setBadgeText(details),
          setBadgeBackgroundColor: (details) => chrome.action.setBadgeBackgroundColor(details),
          setTitle: (details) => chrome.action.setTitle(details),
        },
        {
          create: (name, info) => chrome.alarms.create(name, info),
          clear: (name) => chrome.alarms.clear(name),
        },
        state
      );
    } catch (error) {
      // 回执是锦上添花：它失败 ≠ 保存失败。记一行 warn 就走。
      logWarn('[TabManager] 保存徽标回执失败（不影响保存结果）:', error);
    }
  }
}

// 导出单例实例
export const tabManager = TabManager.getInstance();
