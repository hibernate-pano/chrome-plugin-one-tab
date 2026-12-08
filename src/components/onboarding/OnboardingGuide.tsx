import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Spotlight } from './Spotlight';
import {
    WelcomeStep,
    ThemeStep,
    SaveTabsStep,
    SearchStep,
    RestoreStep,
    SyncStep,
    ReadyStep,
} from './OnboardingSteps';
import {
    setOnboardingCompleted,
    setOnboardingSkipped,
    getCurrentVersion,
} from '@/utils/onboardingStorage';
import { FOCUSABLE_SELECTOR, resolveOnboardingAction, resolveTabCycleTarget } from './onboardingKeymap';
import { saveAndCloseDescription } from '@/components/layout/saveActionCopy';

// 导入样式
import '@/styles/onboarding.css';

interface OnboardingGuideProps {
    /** 引导完成或跳过时的回调 */
    onComplete: () => void;
}

// 步骤配置
interface StepConfig {
    /** 步骤标题（用于辅助功能） */
    title: string;
    /** 需要高亮的目标元素选择器 */
    spotlightTarget?: string;
}

/*
 * spotlightTarget 依赖对应组件的 aria-label 文案，改文案必须同步改这里
 * （文案本身是给读屏用户听的，不要为了迁就选择器去改 aria-label）：
 * - 保存 / 搜索 / 菜单 → Header.tsx
 * - 恢复 → TabGroup.tsx 的「在当前窗口打开整个会话，共 N 个标签页」
 *   （2026-10-25 起是主按钮）与「在新窗口恢复整个会话，共 N 个标签页」，
 *   外加 SearchResultList.tsx 的「在新窗口恢复所有匹配标签，共 N 个标签页」。
 *   旧的 `button[aria-label^="恢复整个会话"]` 匹配不到任何一个：真实文案以
 *   「在当前窗口…」/「在新窗口…」开头，第 4 步因此静默不高亮。
 *   tests/a11yLists.test.ts 会交叉校验。
 */
const STEPS: StepConfig[] = [
    // ⚠️ 2026-11-06：这些 title 是**步骤点按钮的可访问名**（"第 N 步: …"），
    // 必须与每一步的可见标题**一致** —— 否则读屏用户听到的是一句与屏幕上
    // 不同的说法（同一屏两套说法，比只说错一句更糟）。
    { title: '一窗标签，收成一个会话' },
    // 2026-12-08：主题选择步骤。**故意没有 spotlightTarget** —— 主题卡就在
    // 引导卡片内部，而引导遮罩覆盖整个视口、没有点击处理器（聚光灯指向的
    // 页面元素在引导期间点不到，见 SaveTabsStep 里 2026-10-09 P1-2 的说明）。
    // 这一步是**可交互**的（点主题卡立刻换主题），所以不能用聚光灯那套
    // 「阅读态」的锚点逻辑 —— 不设目标 = 不高亮任何东西，卡片自己就是焦点。
    { title: '先挑个顺眼的主题' },
    // 2026-10-07 P1-3：aria-label 补上了「并关闭这些标签页」（保存会清空当前
    // 窗口，必须让用户在被清空前就知道）。锚点必须同步——a11yLists 有一条守卫
    // 断言「选择器能命中真实元素」，正是为了拦住「改文案后引导高亮静默消失」。
    {
      title: '保存会关掉这些标签页',
      // 2026-10-19 审计 I-3：保存按钮的 aria-label 改用共享常量
      // saveAndCloseDescription（可见文案也同步变成「保存并关闭标签」）。
      // 这里的锚点必须跟着变 —— a11yLists 有一条守卫断言「选择器能命中真实
      // 元素」，正是为了拦住「改文案后引导高亮静默消失」。
      spotlightTarget: `[aria-label="${saveAndCloseDescription}"]`,
    },
    // ── 2026-10-23 审计 H-7：搜索框的 aria-label 补上了「URL」 ──────────
    // Header.tsx 的 placeholder 与 aria-label 原本只说「会话或标签」，
    // 而引导第 3 步教的是「搜索会话名、标签标题或 URL」（能力是真的：
    // `utils/search.ts` 的 `searchUrls` 默认 true）⇒ 教了与界面说的不一致。
    // 改 aria-label **必须同步改这里的选择器** —— 否则这两处聚光灯会
    // 匹配不到任何元素、静默失去高亮（与 42 轮 P0-1 同类的缺陷）。
    // ⚠️ aria-label 里用的是中文顿号「、」，不是 ASCII 逗号 ——
    //    Spotlight 的 splitSelectorChain 按顶层逗号拆候选链，ASCII 逗号
    //    会把一个候选劈成两个（引号内的逗号不受影响，但这里不必冒险）。
    { title: '三种都能搜', spotlightTarget: '[aria-label="搜索会话名、标签标题或 URL"]' },
    {
        title: '恢复之后，那条记录会从列表里消失',
        // 2026-10-22 审计 P0-1：这里原本只有恢复按钮一个候选，而**全新安装时
        // 一个会话都没有** ⇒ 那张卡片不存在 ⇒ 按钮不存在 ⇒ 聚光灯整个消失，
        // 界面上没有任何提示（只有 console 里一句 warn）。
        //
        // ⇒ 加一条兜底链：找不到恢复按钮时，改指向搜索框（空态下也一定存在），
        // 而这一步教的本来就是「怎么把存回来的会话找出来」。
        //
        // ⚠️ 兜底**必须按顺序试**：CSS 的 `querySelectorAll('A, B')` 返回的是
        // 文档顺序而不是选择器顺序，一次性拿全部是拿不到「A 优先、B 兜底」的。
        // Spotlight.tsx 的 splitSelectorChain 就是为此存在的。
        spotlightTarget:
            'button[aria-label^="在当前窗口打开整个会话"], button[aria-label^="在新窗口恢复整个会话"], button[aria-label^="在新窗口恢复所有匹配标签"], [aria-label="搜索会话名、标签标题或 URL"]',
    },
    { title: '换台设备也能找回', spotlightTarget: '[aria-label="菜单"]' },
    { title: '先存一个试试' },
];

const TOTAL_STEPS = STEPS.length;

/**
 * 主引导组件
 * 管理步骤切换和整体引导流程
 */
export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
    const [animKey, setAnimKey] = useState(0);
    const [isClosing, setIsClosing] = useState(false);
    const version = useRef(getCurrentVersion());
    // aria-modal="true" 的三件套：打开移焦、Tab 循环、关闭还焦。
    // 此前只声明了 aria-modal，实际焦点全程在主界面上——读屏用户根本不知道弹层开了。
    const overlayRef = useRef<HTMLDivElement>(null);
    const restoreFocusRef = useRef<HTMLElement | null>(null);

    // 获取当前步骤的 Spotlight 目标
    const currentSpotlightTarget = STEPS[currentStep]?.spotlightTarget;
    // 必须声明在下面的键盘 effect 之前：依赖数组在渲染期求值，
    // 放在 return 前面会命中 const 的 TDZ 直接抛 ReferenceError。
    const isLastStep = currentStep === TOTAL_STEPS - 1;
    const isFirstStep = currentStep === 0;

    // 下一步
    const handleNext = useCallback(() => {
        if (currentStep < TOTAL_STEPS - 1) {
            setDirection('forward');
            setCurrentStep(prev => prev + 1);
            setAnimKey(prev => prev + 1);
        }
    }, [currentStep]);

    // 上一步
    const handlePrev = useCallback(() => {
        if (currentStep > 0) {
            setDirection('backward');
            setCurrentStep(prev => prev - 1);
            setAnimKey(prev => prev + 1);
        }
    }, [currentStep]);

    // 完成引导
    const handleComplete = useCallback(async () => {
        setIsClosing(true);
        await setOnboardingCompleted(version.current);
        // 延迟关闭动画
        setTimeout(() => {
            onComplete();
        }, 300);
    }, [onComplete]);

    // 跳过引导
    const handleSkip = useCallback(async () => {
        setIsClosing(true);
        await setOnboardingSkipped(version.current);
        setTimeout(() => {
            onComplete();
        }, 300);
    }, [onComplete]);

    // 键盘导航。
    // 双触发根因：此前不判 event.target、不 preventDefault——在「下一步」上按 Enter
    // 会「按钮 onClick 走一步 + window 处理器再走一步」= 一步跳过两步；在「跳过」上
    // 按 Enter 则是跳过与前进同时发生。规则与守卫都在 onboardingKeymap（可单测）。
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Tab 循环：焦点不许跑出弹层（aria-modal 成立的前提）
            if (e.key === 'Tab') {
                const overlay = overlayRef.current;
                if (!overlay) return;
                const focusable = Array.from(
                    overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
                ).filter(el => !el.hasAttribute('disabled') && el.tabIndex !== -1);
                const activeIndex = focusable.indexOf(document.activeElement as HTMLElement);
                const cycleTarget = resolveTabCycleTarget(activeIndex, focusable.length, e.shiftKey);
                if (!cycleTarget) return;
                e.preventDefault();
                const next = cycleTarget === 'first' ? focusable[0] : focusable[focusable.length - 1];
                next?.focus();
                return;
            }

            const action = resolveOnboardingAction(
                { key: e.key, target: e.target, defaultPrevented: e.defaultPrevented },
                { isFirstStep, isLastStep }
            );
            if (!action) return;
            // 只在确实接管时才 preventDefault，避免吞掉按钮自身的 Enter 语义
            e.preventDefault();
            switch (action) {
                case 'next':
                    handleNext();
                    break;
                case 'prev':
                    handlePrev();
                    break;
                case 'complete':
                    handleComplete();
                    break;
                case 'skip':
                    handleSkip();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFirstStep, isLastStep, handleNext, handlePrev, handleComplete, handleSkip]);

    // 打开时记住原焦点并移进弹层；卸载时还回去。
    useEffect(() => {
        restoreFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        overlayRef.current?.focus();
        return () => {
            restoreFocusRef.current?.focus();
        };
    }, []);

    // 每步切换后把焦点送到该步标题：OnboardingSteps 的 h2 带 tabIndex={-1}，
    // 读屏会播报新标题，键盘用户也不会停留在已销毁的按钮上。
    useEffect(() => {
        if (isClosing) return;
        const title = overlayRef.current?.querySelector<HTMLElement>('.onboarding-title');
        title?.focus();
    }, [currentStep, isClosing]);

    // 渲染当前步骤内容
    const renderStep = () => {
        switch (currentStep) {
            case 0: return <WelcomeStep version={version.current} />;
            // 2026-12-08：主题步骤插在欢迎之后 —— 用户选完，后面每一步都
            // 立刻以新主题渲染，「引导页的主题 = 插件的主题」当场可见。
            // 放最后一步就做不到这一点（用户走完才看到效果）。
            case 1: return <ThemeStep />;
            case 2: return <SaveTabsStep />;
            case 3: return <SearchStep />;
            case 4: return <RestoreStep />;
            case 5: return <SyncStep />;
            case 6: return <ReadyStep />;
            default: return null;
        }
    };

    return (
        <>
            {/* Spotlight 高亮 */}
            <Spotlight
                targetSelector={currentSpotlightTarget}
                visible={!!currentSpotlightTarget && !isClosing}
                padding={10}
            />

            {/* 引导遮罩。tabIndex={-1}：打开时把焦点移到这里，读屏才会播报
                「用户引导 对话框」；不设的话焦点仍留在主界面，弹层等于不存在。 */}
            <div
                ref={overlayRef}
                tabIndex={-1}
                className="onboarding-overlay"
                style={{
                    opacity: isClosing ? 0 : 1,
                    transition: 'opacity 0.3s ease',
                }}
                role="dialog"
                aria-modal="true"
                aria-label="用户引导"
            >
                {/* 引导卡片 */}
                <div
                    className="onboarding-card"
                    style={{
                        transform: isClosing ? 'scale(0.95)' : 'scale(1)',
                        transition: 'transform 0.3s ease',
                    }}
                >
                    <div className="onboarding-card-inner">
                        {/* 跳过按钮 */}
                        {!isLastStep && (
                            <button
                                onClick={handleSkip}
                                className="onboarding-btn-skip"
                                aria-label="跳过引导"
                            >
                                跳过
                            </button>
                        )}

                        {/* 步骤内容 */}
                        <div
                            key={animKey}
                            className={`onboarding-step-body ${direction === 'forward' ? 'onboarding-step-enter' : 'onboarding-step-enter-reverse'}`}
                        >
                            {renderStep()}
                        </div>

                        {/* 步骤指示器 */}
                        <div className="onboarding-dots" role="tablist" aria-label="引导步骤">
                            {STEPS.map((step, index) => (
                                <button
                                    key={index}
                                    className={`onboarding-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
                                    onClick={() => {
                                        setDirection(index > currentStep ? 'forward' : 'backward');
                                        setCurrentStep(index);
                                        setAnimKey(prev => prev + 1);
                                    }}
                                    role="tab"
                                    aria-selected={index === currentStep}
                                    aria-label={`第 ${index + 1} 步: ${step.title}`}
                                />
                            ))}
                        </div>

                        {/* 操作按钮 */}
                        <div className="onboarding-actions">
                            {/* 上一步 */}
                            {!isFirstStep ? (
                                <button
                                    onClick={handlePrev}
                                    className="onboarding-btn-secondary"
                                    aria-label="上一步"
                                >
                                    <span className="flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                        </svg>
                                        上一步
                                    </span>
                                </button>
                            ) : (
                                <div />
                            )}

                            {/* 下一步 / 完成 */}
                            <button
                                onClick={isLastStep ? handleComplete : handleNext}
                                className="onboarding-btn-primary"
                                aria-label={isLastStep ? '开始使用' : '下一步'}
                            >
                                <span>{isLastStep ? '开始使用' : '下一步'}</span>
                                {!isLastStep && (
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                    </svg>
                                )}
                                {isLastStep && (
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default OnboardingGuide;
