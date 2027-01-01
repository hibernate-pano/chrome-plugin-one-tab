/**
 * 「从 OneTab 迁移」入口 —— 引导页 / 空态 / 设置页共用同一份实现。
 *
 * ── 为什么抽成一个组件 ────────────────────────────────────────────────────
 * 这个入口要出现在三个地方（新用户第一眼、没有会话的空态、现有用户会去的
 * 设置页）。如果每处各写一个文件选择器 + 解析 + 提示，就是三套导入实现 ——
 * 本仓最贵的一类历史事故（文案与行为漂移）正是这么来的。
 * ⇒ 只在这里调一次 `storage.importFromOneTabFormat`，三处只决定**摆在哪**。
 *
 * ── 为什么复用车里的导入函数，而不是直接解析 OneTab 文本 ───────────────
 * `importFromOneTabFormat` 已经承担了：单写者队列串行化（避免与同步下载
 * 互相覆盖）、幂等去重、分块、锁定态丢失的披露（`announceOneTabImportLimits`）、
 * 真实导入数回传。这里绕过任何一环都会重新打开一个已经修过的坑。
 *
 * ── 反馈为什么不只弹 toast ────────────────────────────────────────────────
 * 导入完成后用户往往还停留在这一屏读结果（尤其是设置页 / 引导页），
 * toast 两秒就消失。所以结果**就地**写在按钮下方（`role="status"` /
 * `role="alert"`），带真实数量；成功时顺手说清下一步能做什么。
 */
import React, { useRef, useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { loadGroups } from '@/store/slices/tabSlice';
import { storage } from '@/utils/storage';
import { useToast } from '@/contexts/ToastContext';
import { MAX_IMPORT_FILE_BYTES, importFileTooLargeMessage } from '@/core/importLimits';
import { countOneTabGroups } from '@/core/oneTabFormatParser';
import { trackProductEvent } from '@/utils/productEvents';
import { logError } from '@/utils/log';
import {
  ONETAB_MIGRATION_BENEFITS,
  ONETAB_MIGRATION_BUTTON,
  ONETAB_MIGRATION_BUTTON_SHORT,
  ONETAB_MIGRATION_HIGHLIGHT_LEAD,
  ONETAB_MIGRATION_IMPORTING,
  ONETAB_MIGRATION_LEAD,
  ONETAB_MIGRATION_READ_ERROR,
  ONETAB_MIGRATION_TITLE,
  oneTabImportFeedback,
  type OneTabFeedback,
} from './oneTabMigrationModel';

export type OneTabMigrationVariant = 'onboarding' | 'empty' | 'settings';

interface OneTabMigrationProps {
  /** 摆放场景 —— 只影响排版密度，不影响任何行为。 */
  variant?: OneTabMigrationVariant;
  /** 导入成功后回调（例如让宿主刷新别的界面）。 */
  onImported?: () => void;
}

/** 反馈文字的颜色（成功/警告/说明/失败各一档；不用 gray-400/500）。 */
const FEEDBACK_CLASS: Record<OneTabFeedback['kind'], string> = {
  success: 'text-sm text-green-700 dark:text-green-400',
  warning: 'text-sm text-amber-800 dark:text-amber-300',
  info: 'text-sm theme-text-secondary',
  error: 'text-sm text-red-600 dark:text-red-400',
};

export const OneTabMigration: React.FC<OneTabMigrationProps> = ({
  variant = 'settings',
  onImported,
}) => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<OneTabFeedback | null>(null);

  const handleFile = async (file: File) => {
    // 与菜单里的导入同一条上限：必须在读文件**之前**判，否则大文件会先把
    // 主线程卡住再弹「文件太大」。
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      setFeedback({ kind: 'error', text: importFileTooLargeMessage(file.size) });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const text = await file.text();
      const result = await storage.importFromOneTabFormat(text);
      if (result.ok) {
        const total = result.source ?? countOneTabGroups(text);
        void trackProductEvent('onetab_import_completed', {
          importSource: 'onetab',
          importedSessions: total,
        });
        const fb = oneTabImportFeedback(result, total);
        setFeedback(fb);
        // 空态：列表一刷新，空态那块 UI 会立刻卸载 ⇒ 就地反馈看不到。
        // 成功/部分成功再用 toast 说一遍（info/warning 是事实播报，
        // 不走 'success' —— 那个类型已被「安静的成功」删掉）。
        if (variant === 'empty') {
          showToast(fb.text, fb.kind === 'warning' ? 'warning' : 'info');
        }
        // 刷新本上下文的列表；其他已打开的管理页由存储写路径的
        // groupsChangedBus 广播唤醒（见 storage.ts 的写入口）。
        dispatch(loadGroups());
        onImported?.();
      } else {
        setFeedback(oneTabImportFeedback(result, 0));
      }
    } catch (error) {
      logError('从 OneTab 迁移导入失败:', error);
      setFeedback({ kind: 'error', text: ONETAB_MIGRATION_READ_ERROR });
    } finally {
      setBusy(false);
    }
  };

  const isCompact = variant !== 'settings';
  const wrapperClass = isCompact
    ? 'mt-4 w-full rounded-xl border theme-border-subtle theme-bg-secondary p-3 text-left'
    : 'rounded-xl border theme-border-default theme-bg-elevated p-5';

  const buttonClass = isCompact
    ? 'inline-flex min-h-[36px] shrink-0 items-center justify-center theme-radius-btn border theme-border-strong px-3 py-1.5 text-sm font-medium theme-text-primary transition-colors hover:theme-btn-hover disabled:cursor-not-allowed disabled:opacity-60'
    : 'inline-flex min-h-[40px] items-center justify-center theme-radius-btn theme-cta px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div
      data-testid="onetab-migration-entry"
      data-variant={variant}
      className={wrapperClass}
      role="group"
      aria-label={ONETAB_MIGRATION_TITLE}
    >
      <h3
        className={`font-semibold theme-text-primary ${
          isCompact ? 'text-sm' : 'text-base'
        }`}
      >
        {ONETAB_MIGRATION_TITLE}
      </h3>
      <p
        className={`mt-1 leading-relaxed ${
          isCompact ? 'text-xs theme-text-secondary' : 'text-sm theme-text-secondary'
        }`}
      >
        {ONETAB_MIGRATION_LEAD}
      </p>

      {isCompact ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="onetab-migration-button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className={buttonClass}
          >
            {busy ? ONETAB_MIGRATION_IMPORTING : ONETAB_MIGRATION_BUTTON_SHORT}
          </button>
          <span className={`text-xs leading-relaxed theme-text-muted`}>
            导入后可用：跨设备同步 · 全文搜索 · 口令加密
          </span>
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm font-medium theme-text-primary">
            {ONETAB_MIGRATION_HIGHLIGHT_LEAD}
          </p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-3">
            {ONETAB_MIGRATION_BENEFITS.map(item => (
              <li
                key={item.key}
                className="rounded-lg border theme-border-subtle theme-bg-secondary px-3 py-2"
              >
                <div className="text-sm font-medium theme-text-primary">{item.title}</div>
                <div className="mt-0.5 text-xs leading-relaxed theme-text-muted">
                  {item.desc}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <button
              type="button"
              data-testid="onetab-migration-button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className={buttonClass}
            >
              {busy ? ONETAB_MIGRATION_IMPORTING : ONETAB_MIGRATION_BUTTON}
            </button>
          </div>
        </>
      )}

      {feedback && (
        <p
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={`mt-2 leading-relaxed ${FEEDBACK_CLASS[feedback.kind]}`}
        >
          {feedback.text}
        </p>
      )}

      <input
        ref={inputRef}
        data-testid="onetab-migration-input"
        type="file"
        accept=".txt,text/plain"
        className="hidden"
        tabIndex={-1}
        onChange={event => {
          const file = event.target.files?.[0];
          // 先清空 value：同一个文件选第二次时 onChange 才会再触发。
          event.target.value = '';
          if (file) void handleFile(file);
        }}
      />
    </div>
  );
};
