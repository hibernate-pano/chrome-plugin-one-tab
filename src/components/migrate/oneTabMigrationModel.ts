/**
 * 「从 OneTab 迁移」入口的**文案与反馈判据**（纯函数，无 IO、无 React）。
 *
 * 为什么单独一个模块：
 *   这个入口同时出现在三处（引导页 / 空态 / 设置页），文案与结果判据
 *   如果各写一份，迟早漂移成「同一份文件在设置页说导入 3 个、在空态说
 *   导入 2 个」。这里只做一件事：**同一份导入结果 → 同一句用户能看懂的话**。
 *
 * 数字口径与 `layout/importResultCopy.ts` 完全同源：
 *   source = 文件里有多少个会话，imported = 真的落盘了几个，
 *   skippedExisting = 因为「已存在」跳过了几个。
 * 判据本身不重算，直接用 `importSuccessMessage` / `importPartialMessage`。
 */
import {
  importPartialMessage,
  importSuccessMessage,
  type ImportCounts,
} from '@/components/layout/importResultCopy';

/** 一次 OneTab 导入的结果（`storage.importFromOneTabFormat` 的返回值形状）。 */
export interface OneTabImportResultLike {
  ok: boolean;
  reason?: string;
  imported?: number;
  source?: number;
  pending?: boolean;
  skippedExisting?: number;
}

export type OneTabFeedbackKind = 'success' | 'warning' | 'info' | 'error';

export interface OneTabFeedback {
  kind: OneTabFeedbackKind;
  text: string;
}

export const ONETAB_MIGRATION_TITLE = '从 OneTab 迁移';
export const ONETAB_MIGRATION_LEAD =
  '在 OneTab 里把标签导出成文本文件（.txt），在这里选它就能一键导入全部会话，不用挨个重新打开。';
export const ONETAB_MIGRATION_HIGHLIGHT_LEAD = '导入后，这些 OneTab 没有的能力就能用上：';
export const ONETAB_MIGRATION_BENEFITS: ReadonlyArray<{
  key: 'sync' | 'search' | 'encrypt';
  title: string;
  desc: string;
}> = [
  {
    key: 'sync',
    title: '跨设备同步',
    desc: '登录 TapStack 云端，或同步到你自己的 WebDAV 云盘；换台设备也能找回。',
  },
  {
    key: 'search',
    title: '全文搜索与筛选',
    desc: '按会话名、标签标题或网址搜索，也能按域名、保存时间筛选。',
  },
  {
    key: 'encrypt',
    title: '口令加密',
    desc: '用自带存储（WebDAV）时，会话内容离开浏览器前默认用你的口令加密。',
  },
];
export const ONETAB_MIGRATION_BUTTON = '选择 OneTab 文件并一键导入';
export const ONETAB_MIGRATION_BUTTON_SHORT = '选择 OneTab 文件';
export const ONETAB_MIGRATION_IMPORTING = '正在导入…';
export const ONETAB_MIGRATION_SUCCESS_TAIL =
  '现在可以在列表里搜索这些会话；登录并开启同步后，换台设备也能找回。';
export const ONETAB_MIGRATION_DEFAULT_ERROR = 'OneTab 数据导入失败';
export const ONETAB_MIGRATION_READ_ERROR =
  '读取这个文件失败：请确认这是 OneTab 导出的文本文件（.txt）。';

/** 后台仍在导入时的说明（与既有 OneTab 导入路径同一句）。 */
export const oneTabMigrationPendingText = (total: number): string =>
  `文件较大，导入仍在后台继续，稍后列表会自行更新（文件内共 ${total} 个会话）。`;

/**
 * 把 `importFromOneTabFormat` 的返回值翻成用户看得懂的反馈。
 *
 * · 成功 ⇒ `success`，带真实导入数 + 下一步（搜索 / 同步）；
 * · 有跳过 ⇒ `warning`，与菜单里的 OneTab 导入同一套数字口径；
 * · 后台仍在导入 ⇒ `info`，不说「已导入 N 个」（那时还不知道 N）；
 * · 失败 ⇒ `error`，带真实原因，不吞成一句泛泛的「导入失败」。
 */
export function oneTabImportFeedback(
  result: OneTabImportResultLike,
  totalFallback: number
): OneTabFeedback {
  if (!result.ok) {
    return { kind: 'error', text: result.reason ?? ONETAB_MIGRATION_DEFAULT_ERROR };
  }
  const source = result.source ?? totalFallback;
  const imported = result.imported ?? 0;
  if (result.pending) {
    return { kind: 'info', text: oneTabMigrationPendingText(source) };
  }
  if (imported < source) {
    return {
      kind: 'warning',
      text: importPartialMessage({
        source,
        imported,
        skippedExisting: result.skippedExisting,
      }),
    };
  }
  const counts: ImportCounts = { source, imported };
  return {
    kind: 'success',
    text: `${importSuccessMessage(counts)}${ONETAB_MIGRATION_SUCCESS_TAIL}`,
  };
}
