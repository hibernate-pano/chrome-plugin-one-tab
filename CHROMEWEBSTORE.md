# Chrome Web Store Listing — TapStack

> Last Updated: 2027-01-02
>
> **此刻商店公开页上 线上已发布 = `1.35.0`**（2027-01-02 复核公开页：`Version 1.35.0` /
> `Updated January 1, 2027`；1.35.0 于 2027-01-01 提交审核，审核放行后公开页
> 已变成 1.35.0）。本版新增「从 OneTab 迁移」入口（引导页 / 空态 / 设置页）+
> 商店文案改版（主打兼容 OneTab 导入）。提审回包：upload 回包
> `uploadState: SUCCESS` → 草稿 `crxVersion: 1.35.0` → publish 回包
> `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得 400「You may not
> edit or publish an item that is in review」；服务端 v2 `fetchStatus` 2027-01-01：
> `submitted` = `PENDING_REVIEW` / `1.35.0`，`published` 仍为 `PUBLISHED` / `100%` / `1.34.0`
> —— 审核放行后线上已为 1.35.0。listing 编辑锁随审核结束解除，但详细描述与五张新截图
> 没有 API 通道，仍需在商店后台人工粘贴 / 上传（文案见粘贴件）。
> 公开页版本号是唯一有效的上架证据 —— 发布状态**只能靠抓公开页**确认，不要只信本表。
>
> **CWS 审核时长不保证**：1.33.0 那次 2026-11-30 17:14–17:15 提审、20:54:53 生效
> （约 3 小时 40 分），1.33.1 这次**用时无可靠记录**（商店 API 不返回提审时刻）；
> 都不能当排期依据 —— 提交对话框原话是「此过程可能需要几个星期才能完成」。
>
> **2026-11-23：`1.32.1` 修复了 1.32.0 的登录故障** —— 1.32.0 那次更新**漏掉了连接云端的配置**，
> 于是任何要用账号的动作（登录、开启跨设备同步）都会直接报「登录失败：配置缺失」，
> 这跟你的账号、密码、网络都无关。本版把这份配置补了回去，**其他什么都没变**：
> 会话、合并、删除、同步节奏与 1.32.0 完全一样，你本地已经存下的会话也不受影响，
> 不需要重新导入任何东西。已经在用 1.32.0 的朋友，等浏览器自动更新到 1.32.1 就能正常登录。
> （1.32.1 已于 2026-11-23 放行上线；它后来又被 1.33.0 接替，见上一条。）
>
> **2026-11-21：`1.32.0` 已提交审核（自动同步更省流量）** —— 云端长期没有新变化时，
> 后台检查的节奏会**自动放慢**：你选 5 / 10 分钟的，连续几轮都「云端没变化」后
> 会退到 30 分钟一查；你选 30 / 60 分钟的**始终**按你选的那一档（你选的那一档永远是下限，
> 不会被调快）。同时：**打开标签管理器不再每次都把整个云端库拉一遍**（两次自动同步至少隔 5 分钟）；
> 「云端连不上、需要退回整库重拉」的次数也加了冷却（1 小时内最多 1 次）；
> 云端那批「30 天后物理清除」的过期行改为每天清理一次（此前每轮同步都可能清）。
> 这些**不影响**你的会话内容、合并结果、删除行为，也**不影响手动同步**——
> 你点「同步」随时立刻执行。变的只是「后台自动去问云端的频率」，云端服务因此轻很多。
> 另：本版新增一项主机权限 `https://tapstack-two.vercel.app/*`——仅用于读取一份
> **不含任何个人信息**的同步节奏配置文件（同一站点也是本隐私政策的网址），
> 读不到时扩展沿用内置默认节奏，不会因此停止同步。
>
> **2026-11-14：`1.31.1` 已提交审核 → 2026-11-17 确认已上架** —— 当时线上已发布 = **`1.31.1`**
> （2026-11-17 公开页实证 `Version 1.31.1` / `Updated November 14, 2026` —— 审核放行不由我们触发，
> 公开页版本号变了才算上架）。过程（全部有回包自证）：
> `pnpm package`（chrome-extension.zip 354,051 字节，包内 manifest `version=1.31.1`，
> 无 `.map`/`.ts`/`.DS_Store`）→ upload 回包 `uploadState: SUCCESS` →
> status 回读草稿 `crxVersion: 1.31.1` → publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` →
> 再发一次 publish 得到 **400「You may not edit or publish an item that is in review」**
> 自证已进审核队列。审核放行前公开页不会变。本版两块：
> ① 两台设备同时改同一会话、一侧改动被整组覆盖后，同步完成会弹出冲突提示（会话名 + 丢失的标签数）；
> ② 诊断导出里能看到一轮同步的时间分布（登录 / 联网 / 本地读 / 合并），为下一步提速定位。
> 首屏体积预算同时从 190KB 调到 200KB（理由与回收承诺见 `scripts/report-bundle-size.mjs`）。
>
> **2026-11-12：`1.31.0` 已上架（首用体验 + 主题打磨）** —— 当时线上已发布 = `1.31.0`
> （已被 `1.31.1` 接替；2026-11-12 21:15 公开页实证 `Version 1.31.0` / `Updated November 12, 2026`；
> 提审当时公开页还是 `1.30.1`，审核放行后才变过来）。
> 本版三块：① 提示条不再盖住顶栏的主操作、保存前先判断这一窗能不能存、会话卡加了站点摘要；
> ② Tailwind 的圆角改由主题令牌接管（apple 的圆角刻度此前根本没定义，全部落回 legacy），
> 新增按下态、菜单悬停色改为每套主题自己声明；③ 引导页的 emoji 换成一套自绘线性图标，文案收窄到真实行为。
>
> **写在 2026-11-12（本次发版前）**：商店公开页当时实证 `Version 1.30.1` / `Updated November 4, 2026`
> ⇒ 线上已发布 1.30.1（**注意：这是本版上传/提审之前的快照**；提审后本行不随审核进度改动 ——
> 「提交 ≠ 上架」，公开页版本号变了才算上架，见 `docs/RELEASE-NOTES.md` 的措辞表）。
>
> **2026-11-04：`1.30.1` 已提交审核（toast 精简 + 界面细节）**：Toast 默认时长 3s → 2s；
> 同一条操作不再叠两条（清理重复的「正在清理…」600ms 后才出现、结束即收）；
> 普通 info 同时最多一条；卡片宽度收紧到 20rem（长文案实测 403 → 320px）。
> 另修：清理旧会话子菜单竖排、确认框按钮在窄屏被挤出视口、首次引导 CTA 不可见、
> 320px 顶栏横向溢出、搜索结果「匹配会话 N」把标签数读成会话数。
> 过程（全部有回包自证）：`pnpm package` → upload 回包 `uploadState: SUCCESS` →
> publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得到
> **400「You may not edit or publish an item that is in review」** ⇒ 已进审核队列。
> 公开页当时仍是 `Version 1.30.0`（审核通过前不会变）。
>
> **2026-11-04：`1.30.0` 已提交审核**：新增「清理旧会话」六档
> （一个月 / 三个月 / 六个月 / 一年 / 保留锁定 / 含锁定），菜单里现场显示每档会删几个会话，
> 确认框列出会话名与标签页数，锁定的会话默认保留；删除仍不可撤销。
> 同时修掉一个**真机阻塞缺陷**：时间档与「保留锁定」点击后菜单关闭、确认框不出现
> （根因是同一个 click 里先卸载了子菜单按钮；已由 `scripts/e2e-cleanup-menu.mjs`
> 的 23 条真机判据钉住）。搜索结果改为**结果卡级懒渲染**（远端卡只留等高占位），
> 并删除从未接线的「分片渲染」死代码。
> 过程（全部有回包自证）：`pnpm package` → upload 回包 `uploadState: SUCCESS` →
> publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得到
> **400「You may not edit or publish an item that is in review」** ⇒ 已进审核队列。
> 提审当时公开页仍是 `Version 1.29.2`（审核通过前不会变）。
> **2026-11-04 稍后公开页实证 `Version 1.30.0`** ⇒ 当时的线上版本 = `1.30.0`（已被 `1.30.1` 接替）。
> ⚠️ 本版文案与截图的上传状态见版本历史表；商店后台的图文仍需人工核对。
>
> **2026-11-02 提审 `1.29.2`，2026-11-02 稍后实证已上架**：顶栏顺序改为
> **骰子 → 清理重复 → 布局切换 → 主题**；
> 修三处：①「在新窗口恢复」现在真的把用户带进新窗口（旧逻辑把新窗口建在**后台**，
> 撤销提示下线后只剩「看起来没反应」）；② 骰子只在列表**渲染出来的前 200 条**里抽
> （修复前能抽到屏幕外的记录并把它消费掉）；③ WebDAV 读回核对**刚写的那一份**
> （同一会话新旧两份副本并存时，不再误报「索引不一致 / 墓碑没有落盘」）。
> 过程（全部有回包自证）：
> ① `pnpm build` → `node package-extension.js` 打 1.29.2 包
>    （sha256 `c77aba196b8f63fede58f7f7053881eda61841d4781f3e9c424c65cd5cca2cc5`，39 条目 / 347,418 字节，根目录即 manifest，包内 version = 1.29.2）
> ② `upload` 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.2`
> ③ `publish 1.29.2` 回包 `{"status":["OK"],"statusDetail":["OK."]}`
> ④ 再发一次 publish 得到 **400「You may not edit or publish an item that is in review」**
>    ⇒ 自证确实进了审核队列（2026-11-02 实测）
> ⑤ 提交当时公开页仍是 `Version 1.29.1` ⇒ 当时**已提交审核，未上架**（提交 ≠ 上架）
> ⑥ **2026-11-02 稍后公开页实证 `Version 1.29.2` / `Updated November 1, 2026`**
>    ⇒ **已过审上架**（两路独立读数一致：`cws-release.mjs live` 与
>    `store-listing-audit.mjs` 抓到的公开页）⇒ **线上已发布 = `1.29.2`**
>
> ⚠️ **商店文案与截图仍是 1.28.7 那一套**：线上描述仍在承诺**已下线**的「撤销」，
> 且没有「随机打开」。2026-11-02 实测 `store-listing-audit.mjs`：**4 处违规**
> （`claims-consume-undo-after-removal` ×2、`missing-consume-irreversible` ×2
> —— 中英各命中一次 ⇒ 判据报 4 条、代码只有 2 个）。
> **审核已放行 ⇒ 现在可以换**（listing 编辑锁已解除）。只能人工粘贴（商店没有
> 文案 API 通道），纯文本见 `store-listing-audit.mjs` 输出的「该粘到后台的内容」。
> ⚠️ **`0 处问题` 不等于「新功能被写进了文案」**：判据的能力表只有 `webdav` /
> `consumeUndo` / `consumeUndoRemoved`，**不认识骰子** ⇒ 粘贴前人工确认「随机打开」还在。
> 贴完删掉 `tests/fixtures/store-listing-live-baseline.json`
> （守卫自动升级成「线上必须零违规」）。
>
> **2026-10-30 提审、2026-11-02 实证已上架**：`1.29.1`（顶栏新增**骰子**：从当前列表里随机打开一个标签，
> 走与「点开一行」完全相同的路径）。过程（全部有回包自证）：
> ① `pnpm build` → `node package-extension.js` 打 1.29.1 包
>    （sha256 `46f83ffc…`，39 条目 / 347,364 字节，根目录即 manifest，包内 version = 1.29.1）
> ② `upload` 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.1`
> ③ `publish 1.29.1` 回包 `{"status":["OK"],"statusDetail":["OK."]}`
> ④ 再发一次 publish 得到 **400「You may not edit or publish an item that is in review」**
>    ⇒ 自证确实进了审核队列
> ⑤ 提交后（2026-10-30）公开页仍是 `Version 1.29.0` ⇒ 当时**已提交审核，未上架**（提交 ≠ 上架）
> ⑥ **2026-11-02 公开页实证 `Version 1.29.1` / `Updated October 29, 2026`**
>    ⇒ **已过审上架**（两路独立读数一致：`cws-release.mjs live` 与 `curl` + 抽取）
>    ⇒ **线上已发布 = `1.29.1`**
>
> ⚠️ **商店文案与截图仍是 1.28.7 那一套**（线上描述仍在承诺**已下线**的「撤销」，
> 且没有「随机打开」）。2026-11-02 复核：线上已上架 1.29.1 ⇒ **审核期已结束、
> listing 编辑锁已解除 ⇒ 现在可以换**。把仓库这份文案（含「随机打开」一条，中英双语）
> 和 2026-10-30 重拍的截图粘进后台，再跑 `node scripts/store-listing-audit.mjs` 确认
> 0 处问题，然后**删掉 `tests/fixtures/store-listing-live-baseline.json`**。
> ⚠️ **`0 处问题` 不等于「新功能被写进了文案」**：判据的能力表只有 `webdav` /
> `consumeUndo` / `consumeUndoRemoved`，**不认识骰子** ⇒ 粘贴前人工确认「随机打开」还在。
> ✅ **云端 402 已解除（2026-11-02 发版前探活）**：`/rest/v1/tab_groups` 与
> `/auth/v1/health` 均返回 **HTTP 200**（此前出网配额封禁已不再出现；匿名读为空属 RLS 预期）。
> 仍建议真机走一遍登录 / 同步再对外宣称「云端可用」。
>
> **2026-10-26 已过审并上架**：`1.29.0`（撤销提示整套下线 + 提示回到右上角 +
> **点扩展图标一定打开标签管理器**）**已提交审核并已上架**。过程（全部有回包自证）：
> ① `zip-extension.mjs` 打 1.29.0 包（sha256 `532cd21b…`，39 条 / 344,895 字节，
>    根目录即 manifest）
> ② `upload` 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.0`
> ③ `publish 1.29.0` 回包 `{"status":["OK"]}`
> ④ 再发一次 publish 得到 **400「You may not edit or publish an item that is in review」**
>    ⇒ 自证确实进了审核队列
> ⑤ 提交当时公开页仍是 `Version 1.28.7` ⇒ **尚未上架**（提交 ≠ 上架）
> ⑥ **2026-10-26 稍后：公开页实证 `Version 1.29.0` / `Updated October 26, 2026`**
>    ⇒ **已过审上架**（两路独立读数一致：`cws-release.mjs live` 与 `curl` + grep
>    `>Version</div><div[^>]*>([^<]*)</div>`）⇒ 线上已发布 = **`1.29.0`**
>
> ⚠️ **这一版的商店文案与截图还没换**（仍是 1.28.7 那一套）—— 2026-10-26 抓公开页
> 实证：线上描述仍是 **9,318 字**、仍在承诺**已经下线**的「撤销」
> ⇒ **线上此刻在说假话**。审核已放行 ⇒ **现在可以换**：
> CWS **没有**改文案的 API 通道（v1.1 的 `Item` 只有
> `kind/id/publicKey/uploadState/crxVersion`；v2 的 `publishers.items` 只有
> `fetchStatus/cancelSubmission/publish/setPublishedDeployPercentage`，
> **没有 description / screenshot 字段**）⇒ 只能人工粘。
> ⇒ 纯文本备好：`/tmp/tapstack-store-listing-1.29.0.txt`（简短说明 **78 字** /
> 详细说明 **9,455 字**，**已去掉 markdown 标记** ⇒ 商店描述框是纯文本，
> 星号会原样显示）；截图 1/2 用 `store-assets/screenshot-1-main.png` /
> `screenshot-2-search.png`（2026-10-26 重拍，第 2 张页脚印着**当时**的版本号）。
> ⇒ 贴完顺手跑 `node scripts/store-listing-audit.mjs`（期望「0 处问题」），
> 并**把 `tests/fixtures/store-listing-live-baseline.json` 删掉**（那笔账还上了）
> —— 删掉后守卫自动升级成「线上必须零违规」。
> 详见 `docs/RELEASE-NOTES.md` 的 v1.29.0 一节。
>
> **2026-10-26（历史）1.28.7 上架时**：公开页 `Version 1.28.7` —— 那时台账写的
> 还是 1.28.5，是**守卫抓到的**：R-8⑤ 当场变红 ⇒ 台账才被改过来
> ⇒ **发布状态只能靠抓公开页确认，提交 ≠ 上架**。
> 那时线上文案 = 仓库那份（`judgeListing(1.28.7, 线上描述)` → 0 处违规，9,318 字）
> ⇒ 欠账账本 `tests/fixtures/store-listing-live-baseline.json` **已按它自己的说明删掉**
> ⇒ 守卫升级成「线上必须零违规」。⚠️ **1.29.0 上架后它又被重新记上了**
> （见上：线上文案没跟上版本）。
> ⚠️ **云端仍是 402**（Supabase 出网配额封禁；2026-10-25 复测仍回
> `exceed_egress_quota`，全部端点不可用）⇒ 新用户装上第一件事就是登录
> ⇒ **登录直接失败**。解封是**项目所有者**在 dashboard 做的动作，
> 仓库里没有管理端凭据 ⇒ **这一步只能人做**。
>
> **2026-10-25 已提审（含文案与素材换新）**：`1.28.7`（导入的旧会话不再冒充
> 「刚保存的」+ 新会话默认名改成保存时刻）**已提交审核**。
> 过程（全部有回包自证）：
> ① 商店后台**人工**换掉文案与素材（文案**没有 API 通道**，只能粘）——
>    详细描述换成仓库当前版（9318 字，中英双语）、截图 1/2 换 2026-10-25 重拍版、
>    补上小型宣传图块；每次改完 `保存草稿` → `重新加载` → 字符数/图片位仍在
>    ⇒ 确认已落盘到商店后台（不是只改了页面上的输入框）。
> ② `zip-extension.mjs` 打 1.28.7 包（sha256 `d386592a…`，49 条目，根目录即 manifest）
> ③ `upload` 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.28.7`
> ④ `publish 1.28.7` 回包 `{"status":["OK"],"statusDetail":["OK."]}`
> ⑤ 再发一次 publish 得到 **400「You may not edit or publish an item that is in review」**
>    ⇒ 自证确实进了审核队列
> ⑥ 提交当时公开页仍是 `Version 1.28.5` ⇒ **尚未上架**（提交 ≠ 上架）；
>    **2026-10-26 公开页实证已变成 `Version 1.28.7`** ⇒ 已过审上架
>
> ⚠️ **本次换文案时发现并修掉的一处真问题：商店描述框是纯文本，不渲染 markdown。**
> 仓库里的详细描述带着 136 对 `**` 强调标记（`CHROMEWEBSTORE.md` 顶部注释写着
> 「CWS 会剥离 markdown」——**这句话是错的**，没有任何依据）。直接粘进后台，
> 商店页会把星号**原样显示**。已改成去掉 `**` 的纯文本版（9318 字）。
> 证据：抽查 uBlock Origin / AdBlock / GoFullPage 三个线上条目，描述块里
> `<strong>`/`<b>` 计数均为 0，字面 `**` 也都是 0 ⇒ 商店确实不吃 markdown。
> ⇒ **以后粘文案前必须先去掉 markdown 标记**（`store-listing-judge.mjs` 的判据
> 不查这一点，它只查「说的是不是真话」）。
> ✅ **2026-12-01 起这一步已自动化**：`node scripts/store-listing-audit.mjs --print-text`
> 直接输出剥好的纯文本（只剥成对记号，孤立 `*` 如 `*.github.com` 原样保留），
> 体检路径还有残留闸（有残留 ⇒ exit 3 并报位置）⇒ **不再需要手工去掉**。
>
> ⚠️ **云端仍是 402**（2026-10-25 复测生产库 `reccclnaxadbuccsrwmg.supabase.co`
> 的 `/auth/v1/health` 与 `/rest/v1/tab_groups` 均回 402
> `exceed_egress_quota`）⇒ 新用户装上第一件事就是登录 ⇒ **登录直接失败**。
> 解封是**项目所有者**在 dashboard 做的动作，仓库里没有管理端凭据 ⇒ **只能人做**。
> ⚠️ 另：1.28.7 的 Supabase 迁移 `20261025000000_add_imported_at_to_tab_groups.sql`
> **尚未执行**（要先解 402 才能连库）⇒ 云端那条路上「导入时间未知」标记传不过去
> （同步不阻塞，只是换设备后那条会话会显示成普通会话）。
>
> **2026-10-25 已提审**：`1.28.5`（恢复提示说清「开在哪个窗口」）**已提交审核**
> —— 过程：upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.28.5` →
> publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证
> ⇒ **当天晚已过审上架**（见上）。
> 详见 `docs/RELEASE-NOTES.md` 的 v1.28.5 一节。
>
> **2026-10-25 线上状态核对（v1.1 API + 公开页交叉实证）**：`1.28.4` **已过审并上架**
> —— 公开页 `Version 1.28.4`（2026-10-25 抓公开页实证，三路独立读数一致：守卫
> `tests/guards/storeListingLiveMatchesRepo.test.ts` 的 R-8⑤、`cws-release.mjs live`、
> 以及直接 `curl` 公开页；抓法：grep `>Version</div><div[^>]*>([^<]*)</div>`）。
> 线上已发布 = **`1.28.4`**。
> 过程：2026-10-25 upload（`uploadState: SUCCESS`）→ publish
> （商店回 `{"status":["OK"],"statusDetail":["OK."]}`）→ 当天再发一次 publish 得到
> **400 “You may not edit or publish an item that is in review”**（自证确实进了审核队列）
> → 2026-10-25 晚公开页已变 1.28.4。
> ⚠️ **云端仍是 402**（Supabase 出网配额封禁，2026-10-22 起未解）⇒ 新用户装上
> 第一件事就是登录 ⇒ **登录直接失败**。解封是**项目所有者**在 dashboard 做的动作，
> 仓库里没有管理端凭据 ⇒ **这一步只能人做**。
>
> **2026-10-24 状态**：`1.26.1` **已过审并上架** —— 公开页 `Version 1.26.1`
> （2026-10-24 由守卫 `tests/guards/storeListingLiveMatchesRepo.test.ts` 的 R-8⑤
> 抓公开页实证；它先于本文档发现了这处漂移：台账还写着 1.26.0）。
> 线上已发布 = **`1.26.1`**。
> ⚠️ 由此推出两件事：
>   ① 1.26.1 已出审核队列 ⇒ 2026-10-23 那条「item in review 期间商店不接受上传 /
>      publish」的阻塞**已消失**（1.27.0 当时被挡下的原因）。
>   ② **1.27.0 从未上架**（公开页从 1.26.0 直接跳到 1.26.1），它被 **1.28.x 取代** ——
>      1.28.x = 1.27.0 的后端/安全修复 + 界面回退到 v1.25.1 + 双栏布局修好
>      + 悬停提示条修好 + 标签行收紧，见 `docs/RELEASE-NOTES.md`。
>      1.28.0 / 1.28.1 / 1.28.2 也**从未上传**（都被 1.28.3 取代）。
>      **1.28.3 于 2026-10-24 提交审核、2026-10-25 公开页可见 ⇒ 已上架**（见文件头）。
>
> **2026-10-23 `1.27.0` 上传被商店挡下（等 1.26.1 审核放行）**：
> `upload` 回包 HTTP 200 + `uploadState: FAILURE` + `ITEM_NOT_UPDATABLE`
> （"The item cannot be updated now because it is in pending review, ready to publish,
> or deleted status"）；`publish` 回包 HTTP 400
> （"Publish condition not met: You may not edit or publish an item that is in review"）。
> ⇒ **1.26.1 还在审核队列里**（公开页仍是 1.26.0），商店在 item in review 期间
> **既不接受新版本、也不接受 publish** ⇒ 这不是代码问题，**只能等审核放行**。
> ⇒ ⚠️ **更正（2026-10-24）**：此前这里写的「已挂守候进程」是错的 ——
> 那个进程**早就死了**（脚本只活在 `/tmp`，日志停在第 3 轮尝试）。
> 守候脚本现已进仓库（`scripts/cws-wait-publish.sh`，默认每 **10** 分钟试一次），
> **但同样没有在跑** ⇒ 放行后需手动跑一次（命令见 `docs/RELEASE-NOTES.md`）。
> 2026-10-24 实测：商店回包 `uploadState: NOT_FOUND` ＋ `crxVersion: 1.26.1`
> ⇒ 1.26.1 的草稿已被 publish 消费，公开页仍是 1.26.0 ⇒ **1.27.0 现在依然传不上去**。
>
> **2026-10-23 当前状态（待提审）**：**`1.27.0` 待提审** —— 本版带的是
> **一次根因级修复**：生产 Supabase 项目被**出网流量配额**项目级封禁
> （HTTP 402，所有端点不可用），根因是「每次同步都把整个云端库重新下载一遍」，
> 而触发它的短路**永远不会自己恢复** ⇒ 修前 300 组会话 × 单台设备 =
> 配额用量的 **108%**。本版把下载改成「只拉真正变了的会话」，并把每条会话
> 的载荷压缩后再加密（整表下载 **-81%**）。
> ⚠️ **本版有一处用户可见的兼容影响**：新版本写上去的会话，**1.27.0 之前的
> 旧版本读不出来**（界面上会明确告知，数据不丢，升级后自然恢复）
> ⇒ **请把所有设备升级到 1.27.0**。详见下方「Known Issues」。
> ⚠️ **上架前必须先解封云端**：解封是**项目所有者**才能在 dashboard 做的动作，
> 仓库里没有管理端凭据；不解封的话新用户装上第一件事就是登录 ⇒ **登录直接失败**。
>
> **2026-10-23 当前状态（已提审）**：**`1.26.1` 已提交审核**（回包
> `status: ["OK"]`，`crxVersion` 由 1.26.0 变为 1.26.1 ⇒ 草稿确实换成了新包）。
> ⚠️ **公开页此刻仍是 `Version 1.26.0 / Updated October 22, 2026`** ⇒
> **还在审核队列里，线上未变** —— 「提交 ≠ 上架」，上架只能靠公开页版本号变化来确认。
> 本版带上第 49～52 轮的修复：弹窗第一屏的焦点环、
> 「核不到」不再被读成「未登录」、**一次云端故障不再等于一次全员登出**、
> 下载前的账号核验有了上限（45 秒 ⇒ 5 秒）。
> ⚠️ **上架前必须先解封云端**：生产 Supabase 项目仍被 egress 配额封禁
> （HTTP 402，2026-10-22 起未解）⇒ 新用户装上第一件事就是登录 ⇒
> **登录直接失败**。解封是**项目所有者**才能在 dashboard 做的动作，
> 仓库里没有管理端凭据。探测命令见 `docs/RELEASE-NOTES.md` 的 v1.26.1 一节。
> ⚠️ 公开页显示的版本才算数（上面那句 `1.26.0` 是 2026-10-23 抓页面的实证）。
>
> ⚠️ **商店文案没有跟着版本走**：公开页上的描述仍是那一段手写进后台的旧文案
> （它从未在本仓存在过，描述的甚至是另一个产品）。版本号变了、文案没变
> ⇒ 判据 `missing-consume-undo`（1.26.0 ~ 1.28.x 必须说明「恢复 / 点开之后有撤销」）
> 在线上**不成立**，已如实记进 `tests/fixtures/store-listing-live-baseline.json`。
> ⚠️ **1.29.0 起判据的方向反过来**（撤销机制已下线）：① **不许**再宣传「可撤销」
> （`claims-consume-undo-after-removal`）；② **必须**说明「这一步不可恢复」
> （`missing-consume-irreversible`）。⇒ 提审 1.29.0 时**必须**用仓库这份新文案，
> 旧文案（带「撤销」）会被判成说假话。
> 修法只有一条：把 `node scripts/store-listing-audit.mjs --print-text` 的输出
> 粘进后台的 Short / Detailed Description（商店文案**没有 API 通道**）。
> **2026-10-23 实测：线上那份文案共 20 处问题** —— 3 处「说了假话」
> （宣传了不存在的「分组管理 / 自动折叠空分组」「数据仅在 Supabase」
> 「本地与云端双重保障」）+ 若干处「漏说了」（保存即关闭 / 自带存储 /
> 恢复即消费 / 没有数量上限 / file:// 的真相…）。
> `node scripts/store-listing-audit.mjs` 会逐条列出来，每条都带代码行号依据。
>
> ⚠️ 此前写的「线上仍是 1.24.1、1.25.1 在审核队列中」是 **2026-10-21** 的事实，
> 已在 2026-10-22/23 过期（1.25.1 已过审）。**这类「发布状态」只能靠抓公开页确认**，
> 不能靠提交记录推断 —— 提交 ≠ 上架。
>
> **2026-10-21 线上状态核对（v1.1 API + 公开页交叉实证）**：线上已发布 = **`1.24.1`**。
> ⚠️ 此前那条「线上已发布 = 1.22.12」的记录是 **2026-10-11** 的事实，**已过期**（当时正确）。
> 本次同时查明：**1.25.0 与 1.25.1 此前从未提审**（提交前草稿 `crxVersion` 就是 1.24.1）——
> 也就是说 v1.25.0 的那轮「四维度深度体检」修复**一直没上过线**。
>
> **2026-10-21 本次提审**：`1.25.1` 已 `upload`（`crxVersion` 由 1.24.1 → 1.25.1）并 `publish`
> （HTTP 200 / `status: ["OK"]`）。公开商店页此刻仍显示 `1.24.1` ⇒ 符合「已入审核队列、线上未变」。
> ⚠️ 上面这行是 **2026-10-21 提交当天**的快照。2026-10-23 复查：公开页已显示
> `Version 1.25.1 / Updated October 20, 2026` ⇒ **已过审上架**（详见文件头）。
>
> 教训（本文件第 N 次）：本表是**人工台账**，会漂移；判断线上真实版本必须查 API + 公开页，
> 不要相信本表。**v1.1 API 查不到审核状态**（只暴露 `crxVersion` / `uploadState` 等 5 个字段，
> `PUBLISHED` 投影 400、`v2` 端点 404）⇒ 审核状态只能看商店后台（需人登录）。
> 本文件是 Chrome Web Store 上架信息的单一事实来源（chrome-extensions skill 约定）。
> 标注 ⚠️ 的字段需要发布者确认后才能提交。
>
> **2026-10-23 线上文案核对（新增守卫 R-8）**：线上商店页的 **Detailed Description
> 描述的是另一个产品** —— 它宣传「**分组管理：拖拽整理标签页，自动折叠空分组**」、
> 「**数据仅在你授权的云端存储（Supabase），本地与云端双重保障**」；这三样本产品
> **从来没有**：会话不是文件夹（组级拖拽排序早已下线）、空会话是物理删除不是折叠、
> 自带存储（WebDAV）从 1.24.0 起就是第二条通路、云端**不是备份**而是同一份数据的镜像。
> 而且这份线上文案**从未在本仓存在过**（`git log --all -S` 零命中）⇒ 它不是
> 「仓库改了没同步」，而是**手写进商店后台的、描述另一个产品的文案**。
> ⇒ **商店文案没有 API 通道**（CWS v1.1 的 `Item` 只暴露 5 个字段、不含文案；v2 只有
> `media.upload`）⇒ 只能人工在后台粘贴。
> **体检命令**：`node scripts/store-listing-audit.mjs`（抓公开页 → 按它**自己声称的版本**
> 逐条核对 → 打印该粘的内容；`--print-text` 只打印待粘文案）。
> **守卫**：`tests/guards/storeListingLiveMatchesRepo.test.ts`（判据 + 真实线上快照的
> 检测力 + 在线棘轮 + 台账版本核对）。已知欠账原先记在
> `tests/fixtures/store-listing-live-baseline.json`；**该账本已于 2026-12-01 清空删除**
> （线上文案 0 违规后按它自己的说明删掉），守卫自此是「线上必须零违规」。
> ⚠️ **该守卫的在线半（4 处）断网时会直接 `t.skip`，不会红**
> （`tests/guards/storeListingLiveMatchesRepo.test.ts:428/441/483/530`）——
> 也就是「线上必须零违规」**只在有网环境里真的执行**。CI 无网或本机没网时它是安静跳过的，
> **别以为 CI 会兜住这一条**；改过商店文案后，要在有网时手动跑
> `node scripts/store-listing-audit.mjs` 复核。

## Store Listing

**Extension Name** [REQUIRED]

TapStack — 标签页会话管理

**Short Description** [REQUIRED]
<!-- ≤132 字符。写具体功能，不写口号。中英双语拼接。 -->

保存即关闭：整窗标签存成会话，随时找回；兼容 OneTab 一键导入，支持搜索、同步、口令加密。Save & close tabs into sessions; import OneTab, search, sync, encrypt.

**Detailed Description** [REQUIRED]
<!-- 用户视角，禁提实现细节（API/框架/代码模式）。中英双语用 --- 分隔。
     ⚠️ 这里的 `**` 是**给人读的强调**，商店不认 —— 商店描述框是**纯文本**，
     粘进后台时记号会原样显示（2026-10-25 实测：抽查 uBlock Origin /
     AdBlock / GoFullPage 三个线上条目，描述块里 <strong>/<b> 计数均为 0）。
     ✅ 剥离已自动化（2026-12-01）：`node scripts/store-listing-audit.mjs --print-text`
     直接输出**纯文本**（成对的 `**粗**` / `*斜*` / `_斜_` / `` `代码` `` 被剥掉，
     孤立的 `*` 如 `*.github.com` 原样保留）⇒ **不要再手工 `s.replace(...)`**，
     手工正则会把 `*.github.com` 的星号一起删掉（那就把真话改坏了）。
     体检路径（不带 --print-text）还会再查一遍残留：有记号残留 ⇒ exit 3 并指出
     行:列位置，要人改源文件，**不自动抹平**。 -->

TapStack 把你当前浏览器窗口里的所有标签页保存为一个会话，**并把窗口腾空**（保存即关闭），随时找回、随时恢复。如果你正在用 OneTab，可以直接升级过来：把 OneTab 里导出的文本文件交给 TapStack，一键导入全部旧会话，还多了跨设备同步、搜索和口令加密。

主要功能：
· 从 OneTab 迁移：**兼容 OneTab 导出的文本格式**（每行「网址 | 标题」，空行分组）。在 OneTab 里导出为文本文件（.txt），在 TapStack 里选这个文件即可**一键导入全部会话**，不用逐个重新打开；也可以随时把 TapStack 的会话导出回 OneTab 格式。导入后的会话能用上 OneTab 没有的能力：**跨设备同步**、**按会话名/标题/网址/域名的搜索**、**自带存储（WebDAV）下的口令加密**。TapStack 与 OneTab 是各自独立的产品，没有关联或背书关系。
· 一键保存：**点扩展图标**就会打开标签管理器 —— 这一窗**有能保存的标签**就顺便存成一个会话**并关掉它们**（屏幕立刻干净，这正是「保存即关闭」），没有就直接打开管理器，不会出现「点了图标，什么都没发生」；快捷键 Ctrl+Shift+S（macOS 为 ⌘⇧S）保存整窗并关闭、Alt+Shift+S 保存全部并关闭、Alt+S 保存当前页并关闭；页面顶栏也有「保存并关闭」按钮，右键扩展图标可保存当前标签页或窗口里的其它标签页。默认不保存「固定标签页」（可在设置里改）；浏览器内部页面（设置页、扩展页等）一律不保存；**本地文件（`file://`）的地址会照常存下来**（否则 PDF、论文这类标签会被悄悄丢掉），但浏览器不允许扩展打开本地文件 —— 这类标签**只作为一条记录留存**，点开时仍会提示「在当前设备无法打开」
· 右键菜单：在网页标签页上右键（或右键标签标题），可保存该标签页并关闭；右键扩展图标，可保存当前标签页或窗口里的其他标签页（同样会关闭），也可直接打开标签管理器
· 智能命名：新会话默认用**保存那一刻**命名（如 `2026-10-25 14:30`）—— 名字不替你猜，想要好记的名字点一下标题就能改；这批标签来自哪个网站不会写进名字里（每个标签的域名在标签行右侧本来就写着）
· 会话整理：每个会话可重命名、锁定防误删（锁定后不可重命名、不可逐个删除其中的标签、不可把标签拖到别的会话、不参与清理重复；仍可删除整个会话，只是会先提示「该会话已锁定」，而且这一步**一定**要确认）
· 快速恢复：两个入口 —— 主入口「在当前窗口打开整组标签」（标签加到**眼前这个窗口**，不打乱别的窗口），另一个「在新窗口恢复」另开一扇窗；未锁定的会话恢复后即从列表移除（标签已在浏览器打开，无需手动清理），**这一步不可恢复** —— 没有回收站，也没有「撤销」按钮；**锁定的会话恢复后仍保留**，可以反复使用 —— 想反复用的会话，请先锁定它；点开单个标签直接继续工作，它会自动从会话中移除（锁定会话除外），同样不可恢复
· 会话搜索：按会话名、标签标题/网址查找，支持按域名过滤；也可以不输关键词，直接按域名、会话名称、保存时间筛选。搜索是本产品的原生能力，不用先把会话打开
· 误删保护：删除**整个会话**前会二次确认（可在设置里关闭；**锁定的会话一定确认**，不受该开关影响；「删除所有会话」始终确认并显示数量，其中锁定会话的数量也会一并写明 —— 它有两个档：选「保留锁定」会留下锁定会话，选「含锁定」会连它们一起删），删除后彻底清除、没有回收站；单条标签删除会立即生效、不弹确认——**但如果这一删会让整个会话消失，就会先确认**（因为后果等同删除整个会话）；**把最后一条标签拖到别的会话**，则是**直接生效、不多问一句**，而那个被搬空的会话会随之消失（这是核心规则：拖拽即剪切，不额外拦你）。**删除没有退路** —— 它是永久的，没有回收站也没有撤销；「快速恢复」里那种从列表移除**同样没有退路**（唯一的退路是事先锁定那个会话）
· 一键清理：清除重复标签页和空会话
· 清理旧会话：菜单里按保存时间批量清理 —— 一个月前 / 三个月前 / 六个月前 / 一年前四档，外加两档「删除所有会话」（保留锁定 / 含锁定）；每档都写清会删几个会话，动手前的确认框会列出将删掉的会话名（最多 6 个）和它们一共多少标签页。**锁定的会话默认保留**（只有「含锁定」那一档才会连它们一起删）；删除没有回收站、不可撤销
· 随机打开：顶栏的**骰子**按钮从当前列表里抽一条打开 —— 搜索或筛选过就只在筛出来的那批里抽；抽中的标签照常开在当前窗口，并从会话里移除（与点开单个标签完全一样，同样不可恢复）。锁定会话里的标签与当前设备打不开的地址不参与抽取；抽不到会说一声，不会点了没反应
· 导入导出：支持 OneTab 文本格式导入导出，以及 JSON 备份；导出的网址与标题**原样保留**（网址里带竖线、标题里带竖线或换行都不会被截断）。导入的会话**怎么命名分两种**：导回**本扩展导出的 JSON 备份**时，会话名**原样保留**（备份里叫什么就叫什么）；导入 **OneTab 文本**时，因为那个格式**本身不带会话名**（所以名字一定会丢），会话会按内容命名 —— 取这批标签里出现最多的域名（如 `github.com`；本机地址与内网 IP 也一样，如 `localhost:3000`、`192.168.1.5`），取不到域名时才回落到「导入的会话 1、2、3…」。**锁定状态分两种**：导入 **OneTab 文本**时，那个格式里**没有**这个信息 ⇒ 导入的会话**一律不带锁定状态**（想让它不被误删，导入后记得重新锁定）；而导回**本扩展导出的 JSON 备份**时，**锁定状态原样保留**
· 登录同步：登录后会把云端的会话拉回本机，换设备、换浏览器也能找回你的工作现场；本机每次保存、重命名、删除也都会自动上传到云端。**定时自动拉取默认关闭**（可在设置里打开）—— 关掉它只是不再周期性去云端取新内容，你本机的改动仍然照常上传
· **没有数量上限**：会话想存多少存多少 —— 没有「免费版只能存 N 个」这种限制，锁定的会话、同步过去的会话也都一样算数
· 外观：6 套主题风格（legacy / creamy / prism / apple / chrome / claude）加暗色模式，单栏 / 双栏布局随心切换 —— 会话清单长什么样由你定；第一次打开时的引导页也会跟着主题走，并且能当场挑一套主题，选完立刻生效
· 自带存储：也可以不同步到我们的服务器——选择「自带存储」，数据只同步到你自己的云盘（坚果云、自建 Nextcloud 等 WebDAV 服务），会话内容**默认**在离开浏览器前就用你的口令加密；你也可以在设置里选「不加密」，此时云盘服务商能看到会话名称与网址（目录清单文件**始终是明文**，里面是每个会话的 id、最后修改时间、是否已删除、操作印记（其中含设备编号），以及本库的加密 salt —— salt 本身不是秘密，它的作用是防跨库预计算，但明文放在这里；会话**名称与网址**不在清单里，在各个会话文件里）

隐私说明：会话数据默认只保存在你的浏览器本地；开启同步后，数据只会传输到你自己选择的云端——登录 TapStack 云端账户，或选择「自带存储」同步到你自己的云盘（**不经过我们的服务器**）。扩展**不上传**任何分析数据（功能使用事件只记在**你自己的设备上**，导出诊断信息时可一并查看），也不读取你的浏览器自动浏览历史——**同步时上传的网址与标题，正是你主动保存的标签页本身**（会话数据），见下方数据使用表。

反馈与问题：https://github.com/hibernate-pano/chrome-plugin-one-tab/issues

---

TapStack saves every tab in your current window as a named session **and clears the window** (saving is a cut), so you can find and restore your work later — no more tab pileups. If you are using OneTab, you can move over in one step: hand TapStack the text file OneTab exports, import all your old sessions at once, and get cross-device sync, search and passphrase encryption on top.

The extension's interface is currently in Simplified Chinese only.

Key features:
· Moving from OneTab: **TapStack reads the text format OneTab exports** (one "URL | title" per line, blank line between groups). Export your tabs from OneTab as a text file (.txt), pick that file in TapStack, and **all your sessions import in one go** — no need to reopen them one by one. You can also export your TapStack sessions back to the same OneTab text format at any time. Imported sessions get what OneTab does not offer: **cross-device sync**, **search by session name, tab title, URL or domain**, and **passphrase encryption** with self-hosted (WebDAV) storage. TapStack is an independent product and is not affiliated with or endorsed by OneTab.
· One-click save: **clicking the extension icon** always opens the tab manager — if the window has tabs that can be saved, they are turned into a session **and closed** (the window goes blank right away — that is the whole idea of “save & close”); if there is nothing to save, the manager simply opens, so the icon is never a no-op. Shortcuts: Ctrl+Shift+S (Cmd+Shift+S on macOS) saves the whole window and closes it, Alt+Shift+S saves all tabs and closes them, Alt+S saves the current tab and closes it. You can also use the button at the top of the page, or right-click the extension icon to save the current tab or the other tabs in the window. Pinned tabs are not saved by default (changeable in settings); browser internal pages (settings, extension pages, …) are never saved; **local file addresses (`file://`) are saved as-is** (dropping them would silently lose PDFs and papers), but browsers do not let extensions open local files — those tabs are **kept as a record only**, and tapping one still says it cannot be opened on this device
· Right-click menu: right-click a page or a tab title to save that tab and close it; right-click the extension icon to save the current tab or all other tabs in the window (and close them), or to open the tab manager
· Smart naming: new sessions are named after **the moment you saved them** (e.g. 2026-10-25 14:30) — the name never guesses on your behalf, and you can rename any time by clicking the title; which sites the tabs came from is not put into the name (each tab's domain is shown on the tab row anyway)
· Session tools: rename, lock against accidental deletion (a locked session cannot be renamed, its tabs cannot be deleted one by one, its tabs cannot be dragged into another session, and it is left out of duplicate cleanup; you can still delete the whole session, but you will be told it is locked first — and that step **always** asks you to confirm)
· Fast restore: reopen the whole session in a new window without disturbing the current one; an **unlocked** session is removed from the list once restored (its tabs are open in the browser), and **that removal cannot be undone** — there is no recycle bin and no Undo button; a **locked** session stays in the list so you can reuse it — lock a session first if you want to restore it more than once; click a single tab to jump straight back into work — it is then removed from the session (locked sessions excepted), and that removal cannot be undone either
· Search: find sessions by name, tab title or URL, filter by domain
· Deletion protection: deleting a whole session asks you first (you can turn that off in settings, **except for locked sessions, which always ask**; "delete all sessions" always asks and shows the count, including how many of them are locked — it comes in two tiers: "keep locked" leaves your locked sessions alone, "including locked" deletes them together with the rest), and a deleted session is permanently removed — there is no recycle bin, and no undo for a deletion; deleting a single tab takes effect immediately without asking — **unless that deletion would take the whole session with it, in which case you are asked first** (the effect is the same as deleting the session); **dragging the last tab out of a session** happens **right away, with no extra question**, and the emptied session is removed with it (that is the core rule: dragging is a cut, so it is not blocked). **A deletion has no way back** — it is permanent, with no recycle bin and no undo; the removals described under Fast restore cannot be undone either (the only way back is to lock the session beforehand)
· One-click cleanup: remove duplicate tabs and empty sessions
· Clean up old sessions: the menu cleans up in bulk by how long ago you saved them — one month / three months / six months / one year, plus the two "delete all sessions" tiers (keep locked / including locked); every tier tells you how many sessions it would delete, and before anything is removed the confirmation lists the names of the sessions about to go (up to six) and how many tabs they hold. **Locked sessions are kept by default** (only the "including locked" tier deletes them too); there is no recycle bin and no undo
· Random pick: the **dice** button in the header opens one tab drawn at random from the list you are looking at — if you searched or filtered, it draws only from those results. The chosen tab opens in the current window and is removed from the session, exactly like clicking a single tab (and, like it, that cannot be undone). Tabs in locked sessions and addresses this device cannot open are never drawn; if there is nothing to draw, you are told so instead of the button doing nothing
· Import/export: OneTab text format, plus JSON backup; exported URLs and titles are kept **exactly as they are** (a URL containing a vertical bar, or a title containing one or a line break, is never truncated). Imported sessions are **named in one of two ways**: when you import a **JSON backup this extension exported**, the session names are **kept exactly as they were** (whatever the backup calls them); when you import **OneTab text**, the name is taken from the content — because that format carries no session name of its own (so the name is lost either way), the session is named after the most frequent domain among its tabs (e.g. `github.com`; local addresses and intranet IPs likewise, e.g. `localhost:3000`, `192.168.1.5`), falling back to "Imported session 1, 2, 3…" only when there is no domain to use. **Locking works differently per format**: OneTab text carries no lock field, so **OneTab imports are never locked** (lock them again after importing if you want them protected against accidental deletion); but when you import a **JSON backup this extension exported**, the **lock state is kept exactly as it was**
· Cloud sync: sign in and the sessions in your cloud are pulled back to this device, so you can pick up your work on any device or browser; every save, rename or delete you make locally is uploaded automatically too. **The scheduled auto-pull is off by default** (you can turn it on in settings) — turning it off only means TapStack stops periodically checking the cloud for new content; your local changes are still uploaded as usual
· **No caps on how many**: keep as many sessions as you like — there is no "the free version only stores N" limit, and locked or cloud-synced sessions count the same
· Look and feel: 6 theme styles (legacy / creamy / prism / apple / chrome / claude) plus a dark mode, with single- or two-column layouts — the session list looks the way you want it to; the first-run guide follows the active theme too, and lets you pick a theme right there with an immediate effect
· Own-cloud sync (optional): skip our servers entirely — choose "self-hosted storage" and your sessions sync to your own WebDAV storage (JianGuoCloud, a self-hosted Nextcloud, and similar), encrypted with your passphrase by default before anything leaves your browser (you can turn encryption off in settings — then your storage provider can see session names and URLs; the directory manifest is **always plaintext**: it holds each session's id, last-modified time, deleted flag and operation stamp (which includes a device id), plus this library's encryption salt — the salt is not a secret (it exists to prevent cross-library precomputation), but it is stored in plaintext; session **names and URLs are not in the manifest**, they live in the individual session files)

Privacy: session data stays in your browser by default; once sync is on it goes only to a cloud you choose yourself — your TapStack account, or your own storage via "self-hosted storage" (**it never passes through our servers**). The extension **uploads no analytics** (feature-usage events are recorded **on your own device only**, and you can see them in the exported diagnostics report), and it does not read your browser's automatic browsing history — **the URLs and titles uploaded during sync are the tabs you deliberately saved** (the session data itself); see the data-use table below.

Issues: https://github.com/hibernate-pano/chrome-plugin-one-tab/issues

**Category** [REQUIRED]

Productivity

**Single Purpose** [REQUIRED]

把当前浏览器窗口的标签页保存为命名会话，并可随时恢复或跨设备同步。

**Primary Language** [REQUIRED]

中文（简体）

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | icons/icon128.png |
| Screenshot 1 [REQUIRED] | 1280×800 | ✅ Ready | store-assets/screenshot-1-main.png（2026-12-31 按 1.35.0 重拍：主界面） |
| Screenshot 2 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-2-save-close.png（2026-12-31 按 1.35.0 重拍：保存并关闭后的回执） |
| Screenshot 3 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-3-search.png（2026-12-31 按 1.35.0 重拍：搜索命中） |
| Screenshot 4 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-4-restore-lock.png（2026-12-31 按 1.35.0 重拍：锁定会话的整组恢复） |
| Screenshot 5 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-5-theme.png（2026-12-31 按 1.35.0 重拍：Claude 深色主题） |
| Small Promo Tile [RECOMMENDED] | 440×280 | ✅ Ready | store-assets/promo-tile-440x280.png（2026-10-20 新建；源文件 store-assets/promo-tile-440x280.svg，PNG 无 alpha 通道，符合 CWS 要求） |

<!-- 宣传图与图标**必须讲同一个故事** —— 商店里两张图并排出现。
     小型宣传图复用 icons/icon128.png 的同一套几何（方案 A「收拢的现场」）
     与同一套配色（底板渐变 #3B82F6 → #1D4ED8、折角 #93C5FD、内容条 #2563EB）。
     重新生成（**不要用 ImageMagick 栅格化 SVG** —— 它的 SVG 渲染器不支持
     linearGradient，会渲染成黑底）：
       CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
       cd store-assets
       "$CHROME" --headless --disable-gpu --screenshot=promo-tile-440x280.png \
         --window-size=440,280 --hide-scrollbars --default-background-color=00000000 \
         "file://$PWD/promo-tile-440x280.svg" -->

### Screenshot Notes

这五张图分别展示什么（都由 1.35.0 的真实构建实拍，每张页脚显示 TapStack v1.35.0）：

- **screenshot-1-main.png** —— 主界面：单栏布局，已保存 4 个会话（共 11 个标签页），
  会话卡按保存时间排列；卡头有标签数徽章与恢复入口，标签行右侧显示域名、左侧是
  已加载的网站图标。页脚显示当前版本号。
- **screenshot-2-save-close.png** —— 保存并关闭：在这一窗打开 5 个网页，点顶栏
  「保存并关闭」后的真实回执 —— 新会话卡出现在列表顶部，按钮就地显示「已保存 5」，
  原来那些标签已经关闭。
- **screenshot-3-search.png** —— 搜索命中态：搜索框输入「React」，命中的关键词高亮，
  结果按会话分组，每组显示「匹配 n/m 个标签」与保存时间，右侧是「恢复整个会话」。
- **screenshot-4-restore-lock.png** —— 恢复与锁定：滚到锁定会话那一屏。锁定卡片带
  琥珀色锁标与常驻说明「已锁定 · 恢复后保留在列表…」，卡头两颗恢复入口分别是
  「在当前窗口打开」与「在新窗口打开」。
- **screenshot-5-theme.png** —— 主题：同一份会话列表切到 Claude 深色主题；6 套主题
  风格各有明暗两色，顶栏的月亮按钮可随时切回浅色。

<!-- 这里的正文是**给审核员看的可见文字**，不是给自己看的笔记 ——
     曾经这一栏整个被 HTML 注释包着 ⇒ 商店页渲染出来是**空的**，
     而真正写着内容的注释在审核员眼里**一个字都不存在**。
     ⇒ 「这一栏有内容」与「审核员看得到这一栏」是两件事。
     同理，此前这一栏写的是「建议截图内容：1) 双列布局…2) 搜索过滤效果；
     3) 行内重命名编辑态」—— 那是**愿望**，而实际只有两张图、且是**单栏**布局、
     也没有行内重命名态 ⇒ 愿望与资产对不上，审核员按它去找会找不到。
     现在只写实际有的。
     注：1.22.3 起不再有「拖拽排序/整理视图」，勿再为其截图。
     ⚠️ 1.22.13 起不再有「收藏星标」与「会话备注」，截图里出现这两样会被审核
        判为「宣传了不存在的功能」，必须重拍。
     五张图由 scripts/make-store-screenshots.mjs 生成：注入演示数据后对 dist 扩展
     实拍 1280×800 的原始界面，再按已裁定的品牌化构图（蓝渐变 + 标题/副标 +
     0.75 缩放整窗 + 标注气泡）合成 1280×800 成品。
     重新生成：pnpm build && node scripts/make-store-screenshots.mjs -->

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `tabs` | permissions | 读取当前窗口的标签页标题与网址，用于把标签页保存为会话；恢复会话时按保存的网址重新打开标签页。扩展功能的核心依赖。 |
| `storage` | permissions | 在本地保存用户的登录状态与设置标记（如主题、布局、同步设置），保证离线可用。会话数据本身存放在浏览器的 IndexedDB 中，不占用 chrome.storage 配额。 |
| `notifications` | permissions | 在保存会话成功或失败时给出浏览器通知，避免静默操作。通知**默认关闭**，可在设置里打开「显示通知提醒」；**失败提示不受该开关影响，始终会通知**（失败不能静默）。 |
| `contextMenus` | permissions | 提供四个右键菜单项：在网页或标签标题上右键「保存此标签页并关闭」；右键扩展图标「保存当前标签页并关闭」「保存其他标签并关闭」「打开标签管理器」。前两项会**关闭对应标签页**，菜单标题里已写明。 |
| `alarms` | permissions | **仅当你开启自动同步时**才创建后台轮询 alarm：按你选择的 5 / 10 / 30 / 60 分钟节奏检查云端是否有其他设备保存的新会话并合并到本地。**此外，每次本地保存 / 重命名 / 删除都会安排一次延迟上传**（扩展进程存活时约 1.5–3 秒后触发；浏览器把扩展挂起时改由一个后台 alarm 兜底，而 Chrome 规定 alarm 的最小延迟是 30 秒），与自动同步开关无关——自动同步默认关闭，关掉它只是不再周期性拉取，你本地的改动仍会上传。 |
| `https://*.supabase.co/*` | host_permissions | 仅当用户登录 TapStack 云端账户时，用于登录鉴权与会话数据的跨设备同步。不访问其他任何网站。 |
| `https://tapstack-two.vercel.app/*` | host_permissions | 仅用于读取一份**不含任何个人信息**的同步节奏配置文件（同一站点也是本扩展隐私政策的网址）。该文件只包含「多久检查一次云端、要不要显示同步预览」这类开关，不含会话、账号或设备信息，也不上传任何数据；读取失败时扩展沿用内置默认节奏，不会因此停止同步。 |
| `https://*/*`、`http://*/*`、`http://localhost/*`、`http://127.0.0.1/*` | optional_host_permissions | **仅当用户主动选择「自带存储」并点击「测试连接」时**，浏览器才会弹窗请求访问用户填写的云盘地址；声明里的宽匹配只是为了覆盖各类自建 WebDAV 服务（含局域网上的 http 地址）与本地调试地址，**运行时仍然只按用户填写的那一个地址单独申请**，不会整域授权。未使用该功能时不会申请、也不会获得该权限，可在 Chrome 扩展详情页随时撤销。不使用「自带存储」的用户与此权限完全无关。 |

<!-- v1.25.1 起移除的权限（保留说明，供审核方对照历史版本）：
     `unlimitedStorage` —— **不再申请**。会话数据存放在浏览器 **IndexedDB**
     （扩展的本地数据库），**不受** `chrome.storage` 的 10MB 配额约束 ——
     Chrome 官方文档明确 `unlimitedStorage` 只放宽 `chrome.storage.local`，
     对 IndexedDB 无效。`chrome.storage.local` 在本扩展里只放登录状态与几个
     设置标记（KB 级），配额绰绰有余。移除它不影响任何功能，只是少一个
     需要向审核方解释的权限、少一条用户安装时看到的权限条目。 -->

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** Yes（仅**开启同步**的场景；未开启同步时所有数据只留在本地。注意「自带存储」不需要登录——用它的用户即使没有 TapStack 账号，数据也会离开设备，只是离开的方向是他自己的云盘）

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | — | No |
| Health info | No | No | — | No |
| Financial info | No | No | — | No |
| Authentication info | Yes（登录邮箱/会话令牌、本机设备编号） | Yes（仅传输到用户自己的云端账户） | 登录鉴权；标识数据归属（设备编号用于判断哪台设备的改动更新，以及让同步裁决有稳定次序） | Yes（TapStack 云端的存储与鉴权由我们的基础设施服务商 Supabase 提供，仅用于托管数据与验证账户） |
| Personal communications | No | No | — | No |
| Location | No | No | — | No |
| Web history | No（不自动收集浏览历史；主动保存的标签页单列于 Website content） | No | — | No |
| User activity | 仅本地记录（产品事件仅存本地，不上传） | No（扩展**不会自动上传**；仅「导出诊断信息」由用户主动生成本地 JSON 文件供其自行决定是否分享，该文件默认白名单脱敏，只含会话数量、标签数量分布等规模信息，不含网址、标题、会话名或设备标识） | 改进功能参考 | No |
| User settings | Yes（主题风格、界面布局、删除前确认、保存固定标签页、通知提醒等界面偏好；**用哪个同步后端、是否开启定时自动同步、同步间隔这三项设备级设置始终只留在本机、不上传**） | Yes（仅同步到用户自己的云端：TapStack 云端账户，或「自带存储」下用户自己的云盘） | 让同一账号在多台设备上看到一致的界面偏好 | Yes（TapStack 云端由 Supabase 托管；选「自带存储」时只有用户自己的云盘服务商接触数据） |
| Website content | Yes（用户主动保存的标签页网址与标题） | Yes（仅同步到用户自己选择的云端：TapStack 云端账户，或「自带存储」下用户自己的云盘） | 跨设备恢复会话 | Yes（TapStack 云端由 Supabase 托管；选「自带存储」时只有用户自己的云盘服务商接触数据） |

<!-- 「Shared with Third Parties」的口径：TapStack 云端由我们的基础设施服务商
     Supabase 托管（仅存储与鉴权，不做广告、画像，也不转售）；选「自带存储」时，
     数据只接触用户自己的云盘服务商。下面的「Data is NOT sold to third parties」
     说的是**不出售**，不是「无人接触」——两者不冲突，如实披露接收方更安全。 -->


### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]

https://tapstack-two.vercel.app/privacy.html

<!-- 隐私政策页面源码：src/legal/privacy.html（最后更新 2026-11-21）。
     2026-10-02 与线上商店页核对：商店 Privacy 区展示的就是该 URL。

     ⚠️ 2026-10-20：实测发现线上那份**停在 2026-09-29**（本地早已更新到
     2026-10-20）。线上那份还在写「会话数据存在 chrome.storage」、
     还列着**已在 1.25.1 移除**的 `unlimitedStorage` 权限、
     **完全没有**「自带存储（WebDAV）」那一节 —— 审核员按它核对 manifest
     会判定披露不实。**已重新部署**，线上与本地现已逐字一致。
     ⇒ 以后改完 src/legal/privacy.html **必须重新部署**，
     否则「本地对了」与「线上对了」是两件事。
     守卫：tests/guards/privacyPolicyCoversManifest.test.ts
     （静态半看 manifest 覆盖 + 在线半比线上 + 离线半用真实旧版快照验判据的检测力）。

     ⚠️ 2026-10-20 第二次部署（同一天，因为 L-14 又改了隐私政策）：
     这次踩到一个**静默失败**的坑 —— 沿用上次的做法手写
     `.vercel/project.json`，但 `orgName` 写错了（`hibernate-pano` vs 实际的
     `hibernatepanos-projects`）⇒ Vercel **没认这个绑定、另建了一个项目**，
     部署提示「成功」、deployment 是 Ready，**但生产 alias 根本没变**。
     ⇒ 正确做法：`vercel link --project tapstack --scope hibernatepanos-projects`
     （让 CLI 自己生成绑定，别手写），且**部署完必须 curl 生产 URL 复测内容**，
     不能信「部署成功」的提示。误建的项目与部署已清理。

     ⚠️ 2026-10-21 第三次部署（补「导出诊断信息」的披露）：
     这次又踩到**同一个坑**，而且是从一个更隐蔽的角度 ——
     **构建命令配置早就坏了**：`vercel project inspect` 显示 Build Command
     是 `pnpm install && pnpm build:web`，而 `build:web` 这个 script 在
     2026-10-05 的瘦身 commit（db09f10「砍掉影子双写 / 网页版」）里
     **已经删掉了** ⇒ 任何走正常构建的部署都必然失败
     （`ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL Command "build:web" not found`）。
     线上那份之所以还能更新，是因为它一直是**单文件直接上传**
     （部署目录里只有 privacy.html，构建耗时 0ms）。
     ⇒ 本轮已把项目的构建配置改回通用静态托管（Framework Preset = Other，
     清空 Build/Output/Install Command）⇒ 以后不必再依赖「零构建」这个巧合。

     【本次的操作顺序（下次照抄）】
     1. `vercel api /v9/projects/prj_ols7E2qk1rXu6a2vGOOY8G1p7EjW --method PATCH`
        清除失效的 buildCommand / outputDirectory / framework
     2. 在**部署目录内**（不是仓库根）执行
        `vercel link --project tapstack --scope hibernatepanos-projects --yes`
        —— 这一步必须先做：直接从临时目录 `vercel deploy` 会让 Vercel
        **另建一个项目**（本轮又复现了一次：误建 `tapstack-privacy-dnu5kr`，
        部署提示成功、Ready，但生产 alias 纹丝不动）
     3. `vercel deploy --prod --yes`，然后**必须**：
        `curl -s https://tapstack-two.vercel.app/privacy.html` 与
        `src/legal/privacy.html` 逐字 diff —— 只有这个能证明生产真的变了
     4. 清理误建的项目

     【本次的实测结果】线上与仓库**逐字一致**（11204 字节），
     含新增的「导出诊断信息」披露与 2026-10-21 日期。

     【顺带修掉一个守卫缺陷】`privacyPolicyCoversManifest.test.ts` 的
     「关键事实」清单里把日期**写死**成 `最后更新：2026-10-20` ——
     日期一改，那条针脚就失配，整个在线断言退化成「查某个特定日子」，
     其余 7 条事实的检查也就跟着失去意义。已改为**从仓库动态取日期**
     （守的是「线上日期 = 仓库日期」）。改后实测：真实旧版快照仍缺 8 项
     （门槛 ≥6），检测力未被削弱。

     ⚠️⚠️ 2026-10-21 第四次部署：**上面那条「已修好构建配置」的结论是错的，
     而且它直接把线上打挂了。** 这是本项目至今最贵的一次教训，逐条记下。

     【出了什么事】
     上一次把构建配置改成「通用静态托管」（清空 Build/Output/Install Command），
     当时实测线上 200 且逐字一致 —— **但那次验证是假的**：
     线上之所以是 200，靠的是**手工上传的单文件部署**占着生产 alias；
     那个配置改动当时**只验证了「手工部署这条路」**，
     根本没验证「Git 联动自动部署这条路」——
     而**生产 alias 真正会走的是后者**。
     随后 `git push` ⇒ Git 集成自动部署 ⇒ 它抢走了生产 alias，
     服务的却是**扩展的构建产物 `dist/`**（含 manifest.json、popup.html，
     **没有 privacy.html**）⇒
     **`https://tapstack-two.vercel.app/privacy.html` 直接 404**，
     也就是**商店页面上的隐私政策链接当场变成死链**。

     【根因（三层，每层都独立可查）】
     ① **Vercel 项目连着 Git 集成**：`vercel inspect` 的构建日志里有
        `Cloning github.com/… (Branch: main, Commit: …)`
        ⇒ **每次 push 都会自动部署**。此前这些自动部署因 `build:web`
        缺失而全部失败 ⇒ alias 一直由手工部署占着 ⇒ 手工部署的漂移
        （改了不重传）被这个「巧合」长期掩盖着，没人发现。
     ② **构建配置改动只验了一条路**：把配置改成「通用静态托管」后，
        自动部署从「Error」变成「Ready」——它成了 alias 的最新持有者，
        而它服务的是 `dist/`，不是隐私政策。
     ③ **守卫把 404 当成了「没网」**：在线那半用 `if (!res.ok) return null`
        把 404 与「网络不通」混为一谈 ⇒ 线上整个 404 时，测试**静默 skip**
        ⇒ 输出里只有一行 skip，看着像「环境问题，算了」。
        **事故当时没有任何东西报警。**

     【这次的修法（不是补丁，是把结构改对）】
     · 新增 `scripts/build-legal-site.mjs`：把 `src/legal/privacy.html`
       **逐字复制**成 `dist-legal-site/privacy.html`（产物只有这一个文件）。
       构建脚本自带自检：产物与源不一致就**构建失败**，宁可不部署也不部署错的。
     · 新增 `vercel.json`：`buildCommand` 指向该脚本，`outputDirectory`
       指向 `dist-legal-site`。**它把「线上内容」变成仓库的纯函数** ——
       push ⇒ 自动部署 ⇒ 线上即产物。**漂移的接缝被自动部署本身消灭了**，
       不再依赖任何人记得重传。
     · Vercel 项目配置同步为同一套（`installCommand: echo skip` ——
       这个构建不需要任何依赖，装它们纯属浪费时间和引入失败面）。
     · 新增 `.vercelignore`：仓库根有几个**本地 e2e 测试残留的 Unix socket
       文件**（名字形如 `127.0.0.1:49322`，0 字节，git 未追踪），
       Vercel CLI 打包时读 socket 会直接失败 ⇒ 部署根本发不出去
       （`Unknown system error -102`）。**排除掉而不是删掉**：
       删了会被下一次 e2e 重新创建，而排除是唯一稳定的做法。

     【顺带修掉守卫的三个缺陷】
     ① **404 必须判红，不能 skip**：在线那半改成三态 ——
        `ok`（拿到了，继续核对）/ `notFound`（服务器明确说没有 ⇒ **判红**）/
        `offline`（真连不上 ⇒ 跳过）。「拿不到」与「拿到了但是坏的」必须分开：
        前者是环境，后者是事故 —— 而这个 URL 不是可选的，商店的 Privacy
        Policy URL 指向它，审核员点开的就是它。
     ② **新增 L-13d：真的跑一遍构建脚本**（离线、不碰网络），
        断言①产物与源逐字一致 ②产物里**只有** privacy.html
        （多出来的文件 = 线上多了一页没人知道）
        ③`vercel.json` 必须指向该构建脚本 —— 直接把「出事那天的配置」
        写成一条会变红的断言。
        三个新守卫都做了**变异验证**（改坏实现必须变红）：
        · 让构建脚本多产出一个文件 ⇒ 「产物只有 privacy.html」变红
        · 让构建脚本复制 README 冒充隐私政策 ⇒ 「逐字一致」变红
        · 把 vercel.json 改回 `pnpm run build` + `dist` ⇒
          「vercel.json 指向构建脚本」变红

     【本次的实测结果】
     · 线上 `/privacy.html` → **200**，与 `src/legal/privacy.html`
       **逐字一致**（11204 字节）
     · 线上 `/manifest.json`、`/popup.html` → **404**
       （扩展产物不再被当网站发布 —— 那次自动部署曾把它们全挂在公网上）
     · 全量测试 2939 例 0 失败 0 跳过（此前在线那半是 skip 的，
       现在真的跑起来了）
     · 线上 404 时守卫**如实变红**（3 条）—— 事故当时的静默已经堵住

     【下次照抄的部署顺序】
     1. 改 `src/legal/privacy.html`
     2. `git commit && git push` ← **这一步就是部署**
        （Git 集成自动部署；不需要手工 `vercel deploy`）
     3. **必须**：`curl -s https://tapstack-two.vercel.app/privacy.html`
        与 `src/legal/privacy.html` 逐字 diff
     4. 若要手工部署（比如临时改线上内容）：
        在**仓库根**执行 `vercel deploy --prod --yes`
        —— 仓库根有 `.vercel/project.json` 绑定 + `vercel.json`，
        **不要**在临时目录部署（会另建项目，见上面第三次部署的记录）。
        手工部署会与自动部署**抢 alias**，所以只在自动部署不适用时用。 -->

## Distribution

**Visibility**: Public（2026-10-02 线上商店页可公开访问，已核实）
**Regions**: All regions ⚠️ 需确认（商店页不直接展示区域配置，需后台核对）

## Developer Info

**Publisher Name** [REQUIRED]

Jasper Pan

<!-- 2026-10-02 线上商店页「Offered by」实测值。 -->

**Contact Email** [REQUIRED]

panbo362472407@gmail.com

<!-- 2026-10-02 线上商店页开发者信息区实测值（非 git 署名邮箱）。 -->

**Support URL / Email** [RECOMMENDED]

https://github.com/hibernate-pano/chrome-plugin-one-tab/issues

**Homepage URL** [RECOMMENDED]

https://github.com/hibernate-pano/chrome-plugin-one-tab

## Version History

<!-- 每次提交到商店的版本都要加一条。 -->
<!-- ⚠️ 1.21.1 的发布状态是本表唯一的空洞：它夹在「1.21.0 已上架」与「1.22.0 已提审」之间，
     历史 changelog 写的是回收站功能（该功能已被 1.22.0 废除）。是否真的上传过需向 Chrome
     Web Store 后台核对，核对前不要改写本行状态。 -->

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.35.0 | 2026-12-31 | **从 OneTab 迁移的入口更显眼了**：引导页、空会话页和设置页都能直接选 OneTab 导出的文本文件，一键把旧会话全部导进来；导入完成后当场告诉你进来了多少个会话。从 OneTab 升级过来，还能用上跨设备同步、按会话名/标题/网址/域名的搜索，以及自带存储（WebDAV）下的口令加密。 | **已发布（2027-01-02）**（2027-01-02 复核公开页实证 `Version 1.35.0` / `Updated January 1, 2027`；提审记录：2027-01-01 upload 回包 `uploadState: SUCCESS`（包内 manifest `1.35.0`）→ 草稿 `crxVersion: 1.35.0` → publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得 400「You may not edit or publish an item that is in review」自证在审核队列；服务端 v2 `fetchStatus` 2027-01-01：`submitted` = `PENDING_REVIEW` / `1.35.0`，`published` 仍为 `PUBLISHED` / `100%` / `1.34.0`；审核放行后公开页已变为 1.35.0） |
| 1.34.0 | 2026-12-15 | **引导页现在和插件本体长一个样，而且第一次用就能挑主题**：以前引导页固定是一套紫蓝渐变，你换成奶油、Claude 或其他主题它都不动；现在引导页跟着主题走，选完主题后面每一步立刻换过来，之后在设置里也能随时改。同时删掉了那些绕口的重复说明和模板腔的固定断行，整段引导读起来更像人话。 | **已发布（2026-12-15）**。2026-12-31 复核公开页实证 `Version 1.34.0` / `Updated December 15, 2026`；提审记录：2026-12-15 upload 回包 `uploadState: SUCCESS`（包内 manifest `1.34.0`）→ publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得 400「in review」自证在审核队列；审核放行后线上已为 1.34.0。 |
| 1.33.1 | 2026-12-01 | **点「保存所有标签并关闭」之后，窗口会真的腾空。** 1.33.0 里这一步只关掉能保存的网页，浏览器自己的页面（新标签页、设置页、扩展页）一直留着 —— 每保存一次还多留一个新的空白页，越用越乱。现在按「保存并关闭」把窗口清干净，只留一个管理页；固定标签页和你上次没关的管理页都不动。**另外**：存不进会话的页面（比如 `data:` 页面）现在会**留在原处**并告诉你有几个，而不是被关掉后无声消失 —— 关掉就再也找不回来了，所以宁可不关。 | **已发布（2026-12-02）**。2026-12-02 公开页实证 `Version 1.33.1` / `Updated December 1, 2026`；上线时刻 2026-12-01 18:49:26（公开页内嵌时间戳 `1796122166`）；同日 v2 复核 `PUBLISHED / 100% / 1.33.1`，无在审版本。 |
| 1.33.0 | 2026-11-28 | **忘记密码不用再找邮件链接了**：在扩展里点「忘记密码」，会收到一封带 **6 位验证码**的邮件，验证码直接填回扩展就能设新密码 —— 全程不用点邮件里的链接，也不用管扩展 ID 是多少。另外多了一档「**最近使用**」排序，把你最近打开过的会话排到最前面；批量恢复一批标签之后，成功提示会多一句「想反复用？恢复前先锁定它」，免得恢复完就没了。 | **已发布（2026-12-01）**（2026-11-30 17:14–17:15 提审 → 20:54:53 过审并自动全量发布，100%；**2026-12-01 公开页实证 `Version 1.33.0` / `Updated November 30, 2026`**） |
| 1.32.1 | 2026-11-23 | **登录又可以用了。** 1.32.0 那次更新漏掉了连接云端的配置，所以只要用到账号（登录、开启跨设备同步），就会直接报「登录失败：配置缺失」——跟你的账号、密码、网络都无关，是那一版打包时出的问题。本版把配置补回去，**其他什么都没变**：会话、合并、删除、同步节奏都和 1.32.0 一样，本地存过的会话也不受影响，不用重新导入。 | **已发布（2026-11-23）**（2026-11-23 上传回包 `uploadState: SUCCESS`（包内 manifest `version=1.32.1`）→ publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 草稿回读 `crxVersion: 1.32.1` → **2026-11-23 公开页实证 `Version 1.32.1` / `Updated November 22, 2026`** ⇒ 审核已放行，线上已发布 = 1.32.1） |
| 1.32.0 | 2026-11-21 | **自动同步变省流量了，你什么都不用改**。云端连续几轮都没变化时，后台检查会自动放慢到 30 分钟一查（你选的 5 / 10 / 30 / 60 分钟那一档**始终是下限**，不会被调快）；打开标签管理器不再每次都把整个云端库拉一遍；「云端连不上、要退回整库重拉」1 小时内最多 1 次；云端过期行的清理改为每天一次。**你的会话、合并结果、删除行为、点「同步」的即时性，全都不变。** | **已发布（2026-11-21）**（2026-11-21 上传回包 `uploadState: SUCCESS`（包内 manifest `version=1.32.0`）→ publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 草稿回读 `crxVersion: 1.32.0`；**审核放行前商店公开页仍是 1.31.1**）→ **2026-11-23 实测已上架**（公开页 `Version 1.32.0` / `Updated November 21, 2026`），⚠️ **但该版登录故障**（构建时漏掉云端配置），已被 **1.32.1** 取代 |
| 1.31.2 | 2026-11-17 | 本版只更新了构建工具和安全补丁：界面、功能、同步行为都没有变化，你的数据不会被迁移或改动。 | **未上架（并入 1.32.0）**（仅开发链路依赖安全更新，未上传商店） |
| 1.31.1 | 2026-11-14 | **两台设备同时改同一个会话时，现在会明确告诉你丢了什么**：同步完成后弹出提示，列出撞车的会话、被覆盖的那一侧丢了几个标签；只是云端更新、本机没改过的，不算冲突也不会打扰你。另外同步变透明了：诊断信息里能看到一轮同步的时间花在登录、联网、本地读取还是合并上，为下一步提速做准备。 | **已发布（2026-11-17）**（2026-11-14 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.31.1` → publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得到 400「You may not edit or publish an item that is in review」自证在审核队列；**2026-11-17 公开页实证 `Version 1.31.1` / `Updated November 14, 2026`** ⇒ 审核已放行，线上已发布 = 1.31.1） |
| 1.31.0 | 2026-11-12 | **第一次用就少撞三次墙**。① 提示条不再盖住顶栏的「保存并关闭」和「⋯ 菜单」—— 以前它正好压在这两颗按钮中间，报错提示一出来，你想再点一次就先被自己挡住（实测连续 29 秒点不到）。② 鼠标停在提示上不再把它冻住：只有带「撤销」这类退路的提示才值得停住，普通说明该退就退。③ 点保存前先看这一窗到底有没有能存的 —— 如果这一窗的标签全是固定标签页，会直接告诉你去设置里打开「保存时收集固定标签页」，而不是让你去别的窗口白折腾。另：**会话卡上多了一行站点摘要**（这批标签来自哪几个站点，最多 3 个），同一分钟保存两次不会再出现两张分不清的卡片。**界面统一**：切主题时圆角也跟着变（以前只有一部分跟着变，另一部分永远是同一套）；按下去和只是悬停终于能分出来了；暖色主题的菜单悬停行不再是别人的冷灰。**引导页**换了 16 个自绘的线性图标（以前用 emoji，画风取决于你的系统）。 | **已上架**（2026-11-12 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.31.0` → publish 回包 `{"status":["OK"],"statusDetail":["OK."]}` → 再发一次 publish 得到 400「You may not edit or publish an item that is in review」自证在审核队列；**2026-11-12 21:15 公开页实证 `Version 1.31.0` / `Updated November 12, 2026`** ⇒ 审核已放行，线上已发布 = 1.31.0。`uploadState` 在提交后仍是 `NOT_FOUND` —— 该字段不表示草稿里有没有包） |
| 1.30.1 | 2026-11-04 | **提示更安静**：Toast 默认时长 3s→2s；同一条操作不再叠两条（清理重复的进度条 600ms 后才出现、结束即收）；普通 info 同时最多一条；卡片宽度收紧到 20rem（长文案 403→320px）。另修：清理旧会话子菜单被挤成竖排、确认框按钮在窄屏出屏、引导 CTA 不可见、320px 顶栏溢出、搜索结果「匹配会话」计数歧义。 | **已上架**（2026-11-04 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.30.1` → publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-11-12 公开页实证 `Version 1.30.1` / `Updated November 4, 2026`** ⇒ 线上已发布 = 1.30.1） |
| 1.30.0 | 2026-11-04 | **清理旧会话**：右上角菜单新增六档批删（一个月 / 三个月 / 六个月 / 一年 / 保留锁定 / 含锁定），每档现场显示会删几个会话；确认框列出会话名、标签页数与「保存时间未知按导入时间算」，锁定的会话默认保留；删除仍不可撤销。**搜索结果卡懒渲染**：远端结果卡只留等高占位，搜索态 DOM 大幅下降；顺带删除从未接线的分片渲染死代码。 | **已上架**（2026-11-04 upload 回包 `uploadState: SUCCESS` → publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-11-04 公开页实证 `Version 1.30.0`** ⇒ 当时的线上版本 = 1.30.0） |
| 1.29.2 | 2026-11-02 | **顶栏顺序：骰子排第一**。按钮按重要度重排：骰子 → 清理重复 → 布局切换 → 主题。顺带修三处：①「在新窗口恢复」现在真的把新窗口带到眼前（以前新窗口开在**后台**，看起来像没反应）；② 骰子只从列表里**看得见的那一批**里抽（以前可能抽到第 200 条之后、屏幕上根本没有的记录）；③ 自带 WebDAV 云盘在「同一会话新旧两份并存」时，不再误报同步失败 / 删除没落盘。 | **已上架**（2026-11-02 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.2` → publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-11-02 稍后公开页实证 `Version 1.29.2` / `Updated November 1, 2026` ⇒ 线上已发布 = 1.29.2**）。⚠️ **商店文案与截图仍是 1.28.7 那一套**（线上仍在承诺已下线的「撤销」，且没有「随机打开」）；2026-11-02 实测 `store-listing-audit.mjs` = **4 处违规**；审核已放行、编辑锁已解除 ⇒ **现在可以换**（人工粘贴，无 API 通道），贴完删掉 `tests/fixtures/store-listing-live-baseline.json`。⚠️ `0 处问题` 不等于「新功能被写进了文案」—— 判据不认识骰子。⚠️ 云端 402 已于 2026-11-02 探活确认解除 |
| 1.29.1 | 2026-10-30 | **随机打开**：顶栏多了一颗**骰子**按钮 —— 从当前列表里抽一条标签页打开。搜索过、或按域名/时间筛过，就只在筛出来的那批里抽；抽中那条照常开在当前窗口，并从会话里移除（和点开单个标签完全一样，同样不可恢复）。锁定会话里的标签、当前设备打不开的地址不参与抽取；抽不到会说一声，不会点了没反应。 | **已上架**（2026-10-30 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.1` → publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-11-02 公开页实证 `Version 1.29.1` / `Updated October 29, 2026` ⇒ 线上已发布 = 1.29.1**）。⚠️ **商店文案与截图仍是 1.28.7 那一套**（线上仍在承诺已下线的「撤销」，且没有「随机打开」）；2026-11-02 复核：审核期已结束、listing 编辑锁已解除 ⇒ **现在可以换**，人工粘 1.29.1 文案 + 2026-10-30 重拍的截图，贴完删掉 `tests/fixtures/store-listing-live-baseline.json`。⚠️ `0 处问题` 不等于「新功能被写进了文案」—— 判据不认识骰子。⚠️ 云端 402 仍需项目所有者解封。 |
| 1.29.0 | 2026-10-26 | **提示不再杵在屏幕正中间，撤销提示整个删掉**。① 提示条回到**右上角** —— 以前杵在正中间，挡着你正在看的东西。② **恢复之后不再冒那条带「撤销」按钮的提示**：恢复时标签**已经开在浏览器里**了，结果界面自己会说明，那个「撤销」纯属噪音。③ 因此「恢复 / 点开」这一步**不可恢复**（本产品没有回收站）—— 这一点现在写在按钮的悬停提示上；想反复用的会话，**先锁定它**，锁定的会话恢复后仍留在列表里。④ 失败**仍然出声**：有几个标签打不开、删除没成功，照旧明说。⑤ **点扩展图标一定会打开标签管理器**：这一窗有能存的标签就先存下并关掉，没有就直接打开管理器 —— 以前「一个都没存下」就只弹一条错误、什么也不做，点完像没点。 | **已上架**（2026-10-26 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.29.0` → publish 回包 `{"status":["OK"]}` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-10-26 稍后公开页实证 `Version 1.29.0` / `Updated October 26, 2026` ⇒ 线上已发布 = 1.29.0**）。⚠️ **商店文案与截图仍是 1.28.7 那一套**（线上描述 9,318 字、仍在承诺**已下线**的「撤销」⇒ 线上在说假话）⇒ **必须人工换掉**（文案没有 API 通道，纯文本见文件头）；这笔欠账已记进 `tests/fixtures/store-listing-live-baseline.json` ⇒ 贴完**把基线文件删掉**，守卫自动升级成「线上必须零违规」。⚠️ 云端 402 仍需项目所有者解封，见文件头） |
| 1.28.7 | 2026-10-25 | **从别的工具导进来的旧会话，不再被说成「刚保存的」**：这类文件里本来就没有「什么时候保存的」这个信息，导入后以前一律显示成「今天」，还霸占着列表最上面。现在卡片上写「导入 · …」—— 只说我们真知道的那件事（什么时候进到这台机器）；按「保存时间」筛选时，它们单独落在「时间未知」里，不会混进「24 小时内」把你找的东西挤掉。顺带：两条提示同时冒出来时，上面那条不再被下面那条盖掉半截 —— 以前那句「保存时间未知」的说明读不到结尾。**新会话的名字默认改成「保存那一刻」**（如 `2026-10-25 14:30`）—— 以前插件会替你猜名字（按出现最多的域名、或拿页面标题当名字），猜错了你得自己去改；现在**一律**用保存时刻，想怎么叫点一下标题就改。 | **已上架**（2026-10-25 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.28.7` → publish 回包 `status:["OK"]` → 再发一次 publish 得到 400「in review」自证在审核队列；**2026-10-26 公开页实证 `Version 1.28.7` ⇒ 线上已发布 = 1.28.7**，且线上描述跑判据零违规 ⇒ 手抄文案的欠账账本已删。本次同时人工换掉商店文案与截图，见文件头。⚠️ 云端 402 未解 + Supabase 迁移未执行，均需项目所有者动手） |
| 1.28.5 | 2026-10-25 | **恢复后的提示不再张冠李戴**：点「在当前窗口打开」，提示就写「已在当前窗口打开 N 个标签页」；点「在新窗口恢复」，才写「已在新窗口打开」。以前不管点哪一颗，提示都写「新窗口」—— 标签明明加在眼前，提示却说到了别处。 | **已上架**（2026-10-25 upload 回包 `uploadState: SUCCESS` → 草稿 `crxVersion: 1.28.5` → publish 回包 `status:["OK"]`；再发一次 publish 得到 400「You may not edit or publish an item that is in review」自证在审核队列；2026-10-25 晚公开页实证 `Version 1.28.5` ⇒ 线上已发布 = 1.28.5。⚠️ 云端 402 仍需项目所有者解封，见文件头与「Known Issues」） |
| 1.28.4 | 2026-10-25 | **两颗「打开」按钮不再长得一样**：卡头上「在当前窗口打开」和「在新窗口恢复」换了个位置，图标也分开了 —— 一个是留在框里的一支箭头，一个是箭头从框里伸出去。以前这两颗几乎一样，常常点错；现在常用的那颗排在最前面，也更醒目。 | **已上架**（2026-10-25 提交审核，商店回包 `status:["OK"]`；2026-10-25 晚公开页实证 `Version 1.28.4` ⇒ 线上已发布 = 1.28.4。⚠️ 云端 402 仍需项目所有者解封，见文件头与「Known Issues」） |
| 1.28.3 | 2026-10-24 | **一屏能看到的标签更多了**：会话里的标签行从 58px 收到 37px，同一块地方能多看三分之一的标签；点一行里任意位置都能打开它，不用非得点中标题文字；会话标题那一行也从 53–61px 收到 41px，不再是一条厚重的横带。 | **已上架**（2026-10-24 提交审核，商店回包 `status:["OK"]`；2026-10-25 公开页实证 `Version 1.28.3 / Updated October 24, 2026` ⇒ 线上已发布 = 1.28.3。⚠️ 云端 402 仍需项目所有者解封，见文件头与「Known Issues」） |
| 1.28.2 | 2026-10-24 | **鼠标悬停的提示条恢复正常**：之前提示语被挤成「一个汉字一行」的竖条，现在一行一行正常显示，窄窗口下也不会被挤出屏幕。 | **未上架**（2026-10-24 由 1.28.3 取代；从未上传商店） |
| 1.28.1 | 2026-10-24 | **双栏布局不再「一高一矮、中间一大块空白」**：两栏各自从上往下排，卡片不再两两配对；左右两栏的高度也尽量齐平。 | **未上架**（2026-10-24 由 1.28.3 取代；从未上传商店） |
| 1.28.0 | 2026-10-24 | **界面回到你熟悉的那个样子**：顶栏的两颗图标按钮回来了、会话卡头不再抢眼、标签行右侧重新显示域名、引导页回到原来的配色。1.27.0 的同步与数据安全修复**一条没退**。 | **未上架**（2026-10-24 由 1.28.3 取代；从未上传商店） |
| 1.27.0 | 2026-10-23 | **云端同步不再「越用越费流量」：只有真正变了的会话才会被下载，每条会话的体积也小了八成；删除不再可能被另一台设备的离线编辑撤销**。下面是用户能感知到的变化。 | **未上架**（上传被「1.26.1 审核中」挡下；2026-10-24 由公开页确认线上从 1.26.0 直接跳到 1.26.1 ⇒ 本版从未发布，**被 1.28.x 取代**。下面的详细清单仍然有效 —— 1.28.x 完整包含它） |
| 1.26.1 | 2026-10-23 | **云端临时不可用时，你不会被误登出；弹窗第一屏更快、更准，少了一圈莫名其妙的蓝框**。下面是用户能感知到的变化。 | **已提审**（2026-10-23 提交审核，回包 `status: ["OK"]`、`crxVersion` → 1.26.1；公开页此刻仍是 1.26.0 ⇒ 审核队列中；⚠️ 上架前需先解封云端 + 人工粘商店文案，见文件头） |
| 1.26.0 | 2026-10-22 | **一次由五位专家各自独立挑刺后的收口：给最高频的那两个「不可逆」动作配上一条退路，堵上一处**跨账号的数据串号**，并把若干处「界面在说谎」改成说实话**。下面是用户能感知到的变化。 | **已上架**（2026-10-23 过审并从公开页确认 `Version 1.26.0`；商店**文案**仍需人工粘贴，见文件头） |
| 1.25.1 | 2026-10-21 | **设置页的三个真实缺口 + 同步的数据安全收口 + 五处「文档说错、代码做的是另一回事」**。下面是用户能感知到的变化。 | **已上架**（2026-10-21 提交审核；2026-10-20 公开页显示 `Version 1.25.1 / Updated October 20, 2026` ⇒ 已过审并发布为线上当前版本） |
| 1.25.0 | 2026-10-19 | **一次覆盖四个维度的深度体检收口：功能与数据安全、信息架构、视觉与主题、文案与承诺**。下面是用户能感知到的变化。 | **未提审（内容已并入 1.25.1 一并提交）** |

**1.28.7 的详细清单**（对应上表那一行 —— 1.28.7 **已上架**，2026-10-26 公开页 `Version 1.28.7`）：

**① 从别的工具导进来的旧会话，不再被说成「刚保存的」** —— OneTab 这类文件里**本来就没有**「什么时候保存的」这个信息（社区标准就是「网址 + 标题」，没有时间戳）。以前导入后一律显示成「今天」，还霸占着「最近保存」排序的最上面 —— 你打开插件先看到的是一屏几年前的旧东西，按「24 小时内」找也全是它们。现在这些会话的时间位写「**导入 · …**」：它只说我们真知道的那件事（什么时候进到这台机器），不替一个我们根本不知道的时间编一个值。同一批导入的会话之间仍按你在原文件里排的顺序排列。

**② 按「保存时间」找的时候，它们单独落在一个桶里** —— 「保存时间」筛选里多了一个「**时间未知**」。这些会话不进「24 小时内」「7 天内」「30 天内」任何一个桶（说它「24 小时内」是假的），但也不会被时间筛选悄悄藏起来 —— 选「时间未知」就能一次把它们全部捞出来。

**③ 导入的那一瞬间就会告诉你这件事** —— 从 OneTab 导入时会说明「OneTab 不带时间戳，这些会话的保存时间未知，列表里显示为「导入 · …」，按保存时间筛选时只出现在「时间未知」里」。你看到卡片上那个说法时，就知道它是什么意思。

**④ 两条提示同时出现时，上面那条不再被盖掉半截** —— 以前每条提示的**位置**是按「一条提示大概这么高」写死的，所以下面那条只要比这高（导入时那句格式说明就有好几行），它就会伸进上面那条的底部 ⇒ 上面那条的**后半句读不到** —— 上面刚告诉你的那件事，恰恰看不见。现在每条提示按**自己实际有多高**来排 ⇒ 谁也盖不住谁。

**⑤ 新会话的名字默认改成「保存那一刻」** —— 以前插件会替你猜名字：这批标签里哪个网站出现得最多，就用它当名字；取不到网站就拿页面的标题当名字。猜得准的时候确实省事，猜不准的时候那个错名字就**钉在卡片上**了 —— 你得自己去改，而且它会一直错到你改为止。现在默认名就是**保存那一刻**（如 `2026-10-25 14:30`）—— 一个**不会说谎**的名字，**没有例外**（哪怕这批标签全都来自同一个网站，名字也还是保存那一刻）。想要好记的名字，点一下卡片标题就能改。（站点身份并没有丢 —— 每个标签的域名在标签行右侧本来就写着。⚠️ OneTab 文本导入仍按「取最多的域名」命名 —— 导入出来的名字必须**可复现**：同一份文件导两次要算出同一个名字，否则判重失效、会多出一整份副本。）

**1.28.5 的详细清单**（对应上表那一行 —— 1.28.5 已上架，公开页 `Version 1.28.5`）：

**① 恢复后的提示会说清标签开在了哪个窗口** —— 点卡头上那颗「在当前窗口打开整个会话」，标签是加到**眼前这个窗口**的，提示也会这么写「已在当前窗口打开 N 个标签页」；点「在新窗口恢复整个会话」，才提示「已在新窗口打开 N 个标签页」。以前不管点哪一颗，提示都写「新窗口」—— 标签明明加在眼前，提示却说到了别处，你只能自己回头数一遍标签才敢确定。

**1.28.4 的详细清单**（对应上表那一行 —— 1.28.4 已上架，公开页 `Version 1.28.4`）：

**① 两颗「打开」按钮不再长得一样** —— 卡头上的「在当前窗口打开整个会话」和「在新窗口恢复整个会话」以前几乎长得一样，窗口小一点就分不清，常常点错。现在它们换了位置（常用的「在当前窗口打开」排在最前面），两个图标也分开了：一个是一支留在框里、指向右边的箭头；另一个是箭头从框里伸出去。常用的那颗还会更醒目一点。

**② 窄屏下常用的那颗仍留在卡头上** —— 窗口窄的时候，收进「更多」菜单的正是常用的那个入口，想用得先展开菜单。现在「在当前窗口打开」一直摆在卡头上，另一个收进「更多」。

**1.28.3 的详细清单**（对应上表那一行 —— 1.28.3 已上架，内容**完整包含在后续版本里**）：

**① 一屏能看到的标签更多了** —— 会话里的每一条标签从 54px 高收到 37px（行距从 58px 收到 37px）。以前一行 13px 的标题要占掉将近 60px 的位置，一屏只装得下十来条；现在同样的位置能多看三成左右 —— 你翻「我之前做过什么」这份清单时，要扫的行数少了三分之一。

**② 整行都能点开** —— 以前只有标题那一行文字能点，行里的空白处点了没反应；现在整条标签行都是可点的（域名的位置、右边的空白处也一样）。

**③ 锁定的会话不再比别处矮一截** —— 以前锁定会话里没有删除按钮，那几行会比同一张卡里其它行矮 10px；现在一样高。

**④ 六套主题一样紧凑** —— 以前各主题的行高各不相同（有 54px、有 58px），其中三套主题的行之间还没有分隔线；现在统一 37px 一行，分隔线也都在。

**⑤ 会话标题那一行不再是一块厚重的横带** —— 「工作台 · 同步架构评审」那一行（会话名 + 标签数 + 时间 + 5 个按钮）以前要占 53–61px，比下面每一条标签都高出一大截，看起来像堵墙。现在收到 41px —— **只比一条标签高一点点**（41 vs 37），区分靠的是它自己的底色和更大的标题字，不是厚度。按钮的点击区域一点没缩水（还是 36px 的方块）。

**1.28.2 的详细清单**（对应上表那一行 —— 1.28.2 未上架，内容**完整包含在 1.28.3 里**）：

**① 悬停提示条恢复正常** —— 之前鼠标停在按钮上时，弹出来的那行说明被压成了**一个汉字一行**的窄条（顶栏那颗按钮的提示只有 26px 宽、118px 高），几乎没法读。现在按文字本身应有的宽度显示：短的说明一行读完，长的说明正常折成几行；窗口很窄时也不会被挤出屏幕。

**1.28.1 的详细清单**（对应上表那一行 —— 1.28.1 未上架，内容**完整包含在 1.28.3 里**）：

**① 双栏不再「一高一矮」** —— 上一版为了让你选的排序在键盘/读屏里也严格成立，把会话卡改成逐行摆。代价是同一行里两张卡一高一矮，**矮的那张下面必然空出一大块**（实测每行 174px）。现在改成**两栏各自从上往下排**：卡片不再两两配对，中间不再有洞。排序照样成立 —— 先读完左栏再读右栏，顺序就是你选的那个。

**② 两栏高度尽量齐平** —— 分栏点取「两栏总高度最接近」的那个位置，而不是「前一半 / 后一半」对半分。一张大卡配三张小卡这种形状，对半分会让一栏比另一栏矮一半，现在不会。

**1.28.0 的详细清单**（对应上表那一行 —— 1.28.0 未上架，内容**完整包含在 1.28.3 里**）：

**① 界面回到 1.25.1 的样子** —— 上一版（1.26.0）顺手把界面的很多细节改了：顶栏少了「切换布局」「清理重复标签」两颗按钮、搜索框被撑宽，会话卡头多了一枚网站图标、标签行的域名从行尾挪到了标题后面，筛选区变成了一排 chip，引导页也换了一套配色。这一版把这些**看起来与点起来的样子**都退回去了：顶栏那两颗按钮回来、卡头干净了、**标签行的域名回到右侧**、筛选区回到字段栅格、引导页回到原来的彩虹描边与紫蓝主按钮。

**② 上一版的同步与数据安全修复一条没退** —— 「点扩展图标 = 保存当前窗口并关闭」、撤销回执、删除确认、锁定会话的删除豁免、跨设备删除告知、首次读取闸门、只下载真正变了的会话（省流量）……全部保留。**这一版退的只是长相，不是修复。**

**③ 两处刻意保留的不同（都是为了看得清）** —— ① 引导页的主按钮紫色**加深了一点**：原来那个紫压白字只有 3.66:1，低于无障碍标准要求的 4.5:1，现在是 5.37:1，观感几乎一样。② 卡片头与标签行里的图标按钮**仍然是 36px 的点击区域**（原来是 22px，手指很难点准）；标签行不再因为它变高（见 1.28.3）。

**④ 一处说明文字跟着改准了** —— 设置页「显示网站图标」的说明原本写着「会话卡片头上」也会显示图标；卡头那枚既然退回了，这半句就删掉了 —— 说明必须和界面一致。

**1.27.0 的详细清单**（对应上表那一行 —— 1.27.0 未上架，但它的内容**完整包含在 1.28.x 里**）：

**① 云端同步不再「越用越费流量」** —— 此前每次同步都会把**整个云端库**重新下载一遍（哪怕一条都没变），而且后台每 10 分钟就会跑一轮。库越大、用的设备越多，流量涨得越快 —— 慢的话说不出所以然，快的那个会直接把服务端的流量配额用光、导致**整个云端服务被停用**（不只是你这台设备受影响）。现在改成：先只拉一份很小的「目录」，比一比哪些真的变了，**只下载变了的那几条**。你感觉到的差别是：同步更快了，云端流量也不再随着会话数量一路往上跑。

**② 每条会话在云端小了八成** —— 每条会话里的标签信息在上传前会先压缩再加密，一条约 5 KB ⇒ 约 0.6 KB。同样的会话列表，下载量降到原来的五分之一左右。

**③ 旧版本可能暂时「读不出」某些云端会话** —— ①和②都改动了会话在云端的存放方式，所以 **1.27.0 之前的老版本读不了新版本写上去的会话**。这种情况界面上会**明确告诉你**「这一条云端会话读不出来」并把它单独列出来（不会当作空会话、更不会偷偷删掉你的数据），而**云端那份和你这台设备上的那份都还在**，升级到 1.27.0 之后就正常了。⇒ **请把其它设备也升级到 1.27.0 或更新版本**；老版本还会继续消耗云端流量。

**④ 删除不再可能被另一台设备的离线编辑撤销** —— 此前一台设备删掉某个会话时，如果**另一台设备正好在离线期间改过它**，两边各用各的计数器编号、比大小等于掷硬币 ⇒ 有**一半概率**这次删除被悄悄撤销：你在自己这边看到「删掉了」，下一轮同步那条会话**又回来了**，而且回来的还是对方改过的版本（你那份内容被顶掉）。现在改成**删除优先**：云端的「已删除」标记一律赢，对方离线期间改过也一样会被删除。代价说在明处：**对方那份离线编辑也一起没了**（不合并、不留副本）—— 删除确认框现在会直接告诉你这一层。删除**仍然没有回收站**、不可恢复，删完请等一轮同步完成，再确认另一台设备上的那条也确实没了。

**⑤ 自带存储（WebDAV）的加密口令，从「一个字符也接受」变成有门槛** —— 此前这个口令**只要不是空的就行**（`a` 也算数）。而它恰恰是这层加密里**唯一**由你决定的变量：云盘服务商手里有 salt（明文写在目录清单里）和密文文件，**他可以离线一个个试你的口令**。口令越短，试完越快 —— 4 位数在普通机器上两三个小时就穷举完了。现在新建一个加密库时，口令**至少要 12 位**，且不能是常见口令、纯重复、连续字符或键盘上的一排（`123456` / `aaaaaaaaaaaa` / `abcdefghijkl` / `qwertyuiopas` 这类一律不行）。口令框旁边会实时显示强度（太弱 / 够用 / 很强）并说明为什么不行。另外补上了一直没写清的边界：**加密挡的是「离线」**（拿到你云盘副本的人看不到会话名与网址），**不挡「运行时」**（已经装在你浏览器里的恶意扩展、或有人看着你输入口令，都不受它保护）。**已经加密过的库不受影响** —— 你原来那个口令哪怕很短也照常能用，不会被要求改掉（否则「加密更安全」就变成了「再也连不上自己的云盘」）。

**⑥ 点扩展图标重新变成「保存当前窗口并关闭」** —— 1.26.0 起，工具栏图标被改成了「只打开会话管理器」；**1.27.0 改回旧行为**：点一下图标，当前窗口的标签就被存成一个会话**并关掉它们**，屏幕立刻干净，随后打开的就是你刚存的那一批。1.26.0 之所以改，是因为在**只开一个 Chrome** 的时候，「点图标看看」很容易被误当成「把这一窗收起来」；但当你**同时开着两个 Chrome**（一个日常、一个工作）时，改成「只打开管理器」反而让图标「点了像没点」—— 动作发生在你点的那一边，结果却可能出现在另一个窗口。现在点图标收起的**永远是你点的那一个窗口**，不会串到别处去。⚠️ 也就是说：**点图标会关掉当前窗口的标签**，只想「打开会话管理器看看」的话，请**右键**扩展图标 →「打开标签管理器」。
---

**1.26.1 的详细清单**（对应上表那一行）：

**① 云端临时不可用时，你不会再被误登出** —— 此前只要云端出了状况（配额被限、网络抖动、服务端维护），扩展就会把它当成「你的凭证失效」⇒ **把你登出**，会话列表整个变成「登录 TapStack 云端」，而**你本机的会话一个都没丢**。现在这种情况会如实告诉你：「云端暂时不可用，本轮没有上传成功：你的本地会话一个都没有丢，这不是你的操作或数据的问题」，你的登录状态保持不变，云端恢复后会自动补传。

**② 「暂时核不到你的账号」不再被说成「未登录」** —— 扩展判不出账号状态时，此前一律显示「未登录」，把你引去重新登录一遍（而你的账号其实没问题，登录也不会成功）。现在这两种情况是分开说的：「核不到」会告诉你这是服务端的状况，「确实没登录」才会请你登录。

**③ 下载前的那一步核验不再让人干等** —— 此前下载云端内容前要核对一次账号，最坏情况下要等 45 秒，比整个同步流程的 30 秒上限还长 ⇒ 界面就那么卡着。现在最多等 5 秒；核不到就如实说核不到，不会假装在忙。

**④ 弹窗第一屏不再有那圈莫名其妙的蓝框** —— 用键盘 Tab 进弹窗时，标题上会套着一圈 2px 的蓝框，而那个标题是键盘用户**根本 Tab 不到**的（焦点环画在了够不着的地方）。现在这圈框画在该画的地方。

**⑤ 第一屏看到的状态更准了** —— 弹窗刚打开的那一两秒，此前可能先把「未登录」亮出来（明明已经登录着）。现在第一屏显示的是真实状态。

---

**1.26.0 的详细清单**（对应上表那一行）：

**① 「恢复」不再是一去不回**：点开一个标签、或恢复一个会话之后，屏幕上会出现一条带「撤销」按钮的提示，几秒内点一下，那条记录就回到**原来的位置** —— 位置也对，不会被追加到末尾。这两种「从列表移除」现在都有退路了。锁定的会话从不被移除，所以它恢复时不会出现「撤销」（那个按钮按了也不会有变化，不该给你看）。撤销**同时**会撤回「让别的设备也删掉它」的那一步，所以不会出现「本机撤销了、别的设备上却没了」。

**② 锁定会话点开一个标签时，此前会在失败时谎报成功** —— 浏览器其实没打开，界面却说「已打开该标签页」。现在只有在确实打开时才这么报；打不开会明说「打开失败，标签仍保留在会话中」，而且**立刻**就能再点一次（此前要等上一段冷却时间）。

**③ 搜索页此前恢复会话、点开标签都一声不吭** —— 窗口开了、会话卡从列表消失、屏幕上什么都不动。现在两个界面用同一套说法：恢复了几个、记录去哪了，都告诉你。

**④ 「覆盖下载」此前可能一次清掉你本机一大批会话** —— 云端只剩一条、而你本机有五十条时，一次覆盖会把那四十九条**物理清掉**（没有回收站、没有撤销），界面却报「同步成功」。现在这种情况会被拦下来，并且**如实告诉你**：「这次覆盖会清掉过多本机会话，已中止以免误删（你的本地数据没有变化）。」

**⑤ 换账号之后，上一个账号的会话不会再被推进新账号** —— 此前退出账号 A、再登录账号 B 时，本机残留的 A 的会话会原样留在列表里，下一次上传就会**用 B 的账号、用 B 的密钥**把 A 的会话写进 B 的云端空间，全程**零提示**。现在每组会话都记着它属于哪个账号，上传前逐条核对：不属于当前账号的会话**不会**被上传；本机也会明确告诉你「本机还有 N 个会话属于上一个账号，不会被上传到当前账号」（**本机数据仍然在**，登录上一个账号就能接着用）。退出登录**不会**删掉你本机的会话。

**⑥ 会话列表现在可以排序**：筛选区多了一个「排序方式」下拉 —— 最近保存 / 最近活动 / 名称 / 会话大小（标签数）。默认仍是「最近保存」，与此前完全一样，升级后你看到的顺序一个都不会变。

**⑦ 筛选面板跟主题了** —— 此前它是整个界面上唯一一块不随主题换颜色的地方，在窄窗口里还会吃掉近两百像素的宽度、把第一张会话卡整个挤到折叠线以下。现在它跟着主题走，窄屏下也不再占那么多地方。

**⑧ 卡片头与标签行更好点了**：卡片头上几颗按钮的命中区此前只有 24×24 / 28×28（低于无障碍标准，也低于这个产品自己定的 36×36），标签行的删除按钮只有 22×22 —— 现在统一放大了。卡片头此前用浏览器自带的悬浮提示（要等约一秒、触屏上永远不出现），现在换成产品自己的提示条（300 毫秒出现、触屏也能点出来）。

**⑨ 主题的对比度实测并修正**：288 组配色里有 3 处硬失败（最要紧的是「恢复」按钮在 Claude 浅色主题下几乎看不见），奶油浅色主题的数量徽章是白字压在琥珀色上，只有 3.19:1（标准要求 4.5）。现在都改到看得清。

**⑩ 默认会话名此前在「本机地址 / 内网地址」场景下退化成「标签组 10月22日 15:30」** —— 于是攒到二十个会话，列表又是一列分不清的时间戳。现在按主机名命名（`localhost:3000` → `localhost:3000`），实在取不到才回落时间戳。（⚠️ **1.28.7 又改了这条规则**：默认名**一律**是「保存那一刻」，名字里不再出现任何域名 —— 见 1.28.7 的 ⑤。）

**⑪ 首次引导此前有三个真问题**：① 第 4 步「恢复整个会话」的聚光灯在**全新安装**时整个消失（那一页正好是最该被看到的）；② 引导让你「通过右上角菜单登录」，而设置页**没有右上角菜单**；③ 保存失败在窄屏下完全看不见（提示被样式藏了）。现在都修了。

**⑫ 清理重复标签的确认框此前拿着可能过期的数字问你** —— 界面上的会话数可能是几分钟前的，而真正要删的是别的。现在先读真实数据再报数；读不到就**直接取消清理**并说明，而不是拿着一个可能错的数字问你「确定要删 N 条吗」。

**⑬ 点扩展图标此前会零确认地关掉你当前的窗口** —— 1.26.0 起改成**只打开会话管理器**，不动你正在用的标签页。⚠️ **1.27.0 又把它改回了「保存并关闭」**（多开 Chrome 时旧交互才顺手），见 1.27.0 的 ⑥。

**⑭ 排序、命名、筛选、退出登录等一批界面细节**：会话卡的标题现在有自己的提示条（此前是浏览器自带的、触屏永远不出现）；锁定与解锁会说明「解锁后恢复即从列表移除」这类后果，而不是干巴巴地显示「已锁定」；退出登录会明确告诉你成没成。

**⑮ 文档与隐私说明此前有几处与实际行为对不上**，这一版一并改正：商店页与隐私政策现在**区分「删除」与「从列表移除」** —— 删除是永久的、没有回收站、没有撤销；恢复/点开那种移除才有「撤销」。「定时自动拉取默认关闭」这件事不再被写成默认开；权限表里会话数据的存储位置改对了（IndexedDB，不是 chrome.storage）；隐私政策补上了「自带存储」那一节。

**⑯ 三处「文档在教一个不成立的预期」**，这一版一并订正：① 此前说「两台设备同时编辑同一个会话时**以最后保存的一方为准**」—— 实际胜负由**操作印记**（序号 + 设备编号）决定，而两台设备的序号来自各自独立的计数器，**先保存的那台也可能赢**；赢的一方整组覆盖另一方，败方新增的标签会丢，且没有任何提示。② 此前说「导入的会话也**按内容命名**（和保存时同一套规则）」—— 实际是**导回本扩展导出的 JSON 备份时保留文件里的会话名**（一个字都不改），只有 **OneTab 文本**导入才按域名命名（那个格式本身不带会话名）；**OneTab 导入的会话也不带锁定状态**，想防误删需要重新锁定一次。③ 此前删除确认框只说「其他设备将同步删除」，而**一台设备删除、另一台在离线期间同时改了它时，删除可能被撤销**（胜负同样由印记决定）—— 商店页与 README 当时把这一档如实写了出来，并告诉你：删完请等一轮同步完成，再确认另一台设备上的那条也确实没了。（⚠️ **该结论已被 1.27.0 推翻**：删除现在一律生效，见 1.27.0 的 ④。）同步**不会**提示「刚才两边撞车了」，界面上看不到冲突提示。

**⑰ 打开会话管理器更快了** —— 此前每次打开，扩展都要顺带把一整套云端组件（约 75KB）下载下来，而你点开它只是想看**本机的会话列表**：这跟你要干的事毫无关系，却每次都要付一遍。现在这一步挪到后台去了，打开时不再有它。

**1.25.1 的详细清单**（对应上表那一行）：

**设置页的三个真实缺口**：① 设置页此前**没有任何回到会话列表的入口** —— 它是独立标签页，从扩展详情页进来时浏览器的「后退」常常根本不管用，改完设置只能卡在这个页面里、自己去开新标签。现在页首加了「回到 TapStack」：管理页已经开着就切过去，没开着才新开一个。② 设置页此前让未登录的用户「去右上角菜单登录」—— 而设置页**没有右上角菜单**，也没有任何登录入口，于是默认的云端用户永远开不了自动同步、也不知道为什么。现在设置页自己就有「登录 / 注册」按钮；用自带存储（WebDAV）的用户看不到这一块 —— TapStack 账号对他本来就没意义。③ 「自带存储配置」此前默认展开，那是设置页里最长的一块表单（地址、账号、应用密码、加密口令、测试连接、保存、清除配置），而绝大多数人用的是默认云端、永远不碰它 —— 现在默认收起，首屏留给真正要设的东西，随时可以点开。已经配好云盘、或正在用自带存储的人不受影响。 **④ 自带存储（WebDAV）此前有一处「同步恢复不了」的死结**：当云端的会话索引文件丢失时，产品会去云盘目录里把会话一个个捞回来重建索引 —— 但判断「哪些条目是文件夹、哪些是文件」的规则太严，只认一种最简写法；而真实云盘服务返回的写法都多带了几个属性，于是**每一个文件夹都被当成了文件**，结果是重建索引一步都走不通，用户的云端会话一直回不来。现在这条规则按真实服务端的写法修正。 **⑤ 首次引导此前有三个真问题**：① **有些用户永远看不到首次引导** —— 装完扩展当天没打开过、第二天商店就推了新版本的话，「刚安装」这个记录会被「升级」覆盖掉，于是引导就不出现了 —— 而引导里讲的正是保存、搜索、恢复、跨设备同步这四件核心操作；② **判据本身写错了** —— 代码说「大版本变化才提示」，实际比的是「次版本号」，而且用户从新版降级到旧版时反而会弹一遍「新功能介绍」；③ **引导被跳过后就回不去，而且它会自己回来** —— 「已看过」这个状态被记下来了却从来没人读，所以扩展每次重新加载都会再把引导请出来一遍，用户跳过了也没用。现在引导看完（或跳过）之后就真的不再打扰，同时在右上角菜单里加了「使用引导」，随时可以重看同一份说明。 **⑥ 同步的数据安全收口（本版最要紧的一组，全部围绕「我的数据会不会没了」）**：① **「覆盖下载」此前会静默删掉你本机的那一份** —— 云端有些会话因为内容读不出来（内容损坏、链接不安全、被网关截断）这一轮拿不下来，而「覆盖」的语义是「云端说了算」，于是那几组在你本机的那一份被直接清掉、界面却报「同步成功」；从 1.22.0 起删除是物理清除、没有回收站，一次覆盖下载就足以永久清掉只存在你本机的那一份。现在这种情况本机那份会被保住，而且界面会**如实告诉你**「云端有 N 个会话这轮读取不出来，它在云端的那份原样保留」——「读不出来」不是「失败」（重试也不会变好），所以这里给的是提示而不是报错。② **覆盖上传此前会连带删掉云端那些「你这台设备读不出来」的会话** —— 那几组如果只存在于云端（别的设备写的、或者你的设备解不开），覆盖上传会把它们一起清掉、再也回不来。现在这类行会被跳过不动，界面也会**预告**会保住几份，让你按下确认前就知道结果。③ **删除广播的胜负此前由设备编号的字典序决定**（自带存储）—— 两边撞号后「谁赢」就跟真实的先后顺序无关了：编号靠后的那台它的删除永远赢，靠前的那台它的删除永远输 —— 后者那一组会在别的设备上**复活**（你明明删了，它又回来了）。现在胜负回到因果顺序上。④ **本机残留的老版本删除记录此前会丢掉删除意图** —— 那几组在别的设备上还活着（你早就删了，它又回来了）。现在本机在剥掉它们之前先把删除意图广播出去。 **⑦ 隐私说明此前有几处与实际行为不符**（这一条关系到你在审核时看到什么）：① **商店页链接的那份隐私政策此前停在三周前** —— 上面写的还是「会话数据存在浏览器存储里」，还列着一个**已经不再申请**的权限，而且**完全没有**「自带存储」那一节（包括它怎么加密、你的云盘能看到什么）。现在已更正并重新发布，线上与文档一致。② **「自带存储」此前没被写进隐私政策的收集范围** —— 用它的用户即使没有 TapStack 账号，数据也会离开设备（只是离开的方向是他自己的云盘）。现在写清了。③ **你的界面偏好会被同步**（主题、布局、删除前确认等）此前没写 —— 现在写清了，并说清哪三项**始终以本机为准**、不会跟着走。④ **用自带存储时，你的云盘能看到什么，此前说少了**：目录清单里还有每个会话的 id、最后修改时间、是否已删除，以及一个含设备编号的标记；每个会话文件本身也带一个明文头部。会话名称与网址仍**不在**清单里。⑤ **「保存会关掉标签」这件事，右键菜单说明里此前一个字都没提** —— 现在每个菜单项都写明了。⑥ **通知此前写得像默认就开** —— 实际上它默认是关的（在设置里打开），而且**失败提示始终会通知**（失败不能静默）。⑦ **「保存后 1.5 秒上云」这个说法不准确** —— 1.5 秒是扩展还在运行时的情况；浏览器把扩展挂起时，兜底机制受浏览器规定的 30 秒最小延迟约束。 **⑧ 其它**：修掉了「后台进程一启动就崩、整个扩展没反应」这一类只能真机复现的缺陷的排查路径；一条没人调用的旧保存通道已收敛（此前会在磁盘上留下同 id 的两份会话）。**⑨ 上面那句「拖走最后一条标签会先确认」此前也是错的** —— 实际是**不确认、直接生效**，而那个被搬空的会话会随之消失（拖拽即剪切，不额外拦你）；而「单条标签删除」恰好相反：它**会让整个会话消失时会先确认**。两句此前被写成了同一条，现已分开说明。**⑩ 上面那句「不保存本地文件」此前是错的** —— 实际行为是**照常保存**（本地文件是用户保存时确实打得开的真实地址，丢掉就等于「保存不完整」），而且这类地址里含有你电脑上的文件夹路径与用户名，会随同步一起上传。现已改成如实说明：内部页面一律不保存，本地文件会存下来、但换台设备不一定打得开。**⑪ 「取不到域名就退回时间戳」这条承诺此前只在 IPv4 上兑现** —— 实现里判的是「是不是 IPv4 地址」，于是 `127.0.0.1` 正常退回、而**IPv6 回环地址 `[::1]` 却被当成了域名**（会话名会显示成 `[::1]`）。同一个意思、两种结果。现在本机地址、内网 IP、IPv6 一视同仁；顺带修掉了标签行里一个更隐蔽的问题：去 `www.` 前缀时用的是**非锚定**的替换，会把 `mywww.example.com` 显示成 `myexample.com` —— 一个**根本不存在的域名**，你照着它记忆或转述都会落空。现在去前缀、判本机地址、筛选匹配这三件事统一到同一处判定，不会再各说各话。**⑫ 导出成 OneTab 文本再导回来，此前会静默损坏你的网址** —— OneTab 的行格式是「网址 | 标题」，而竖线**既可能出现在网址里、也可能出现在标题里**：浏览器地址栏里的竖线不会被转义（`https://github.com/search?q=foo|bar` 这类代码搜索链接就是），而标题里带竖线也很常见。此前按第一个竖线切分，于是网址里带竖线时**网址被从中间截断**（存好的标签页变成一个打不开的地址，且没有任何提示），标题里带竖线或换行时**一条标签被拆成两条**、标题只剩前半截。现在这一条切分规则改成了「从后往前找第一个能被识别为网址的竖线」，网址与标题**都原样保留**。**⑬ 导入 OneTab 文本时，会话名此前一律叫「导入的会话 1、2、3…」** —— OneTab 这个格式本身不带会话名（所以名字一定会丢），但丢成序号意味着攒到二十个导入的会话后，列表又是一列分不清的编号，和「存进去是为了以后找得回来」这个初衷相反。现在导入的会话**按内容命名**（⚠️ **和保存时不是同一套规则** —— 导入的名字必须**可复现**，见 ⑯；而且**保存时**的规则在 1.28.7 又变过一次，见 1.28.7 的 ⑤），取这批标签里出现最多的域名，比如 `github.com`，取不到域名时才回落到序号。**⑭ 筛选器此前必须先输入关键词才准用** —— 商店页与首次引导里都把「按域名筛选」「按保存时间筛选」写成独立能力（引导页那两张能力卡片，是给新用户看的第一眼），但实际上它们只挂在搜索结果里，而搜索结果要**有搜索词**才出现。于是「我记得是某个网站的那些标签、但记不清网址」这个最典型的场景反而用不了按域名找 ——恰恰是因为记不清网址才搜不出来，等于要求你先知道要找什么才准你用「按域名找」。现在**不输入任何关键词也能筛**：按域名、按会话名称、按保存时间都能直接当检索入口用，筛选条件在搜索框清空后也会保留下来（此前一清空就一起没了，「换个关键词继续筛」这个搜索的主用法被迫每次从头再设一遍）。另外，此前在空会话状态下把搜索框里敲进一个空格，整个页面会变成一片空白（连「先保存一个工作会话」的引导和按钮都没了），现在空格和没搜是同一种状态。**⑮ 六套主题里，深色模式下有若干处小字**偏暗、几乎看不清** —— 比如「上次成功同步 · 3 分钟前」这类说明文字、以及筛选区里的提示，写的是固定的灰色，不跟着主题走，在暖色的深色主题上对比度会掉到 AA 标准以下。现在这些文字改成跟着主题走，浅色深色都清晰可读。**⑯ 按条件筛选时，同一屏里原本有两行标题说的是同一件事**（卡片头一句、筛选区一句），看着像重复内容；现在只保留卡片头那一行。**⑰ 首次使用的引导页有两处字太淡、几乎看不清** —— 「跳过」按钮和功能卡片的说明文字用的是固定的浅灰色，在浅色背景上对比度低于无障碍标准；「跳过」恰恰是用户想放弃引导时要点的地方。现在这两处跟着主题走，浅色深色都清晰。**⑱ 深色模式下的两套主题，会话里的标签行是一块格格不入的灰蓝色** —— 「奶油」和「棱镜」这两套主题在深色下有自己的底色（暖黑 / 深紫），但标签行的底色却被写死成一种通用的深灰蓝，贴上去像一块补丁。现在标签行跟会话卡片连成一体，浅色深色都统一。**⑲ 换了自带存储的云盘之后，本机存着的历史会话此前会被整批悄悄推上去** —— 「这些会话算不算这个云盘的」这个问题，只有**第一次**配置时会问你；换成另一个地址、另一个账号或另一个目录时，程序以为你只是改了个密码，于是不问就把历史会话推了过去。现在这个问题**按你连的那个云盘分别判断** —— 换云盘会重新问你一次，而同一个云盘改密码不会多问（多问一次就会让同步卡住、且没有任何提示）。


**1.25.0 的详细清单**（对应上表那一行）：

**① 窄窗口下「搜索」曾整框消失**——在较窄的浏览器窗口（含 640–900px 区间）里，顶栏的搜索框会被压成 0 宽，「找回会话」这个核心入口看不见。现在窄屏时搜索独占一行、同步按钮收成图标，320–1280px 共 12 档宽度全部实测通过。

**② 三个会真丢数据的漏洞**：① 标签还在加载时保存，真实网址会被永久存成空白页（现在按加载中的目标地址保存，取不到就丢弃而不是存一条假地址）；② 锁定的会话仍可把标签拖走，拖空后整张卡片会从列表消失（现在锁定会话的标签不可拖动，且会明确告诉你为什么）；③ 把同一份备份再导入一次，会被误报成「你的备份文件坏了」（现在会分开说「已经导入过」和「文件内容有问题」）。

**③ 首屏从两张大卡收成一张**：原先新用户第一屏是两张几乎等高的卡片，上面那张占了 43% 的屏幕高度却没有任何可操作的内容，同一个品牌名出现 3 次。现在只剩一张卡、一个主操作按钮。

**④ 设置页顺序调整**：唯一需要你配置的「数据同步」原本在首屏之外 250px（要先滚过一整屏主题预览），现在排在最前面。

**⑤ 主题与可读性**：三套主题此前缺少 21 个配色变量，切到暖色主题后部分界面仍是纯蓝；设置页的选中态用白字压主题色，在 Apple 与 Claude 主题下对比度只有 2.0–3.1:1（几乎读不出选中了哪一项）。现在全部补齐并按每个主题实测取值；弹出的确认框也会跟随主题。

**⑥ 说法与行为对齐**：顶栏的「保存」按钮此前在点击前**没有任何可见文字**说明它会关掉当前窗口的标签（只有鼠标悬停时才看得到），现在按钮上直接写明「保存并关闭」；登录 TapStack 云端后会自动把云端的会话拉回本机（此前不会，引导里却写着「登录即恢复」）；界面不再弹出英文的错误代码或内部实现细节；引导与文档里的「自动备份」「误删保护」「每 60s 自动同步」等说法全部改成与真实行为一致。

核心闭环（保存 → 找回 → 恢复 → 标签真的打开）已连跑两次，结果逐条一致。

| 1.24.3 | 2026-10-19 | **恢复一条被误拦的核心操作 + 三处「说要发生的事，和实际发生的事」不一致的收口。** 首先是回退：**把会话里的最后一条标签拖到别的会话，会连同这个空会话一起删除**——这条规则此前在拖动开始前被拦下并提示「请改用删除按钮」，本次恢复原行为（拖拽直接生效，不再多一道确认）。其余三处都出现在会删数据的同步动作上。① **删除全部：自带存储用户的删除此前没有同步到云盘**。确认框写着「其他设备将同步删除」，但随后那次云同步的判据是「有没有 TapStack 账号」——自带存储用户没有账号，于是一路被跳过，云端旧会话仍留在原地，换台设备连回来就会被原样拉回。现在判据改为「有没有可用的同步后端」，承诺与行为同源。② **首次推送遇到「云端只剩删除记录」时，选项文字把风险写反了**：面板抬头警告「继续推送会撤销那些删除、让已删的会话重新出现」，紧挨着的三个选项却在说「云端独有的 0 个会话」，标着「推荐」的那一个连二次确认都不弹。现在三个选项都如实报出会复活几条删除记录，并统一在不可逆时先确认。③ **清理重复标签的确认框此前不告诉你会删掉多少**：现在先算出真实波及范围再问——「本次预计清除 N 个重复标签页、M 个空会话，此操作无法撤销」；没有可清的东西时直接说明，不再摆一道确认框。另新增一条**核心闭环真机回归**（保存 → 列表可见 → 恢复 → 标签真的打开，连续两次一致），以及断言最终落盘状态的存储侧测试。 | 未提审 |
| 1.24.2 | 2026-10-17 | **修复两个会导致会话被静默删除的数据缺陷**（仅影响「自带存储（WebDAV）」用户，云端用户不受影响）。① 删除广播此前盖的设备标识读取的是一个从未被写入的键，导致两台设备都删除同一会话时无法分出先后 —— 删除会被静默撤销、会话复活。② 增量同步的水位线自检在生产环境未生效，换机或清过数据后新建的会话可能静默传不上云、并被云端旧版本覆盖消失。两者都已修复并补上回归测试；已发生的删除无法找回，但此后不会再出现。同时修好：请求挂死时不再永久占住同步队列（新增 45 秒超时）、首次配置云盘后不再出现「数据永远传不上云」、用空云端覆盖本机时会被拦下（此前会清空本机会话且不可恢复）、「显示通知提醒」开关此前不起作用（现已生效，失败提示始终会通知）。 | 未提审 |
| 1.24.1 | 2026-10-14 | **点开单个标签改回「打开即从会话移除」**：1.22.13 曾把点开改成两步（先标记「已打开」、再用独立按钮移除），本次按产品定位改回——标签管理器是未读标签的暂存，点击继续浏览的同时该条即从会话移除（锁定会话除外，可反复打开）。比 1.22.13 之前多一道成功门：只有浏览器真正打开了页面才移除；本设备打不开的地址（本地文件、浏览器内部页面等）会明确提示并保留记录，不会出现「页面没看到、记录也没了」。 | **已被 1.25.1 取代**（2026-10-14 发布；2026-10-20 起线上当前版本为 1.25.1） |
| 1.24.0 | 2026-10-14 | **自带存储：同步到你自己的云盘（WebDAV）**。① 新增可选后端「自带存储」：数据同步到你自己的云盘（坚果云、自建 Nextcloud 等），**不经过我们的服务器**；会话内容在离开浏览器前用你的口令加密（口令只存在本次浏览器会话的内存中、不落盘）。两点如实说明：目录清单以明文存放，云盘服务商能看到「有多少会话、何时改过」（不含名称与网址）；在设置里选「不加密」则会话名称与网址也可见。忘记口令无法找回，云盘上的数据将无法解密。② **默认行为零变化**：存量用户仍走 TapStack 云端，不配置不会被切到任何没选过的后端。③ **权限按需申请**：只有你主动选择「自带存储」并点击「测试连接」时，浏览器才会弹窗请求该地址的访问权限；不使用就永远不会申请。④ 对真实服务端做了协议实测与三套真机端到端验证，覆盖并发写保护、未解锁时给出可读错误且绝不静默改传其他后端、权限与内容安全策略放行。 | 未提审 |
| 1.23.1 | 2026-10-13 | **一次针对数据丢失风险的深度体检收口**（六方向并行审查 + 逐条变异验证）：① **修掉一条会静默覆盖你全部会话的路径**：当浏览器本地存储不可用（配额满、无痕窗口、站点数据被清）时，此前代码会把「读不到」当成「你没有会话」返回空列表——而保存、改名、删除、移动标签走的都是「读出-改回写」，于是下一次保存就会把你所有会话替换成刚保存的那一条，界面还提示「已保存」，且**没有回收站可以找回**。现在读取失败会明确中止并保住原有数据，不再伪装成空列表。② **修掉一处设置被默认值覆盖**：扩展刚打开、设置还在读取的那几秒里（冷启动读取较慢时），你若改动任意设置项并保存，可能把整份出厂默认值写回去、覆盖你原本的设置（还可能同步到云端）。现在在真正读到你的设置之前会拒绝写入并提示你重试。③ **自动同步不再「读不到就当关掉」**：读取设置失败时，此前会直接清除定时任务，表现为「我明明开着自动同步却不动了」，且没有任何提示。现在改为 1 分钟后自动重试，期间不出流量、也不会动你的上传。④ **一处同步异常不再把你的同步节奏退回每分钟**：你选了 1 小时同步，某次异常后扩展会退回每分钟反复拉取，白耗流量与电量；现在沿用你选的节奏。⑤ **诊断导出不再谎报**：导出诊断文件时若某项读取失败，此前会被写成「没有待上传」，导致排障时被引向错误结论；现在如实标记为「读取失败」。本次新增并强化了自动化回归测试，每条关键修复都做了「故意改坏实现、确认测试会红」的变异验证；其中一条原有测试被发现是**假绿**（实际测的是另一处修复），已修正为真正守护它声称的不变量。另修正 3 处结论性错误（把「依赖扩展唤醒」说成「永久停摆」、误判一处注释的作用域、把缺陷根因归到错误的提交）。 | 未提审 |
| 1.23.0 | 2026-10-11 | **自动同步改为默认关闭，并由你决定多久同步一次**：此前扩展每 60 秒自动连一次云端、且每次都把全部会话重新下载一遍，会话多时这会持续消耗流量与电量。现在默认不再自动同步——打开页面不会自动拉取云端，需要更新时点「同步」按钮手动获取即可。想要自动同步的话，在菜单里打开「自动同步」开关，然后从 **5 分钟 / 10 分钟 / 30 分钟 / 1 小时** 四档里选一个节奏（默认 10 分钟）。**三件需要知道的事**：① 已经在用自动同步的老用户，你的开关状态保持不变，不会被偷偷关掉；② 关掉自动同步**不影响你本地改动的上传**——你保存、改名、删除、移动标签仍会照常上传到云端（只是不再自动去「拉」别人的改动），所以不会出现「改了却留在本机」的情况；③ 自动同步关闭期间，本页显示的是本机数据，可能不是云端最新，需要时点「同步」。本版同时包含 1.22.17 的全部内容（该版本未单独提审）：会话内标签拖拽排序恢复可用、同步只传改动过的会话（不再整库重传）、网络故障时自动拉开重试间隔、移动标签失败会自动恢复原顺序并提示、导入同一份备份两次不再产生重复会话。新增自动化回归测试，关键修复均做了「故意改坏实现、确认测试会红」的变异验证 | 已提交审核（2026-10-11，publish 返回 status=OK；fetchStatus 确认 submittedItemRevisionStatus=PENDING_REVIEW / crxVersion=1.23.0；线上仍 1.22.12 待过审后自动切换） |
| 1.22.17 | 2026-10-11 | 会话内标签拖拽排序恢复可用：此前版本拖动会话里的标签没有反应，现在可以把标签拖到本会话或别的会话的目标位置（拖动时目标行高亮，松手即落定；键盘上下/Home/End 重排不变）。同步更快、更省流量：没变化时不再整库重传（此前每次同步都把全部会话重新上传下载一遍），只有真正改动过的会话才上传；网络故障时会自动拉开重试间隔、不再每分钟空转消耗流量与电量，网络恢复后自动回到正常节奏。移动标签失败不再「看起来动了、实际没存住」：存储写入失败时列表会自动恢复原顺序并给出明确提示。导入同一份备份文件两次不再产生整份重复会话。新增 40 余条自动化回归测试，每条关键修复都做了「故意改坏实现、确认测试会红」的变异验证 | 未单独提审，随 1.23.0 一并上架 |
| 1.22.16 | 2026-10-09 | 一次针对**数据安全与诚实度**的深度体检收口（六方向并行审查 + 逐条实测验证）：① **修掉一条会静默丢会话的迁移竞态**：浏览器启动与首次打开管理页时的数据迁移是「整表读出-改完-写回」，此前它们**不在写入队列内**——若此刻后台同步或你的某次保存正在写入，迁移会用旧快照把刚写入的会话整段覆盖掉，而界面已经提示「已保存」，云端也不会再有这条记录（本机与云端一起丢）。现在迁移统一进写入队列串行执行。② **修掉一处会让旧数据回滚覆盖新数据的缺陷**：从旧版本升级时，「已迁移」标志位可能被覆盖丢失，导致残留的旧数据在下次启动时**再次覆盖**你当前的会话列表。现在标志位合并时不再互相覆盖。③ **设置被静默重置**：读取设置失败时，此前界面会静默改用出厂默认值，你随后改任何一项设置都会把整份默认值写回、覆盖你原本的设置（还可能同步到云端）。现在读不到设置时会明确告知，并拒绝用默认值覆盖。④ **数据库安全收口**：三张存有浏览历史与会话的表此前**没有启用行级安全策略**（策略写了但开关没打开，等于没生效）。现已启用，并在迁移与校验脚本里都加了「启用前必须确认策略齐备」的硬检查，避免反过来把产品锁死。⑤ **删除操作更可靠**：删除时若无法确认云端字段状态（网络抖动），此前会按「降级写入」处理，导致删除在其他设备上被静默撤销、已删内容重新出现；现在这种情况会明确失败并稍后重试。⑥ **恢复会话的说明更准确**：恢复会消费原会话（这是设计），但此前提示写「打不开的标签仍保留在会话中」——实际那时会话已移除，是错误承诺。现在按会话是否锁定如实说明。⑦ **导入结果不再含糊**：导入备份现在会告诉你「文件内共 N 个会话、成功导入 X 个、跳过 Y 个」，而不是只报成功或直接刷新页面。⑧ **保存入口全部标注「会关闭标签」**：右键菜单、快捷键、新手引导、空列表提示此前都没说保存会关掉当前窗口的标签，现在每个入口都写明。⑨ **「删除前确认」改名「删除会话前确认」**，并给单标签删除按钮补上「无法恢复」说明——该开关此前只管整组删除，文案却让人以为全局生效。⑩ 线上下线了早已不再维护的旧版网页界面（其代码已删除），隐私政策页保持可用并更新。新增 30 条自动化回归测试，并对每条修复做了「故意改坏实现看测试是否变红」的变异验证 | 未单独提审，随 1.23.0 一并上架 |
| 1.22.15 | 2026-10-07 | 一次针对商店提审与数据完整性的收口，重点修掉「会话多、创建时间又相同」时会丢会话的问题，并把「引导与商店文案仍在宣传已下线功能」清干净：① **修复会丢会话的同步缺陷**：云端下载的分页排序只用「创建时间」——而同一个文件一次性导入的会话、或连续快速保存的会话，创建时间会完全相同。当这些「同一时刻的会话」多于一页时，分页窗口之间会出现重叠与跳过，导致部分会话**没有被下载下来却没有任何报错**；漏掉的会话会被当成云端不存在，本机的旧副本随后上传，把云端更新的版本覆盖掉。现在排序补上了唯一标识作为并列时的稳定次序，实测 450 条同一时刻的会话已能完整取回。② **JSON 备份导入不再「报成功但列表没变」**：备份里若只含无法存储的地址（如 chrome://、本地文件），此前会提示成功却什么也没导入（同类问题在 1.22.14 只修了 OneTab 文本导入）。③ **同步中止时会说明原因**：此前界面会直接显示内部代号（如 precheck_unknown），现在会说「本地存储读取失败，已中止同步以保护你的未上传内容」。④ **恢复会话时若云端同步登记失败会明确提示**（此前只有删除会话时才提示），避免「本机恢复了、但会话在其他设备上又冒出来」。⑤ **清理新手引导与搜索框里过时的文案**：引导页还有整张「备注与收藏」特性卡、搜索框提示仍在写「备注」、商店介绍也还在说「点开标签会自动从会话中移除」——这三处都在向新用户和审核员描述已经下线的行为，现全部改为与实现一致。⑥ 修正了数据库迁移脚本的两处问题：完整重放迁移时会在中途出错并**静默跳过后面的安全迁移**（包括一处隐私数据访问收口），现在可以反复重放；且校验步骤此前在迁移未执行时会报「通过」，现如实报错。新增 60 条自动化回归测试 | 未单独提审，随 1.23.0 一并上架 |
| 1.22.14 | 2026-10-07 | 大量会话时同步不再超时、清理重复标签后不再长时间卡住：① 会话数量多时，上传此前把全部会话装进**单个**网络请求（请求体可达数 MB，容易撞上网关的体积与超时上限），失败后每 60 秒整库重传一遍，表现为同步一直报错、期间点击清理或删除长时间无响应。现在上传按每批 50 个会话分批发送，单个请求恢复到安全体积，且某一批失败不再连累其他批次。② 云端下载此前也是一次性拉取全部数据，现改为分页拉取（每页 200 个会话）。③ 导入反馈更诚实：备份导入在界面 30 秒无响应时，此前会报「导入失败」，但后台其实仍在继续处理——此时重新导入同一份文件会产生整份重复的会话；现在这种情况不再报失败。OneTab 格式导入的文件若全部是无法存储的地址（如 chrome:// 等内部页面），此前会提示「导入失败」或假报成功但列表毫无变化，现在会明确说明原因。新增 8 条自动化回归测试防复发 | 未单独提审，随 1.23.0 一并上架 |
| 1.22.13 | 2026-10-07 | 一次专家团全面体检（产品定位 / 交互 / 数据一致性 / 安全合规 / 架构五方向并行审查）后的修复，重点是**用户数据安全**与**交互诚实度**：① **点开单个标签不再顺手删掉这条记录**——原先点开即从会话移除，界面上没有任何提示、无法撤销，且与旁边的删除按钮外观一致，用户以为在打开链接、实际在不可撤销地销毁一条记录。现在点开只标记「已打开」（该行变灰并显示「已打开」徽章），「从会话中移除」变成需要主动点击的独立按钮。② **保存按钮不再毫无反馈**：保存会关掉当前窗口的全部标签，此前点击后页面里没有任何变化、无法判断是保存成功还是出故障；现在按钮会显示「保存中…」并给出成功或失败的结果。保存按钮的说明也补上了「并关闭这些标签页」，让你在标签被关掉之前就知道会发生什么。③ **两处会在特定时机丢数据的同步缺陷**：一是「读不到本地是否有待上传变更」时，后台自动同步会稳妥地中止（此前已修），但手动/自动下载这条路径会**继续下载并覆盖本地未上传的新内容**——现已统一为同样稳妥的处理；二是浏览器启动时的「补印记迁移」此前用「队列里还有没有别人的活」来误判自己是否在队列内，可能与正在进行的同步交错并覆盖刚写入的会话——现改为由调用方明确声明，不再猜测。④ **从旧版本升级的老用户不再丢数据**：从浏览器存储迁移到本地数据库时，扫描的键位清单此前是手工抄写且已过时，漏掉了删除广播队列、本机序号、下载保护时间戳等 5 个键——现改为从单一事实来源自动派生，以后新增键位不会再漏。⑤ **精简了两个功能**：会话备注与收藏已下线。它们的用途很窄（收藏只是把会话排到最前、备注只是给自己写一句话并参与搜索），而会话命名已经覆盖了「给这组标签起个名字」这个需求——我们选择把这两个按钮连同相关的排序与搜索逻辑一并移除，让界面更短、搜索更快。如果你一直在用备注或收藏，说明你需要的其实是「会话命名」或更多分组方式，欢迎告诉我们。⑥ 多处「点了没反应」补上了明确说明：标签打开的 3 秒冷却期、内部页面/固定标签页无法保存、打开标签失败等情形都会给出可读的提示；全中文界面里每条提示原本都带一个英文大写词（SUCCESS / ERROR），已改为中文。⑦ 不再使用「保险箱」这一称呼：产品删除后不可恢复，而「保险箱」容易让人以为存进去的东西一定能找回来。⑧ 修正了两处文档与实现不符：README 不再宣传早已移除的「拖拽排序」，也不再声称仍在进行「Yjs 影子双写」 | 待提审（建议等 1.22.12 过审后再提） |
| 1.22.12 | 2026-10-06 | 修复「点了没反应、稍后控制台报错」的三类问题：① **清理重复标签 / 删除 / 拖拽移出标签点了没反应**：会话较多时浏览器可能中途休眠，把后台的存储句柄和网络请求一起挂住，导致后续所有操作排队等待、约 30 秒后报「操作耗时过长」。现在浏览器休眠后第一次操作会在几秒内自行恢复并正常执行；后台确实长时间无响应时，界面也不再把可能已经完成的操作回滚成「没成功」——已删除的内容不会又冒出来。② **数据同步迟迟不动或提示失败**：删除等操作在「本机已删、云端同步未登记」这种半完成状态下，此前会静默报告成功。现在这类情况会明确提示「本机已删除但未同步到云端，其他设备上可能重新出现」，涉及清理重复标签、拖拽移空会话、单标签删除三条路径。③ **导出数据重新导入后内容异常**：标题里含竖线字符的标签页重新导入后会被截断；只含无效地址的会话会变成凭空多出的「空会话」卡；本地文件（PDF 等）的地址会在导入时被丢弃。这三种情况均已修复 | 未发布（本次提交审核） |
| 1.22.11 | 2026-10-05 | 修复「点了没反应、稍后控制台报三连错」的问题：会话较多或网络较慢时，后台正在同步会拖住你的点击（现在删除、清理等操作会优先执行，不再排在后台同步后面等）；若后台确实长时间无响应，界面会在约 30 秒后明确提示「操作耗时过长」而不是一直转圈，且会说明后台可能仍在继续；顺带修正了「与后台连接已断开」这条提示此前匹配不到真实报错文案、总是显示通用错误的问题 | 未发布（待 1.22.9 过审后提审） |
| 1.22.10 | 2026-10-05 | 修复三个低概率但影响较大的同步边界缺陷（数据一致性专项体检发现）：① 在云端缺少部分字段的降级环境下，删除一个从未同步到云端的会话，会导致该设备的自动同步永久卡住（既传不上也下不来）——现在这类删除会被正确识别为「无需同步」，不再影响其他会话的正常同步；② 从旧版本升级时，「已删除但删除动作从未同步到云端」的会话，其删除记录可能在升级过程中丢失，导致该会话在其他设备上重新出现——现在删除意图会在升级时被保留并推送到云端；③ 后台自动同步的一条定时触发路径此前绕过了内部写入队列，极端时序下可能与正在进行的修改交错，导致个别删除动作没有同步到其他设备——现已收口到与其他所有写入相同的队列。三项均新增自动化回归测试防复发 | 未上架（并入 1.22.11） |
| 1.22.9 | 2026-10-04 | 会话数量多时，删除会话与清理重复标签明显更快：① 点击后立即生效（列表当场更新），不再等本地写入与后台推送跑完才响应；② 后台自动同步不再每轮把整份数据额外备份一遍到本地磁盘，省下一次全量写盘；③ 云端加密/解密改为并行处理，会话多的账号同步耗时大幅下降（实测数百会话由约 3 秒降到 1 秒内）；④ 修掉两处会话越多越慢的平方级计算（内部视图重建，数据量大时可达数秒）。同时修复两个数据一致性缺陷：删除会话失败时现在会自动把会话放回列表并给出错误提示（此前失败时界面无任何变化，用户不知道发生了什么），以及「正在删除的会话被清理重复标签或列表刷新带回来」的复活现象。新增性能诊断埋点，「导出诊断信息」现包含耗时归因（等队列 / 自身执行 / 纯计算分段）与同步一致性对账结果，便于定位卡顿；菜单新增「影子对账（开发者）」面板可查看同一份对账数据 | 未发布（本次提交审核） |
| 1.22.8 | 2026-10-04 | 仓库与 Supabase 数据库的迁移记录对齐（无用户可见行为变化）：补齐早期直接在数据库控制台建立、仓库缺失的 13 个迁移文件，修正两个迁移共用同一版本号导致的排序/冲突隐患，并清理迁移历史里重复登记的记录。此后 `supabase db push` 可正常对账，不再因「远端迁移在本地缺失」而中止。同时把「云端删除标记行」清理脚本的保留期从旧文档的 7 天更正为与客户端一致的 30 天（脚本仍未启用，仅修正文案，避免误启用后提前清除导致离线设备复活已删会话） | 未上架（并入 1.22.9） |
| 1.22.7 | 2026-10-04 | 修复手动上传 / 下载弹窗里两张模式卡片标题栏错位：卡片是按钮元素，浏览器默认把按钮内容垂直居中，内容较高的一侧（带风险提示的覆盖模式）与较矮的一侧（合并模式）顶部对不齐。改为内容一律顶对齐，两个彩色标题栏现在齐平 | 已发布（2026-10-04） |
| 1.22.6 | 2026-10-04 | 修复「清理重复标签」后界面卡住：登记待删除会话时逐条读写整个队列，会话一多就是成千上万次存储往返（实测 2000 条约 9 秒）。改为批量登记，并让确认后立即关闭弹窗、清理在后台进行。清理完成后明确提示清掉了多少个重复标签页与空会话（此前成功后完全无反馈，用户分不清「没反应」与「没有可清理的」）。优化手动上传 / 下载弹窗：两张卡片的「新增 / 更新 / 删除」数字等宽对齐、新增「现有 → 预计（净变化）」一行直观展示数据量变化、配色跟随深浅主题、两个弹窗尺寸统一；修复窗口较矮时弹窗过高、标题与关闭按钮被顶出屏幕无法操作的问题 | 已发布（2026-10-04） |
| 1.22.5 | 2026-10-04 | 修复「清理重复标签」失败并反复报错：删除广播队列很长时（清理大量重复/空会话后）服务端请求 URL 超过网关上限被拒，导致云端删除标记失败、上传整体失败并无限重试。删除广播与上传读回改为分批查询，超长队列不再触发该错误。同时修复拖动标签时整个管理页刷新（每次落盘都把列表打回存储态）——自己发起的写入不再触发自身整页重载，且 30 秒缓存照常失效。登录 / 注册弹窗改为真正的全屏居中浮层，不再渲染在顶部栏内被裁切 | 已发布（2026-10-04） |
| 1.22.4 | 2026-10-03 | 界面新增 Apple、Chrome 原生、Claude 三套主题风格（连同原有共 6 套），每套的浅色/深色各有独立设计；下线「极光」主题，存量用户自动迁移到气质相近的主题。修复登录 / 注册弹窗在窗口较矮时位置过高、内容被裁掉无法完整显示的问题。并入 1.22.3 未发布的三项修复：① 开着管理页时，后台保存或云端合并后列表不刷新 ② 重命名 / 锁定 / 收藏 / 备注写入失败时界面照样显示「已保存」 ③ 同步「覆盖模式」在预览未就绪时即可点击且无确认。移除抢占浏览器快捷键的页内快捷键（Ctrl+S/F/L/D）与从未可用的会话拖拽排序功能 | 已发布（2026-10-03） |
| 1.22.3 | 2026-09-30 | 修复三个用户可见缺陷：① 开着管理页时，后台保存或云端合并后列表不刷新（旧监听器盯的是已废弃的 chrome.storage 键，事件永不触发）② 重命名/锁定/收藏/备注写失败时界面照样显示「已保存」，刷新后丢失；锁定状态不一致会直接导致会话被自动清理误删 ③ 同步「覆盖模式」在预览还没算完时就能点，一次点击清空对面全部会话且无确认——现在预览未就绪时按钮置灰，并需二次确认。移除抢占浏览器快捷键的页内快捷键（Ctrl+S/F/L/D），以及从未可用的会话拖拽排序功能 | 未上架（并入 1.22.4） |
| 1.22.2 | 2026-09-30 | 修复「切换双栏布局时凭空多出空标签组、每切一次就多一张」：本地存储里重复的会话记录（历史读-改-写竞态留下的脏数据）不再渲染成多张卡片；被锁定后又清空所有标签的空会话不再永久显示为空卡片——锁定保护的是会话内容，空壳不再受保护。手动清理按钮与拖拽移出标签的锁定豁免行为不变 | 已提交审核（2026-09-30，publish 返回 PENDING_REVIEW；线上 1.22.1 待过审后自动切换） |
| 1.22.1 | 2026-09-29 | 同步可靠性加固（用户可见的破坏性 bug 修复）：修复「在网页版删除或重命名会话后被扩展端静默撤销并复活」；修复「某台设备同步可能永久卡死、既不能上传也不能下载」；修复「导入备份与后台同步撞车导致导入内容两边一起丢失」；修复「会话部分标签还原失败时被整组截断、其余标签永久消失」；修复「删除广播在上传竞态中蒸发导致已删会话复活」；修复「纯键盘用户在折叠的会话里误删看不见的标签」；网页版补链接消毒（此前不拦截 `javascript:` 链接）；新增「导出诊断信息」（默认脱敏，不含任何网址/标题/会话名）；新增 GitHub Actions 持续集成 | 已提交审核（2026-09-29，publish 返回 OK） |
| 1.22.0 | 2026-09-29 | 简化删除模型：移除回收站与「墓碑」机制，删除即彻底清除（删除前仍有二次确认）；修复删除恢复不完整（标签计数虚高）；跨设备删除广播改由云端标记承载（30 天自动清理），标签增删按会话整组同步 | 已提交审核（2026-09-29） |
| 1.21.1 | 2026-09-26 | 防误删加固：「清空全部会话」现在始终弹出确认并显示会话数量；回收站新增「全部恢复」，误删后可一键找回；界面细节打磨（菜单布局、按钮配色统一） | ⚠️ **未确认**：该版本是否真的发布过，尚未澄清 |
| 1.21.0 | 2026-09-26 | 误删保护升级：删除的会话/标签 7 天内可在回收站恢复，7 天后自动彻底清除；同步引擎结构手术（日志收口、单写者路径拆分），无功能变化 | Published（2026-09-26 当天过审） |
| 1.20.2 | 2026-09-24 | 合并 1.19.3–1.20.2 一次性上架：同步可靠性加固（上传读回校验、软删失败阻断、落盘直写、彻底删除门禁）、点击体验（点开即响应、修复列表项闪现复活、防重复打开、成功操作静默）、增量同步探活（大幅降低流量）、网页版与扩展删除语义统一、RLS 性能优化 | Published |
| 1.19.3 | 2026-09-13 | 同步数据安全修复：云端守卫改严格 `<`（标签删除/网页版写入不再被静默吞掉）、操作印记跨设备可比（换机/重装后可正常保存）、存量迁移接线；网页版登录持久化修复；导入数据现在会自动上云；依赖安全治理 | 未上架（并入 1.20.2） |
| 1.19.2 | 2026-09-12 | 依赖安全治理：vite 4→6 等（GitHub 告警 50→1，high 21→0） | 未上架（仅 git tag） |
| 1.19.1 | 2026-09-12 | 同步层阶段二修复（同 1.19.3 的同步部分） | 未上架（仅 git tag） |
| 1.19.0 | 2026-09-12 | 阶段二：操作印记（OpStamp）全序决胜合并 | 未上架（仅 git tag） |
| 1.18.0 | 2026-09-08 | 同步层阶段一（单写者）：修复保存被同步覆盖、点开标签即时消失、上传延迟 30s→1.5-3s | 未上架（仅 git tag） |
| 1.17.3 | 2026-08-30 | 修复个别云端异常数据导致的加载崩溃（normalize tabs_data） | Published |
| 1.17.2 | 2026-08-26 | 同步稳定性修复 | Published |
| 1.17.1 | 2026-08-26 | hotfix：version 守卫吞掉全部云端软删 | Published |

## Review Notes

### Known Issues / Limitations
- 使用 TapStack 云端同步需登录；选择「自带存储」（WebDAV）不需要账号。未登录且未配置云盘的用户仅使用本地功能。
- 删除的会话会从本设备彻底移除且无法恢复，因此删除**整个会话**前会弹出确认框（可在设置里关闭；「删除所有会话」始终确认）；
  单条标签删除会立即生效、不弹确认——但如果这一删会让整个会话消失，就会先确认；把最后一条标签拖到别的会话，会立即生效、不弹确认。
  为避免其他设备把已删除内容重新同步回来，云端会保留一条轻量的「已删除」标记 30 天后自动清除。
- 多设备**同时**编辑同一会话时，整组由**操作印记**（序号 + 设备编号）决胜 —— **不是**按「谁保存得晚」。两台设备的序号来自各自独立的计数器，先保存的那台也可能赢。赢的一方整组覆盖另一方，**败方新增的标签会丢失 —— 但同步完成后会给出冲突提示**（列出撞车的会话与丢失的标签数，错峰使用不受影响）。
- 一台设备删除会话、另一台在离线期间同时改了它时，**删除优先**（云端「已删除」标记一律赢）—— 对方的离线编辑**不会**把删除撤销，那条会话在对方那儿也会消失。代价是**对方那份离线编辑也一起没了**（不合并、不留副本）。删除没有回收站、不可恢复。删完请等一轮同步完成，再确认另一台设备上的那条也确实没了。
- 同步过程中若检测到**真并发覆盖**（两台设备同时改了同一会话、且本机的改动被整组覆盖），会在同步完成后弹出**冲突提示**，列出撞车的会话与丢失的标签数；云端只是比本机新（本机没改）不算冲突。
- 导入的会话**不带锁定状态**（OneTab 格式里没有这个字段），JSON 备份里带了锁定信息 —— 导入后想让它防误删，需要重新锁定一次。
- 从别的工具（OneTab）导进来的会话**没有「保存时间」** —— 那种文件里本来就没有时间戳可带。列表里这类会话的时间位写着「**导入 · …**」，按「保存时间」筛选时它们单独落在「**时间未知**」里，不会混进「24 小时内」。**JSON 备份不受影响** —— 那份文件里带的是真的保存时间。
- **从 1.27.0 起，云端会话的存储格式变了（内容先压缩再加密）**：新版本写上去的会话，**1.27.0 之前的旧版本读不出来**（界面上会明确告诉你「这一条云端会话读不出来」，并把它列出来，而不是当作空会话）。**数据不会丢** —— 云端那份还在，这台设备上的那份也在，升级到 1.27.0 之后自然就能读到了。⇒ **请把所有设备都升级到 1.27.0 或更新版本**。旧版本还会持续消耗云端流量，越早升级越好。
