# 智能体文本审计 · Markdown 盘点表（item 229 Task A）

> **审计基线**：立项时 `origin/main`（PR #23 base）commit `572338093873d15140537c05ea020032aea1d01c` 的 **93 份** git 跟踪 `.md`
> （`git ls-tree -r --name-only 572338093873d15140537c05ea020032aea1d01c`）。
> 本清单自身、以及同为本次新增的 `AGENTS.md` 是**交付物**，不在该 base 树内，故不计入这 93 份。
>
> **字节数口径**：逐份对 base 树的 blob 实测 —— `git show 572338093873d15140537c05ea020032aea1d01c:<path> | wc -c`（UTF-8 字节），非估算；**合计 = 下表各行实际之和**。
> 表内路径一律用 **base 树路径**（两份作废计划写 `docs/v2-plan.md` / `docs/rebuild-plan.md`，即移动前的位置；本 PR 随后才把它们 `git mv` 进 `docs/archive/`）。
>
> **分类图例**：
> - **台账** — `docs/RELEASE-NOTES.md`（逐版工程流水）
> - **商店文案** — `CHROMEWEBSTORE.md`（提交商店的用户视角文案源）
> - **规范** — `RELEASE-RECORD-STANDARD.md`（发版记录标准，本审计的规则来源）
> - **历史审计** — `docs/audit-*` `health-check-*` `expert-audit-*` `deep-audit-*` `arch-review-*` `qa-review-*` `recheck-*`
> - **已作废计划** — 文首有「整体作废」声明、已被取代的计划（本 PR 随后将其 `git mv` 进 `docs/archive/`）
> - **有效说明** — `README.md` 等现行说明
> - **其他** — 其余（括号内为细分：计划/方案/设计/施工单/AI 工作日志/输出分析/设计存档）

## 分类汇总

| 分类 | 份数 | 字节数 |
|---|---:|---:|
| 台账 | 1 | 648,832 |
| 商店文案 | 1 | 158,050 |
| 规范 | 1 | 15,203 |
| 历史审计 | 27 | 946,441 |
| 已作废计划 | 2 | 46,380 |
| 有效说明 | 1 | 22,423 |
| 其他 | 60 | 795,094 |
| **合计** | **93** | **2,632,423** |

`其他`（60 份）细分：AI 工作日志 43、实现计划 4、设计规范 3、输出分析 3、计划·部分作废 2、计划·已执行决策记录 1、方案·已实现 1、设计·部分作废 1、施工单·历史 1、设计存档（决策记录）1。

## 逐份清单（93 份）

| # | 路径 | 字节数 | 分类 |
|---|---|---:|---|
| 1 | `.ai-logs/2026-10-09-102532-expert-team-agents.md` | 5587 | 其他（AI 工作日志） |
| 2 | `.ai-logs/2026-10-09-102551-probe-agent.md` | 1628 | 其他（AI 工作日志） |
| 3 | `.ai-logs/2026-10-09-103329-data-safety-expert-verify.md` | 1067 | 其他（AI 工作日志） |
| 4 | `.ai-logs/2026-10-09-110000-cleanup-bloat.md` | 5217 | 其他（AI 工作日志） |
| 5 | `.ai-logs/2026-10-09-110348-tapstack-security-compliance-review.md` | 8923 | 其他（AI 工作日志） |
| 6 | `.ai-logs/2026-10-09-111351-architecture-quality-review.md` | 3166 | 其他（AI 工作日志） |
| 7 | `.ai-logs/2026-10-09-113000-full-expert-health-check.md` | 12195 | 其他（AI 工作日志） |
| 8 | `.ai-logs/2026-10-09-113533-data-loss-defense-audit.md` | 5996 | 其他（AI 工作日志） |
| 9 | `.ai-logs/2026-10-09-114507-interaction-honesty-audit.md` | 1706 | 其他（AI 工作日志） |
| 10 | `.ai-logs/2026-10-09-120000-positioning-audit.md` | 3519 | 其他（AI 工作日志） |
| 11 | `.ai-logs/2026-10-09-133751-fix-four-p0.md` | 12361 | 其他（AI 工作日志） |
| 12 | `.ai-logs/2026-10-09-145224-fix-p1-p2-continued.md` | 11674 | 其他（AI 工作日志） |
| 13 | `.ai-logs/2026-10-09-151135-four-decisions-executed.md` | 8849 | 其他（AI 工作日志） |
| 14 | `.ai-logs/2026-10-09-153727-p14-and-remaining-p2.md` | 9511 | 其他（AI 工作日志） |
| 15 | `.ai-logs/2026-10-09-162809-deadcode-and-constants.md` | 8357 | 其他（AI 工作日志） |
| 16 | `.ai-logs/2026-10-09-163639-release-1.22.16.md` | 5025 | 其他（AI 工作日志） |
| 17 | `.ai-logs/2026-10-11-092500-review-and-fix-drag-sync-watermark.md` | 8725 | 其他（AI 工作日志） |
| 18 | `.ai-logs/2026-10-11-093500-review-issues-and-remediation-patterns.md` | 18290 | 其他（AI 工作日志） |
| 19 | `.ai-logs/2026-10-11-193000-release-1.22.17.md` | 3292 | 其他（AI 工作日志） |
| 20 | `.ai-logs/2026-10-11-210000-auto-sync-default-off.md` | 8993 | 其他（AI 工作日志） |
| 21 | `.ai-logs/2026-10-11-223000-auto-sync-review-findings.md` | 8445 | 其他（AI 工作日志） |
| 22 | `.ai-logs/2026-10-11-230000-release-1.23.0.md` | 4217 | 其他（AI 工作日志） |
| 23 | `.ai-logs/2026-10-11-234000-execute-cloud-migration-1.23.0.md` | 6802 | 其他（AI 工作日志） |
| 24 | `.ai-logs/2026-10-12-001000-publish-1.23.0-to-store.md` | 5278 | 其他（AI 工作日志） |
| 25 | `.ai-logs/2026-10-12-004000-full-expert-health-check.md` | 6301 | 其他（AI 工作日志） |
| 26 | `.ai-logs/2026-10-12-013000-fix-p0-1-and-p0-2.md` | 5273 | 其他（AI 工作日志） |
| 27 | `.ai-logs/2026-10-12-115939-self-audit-corrections.md` | 5240 | 其他（AI 工作日志） |
| 28 | `.ai-logs/2026-10-13-181215-verification-and-error-index.md` | 7172 | 其他（AI 工作日志） |
| 29 | `.ai-logs/2026-10-13-183500-research-webdav-backends.md` | 5106 | 其他（AI 工作日志） |
| 30 | `.ai-logs/2026-10-13-184035-webdav-selfhost-sync-plan.md` | 9087 | 其他（AI 工作日志） |
| 31 | `.ai-logs/2026-10-13-190800-webdav-plan-decisions-and-correction.md` | 6499 | 其他（AI 工作日志） |
| 32 | `.ai-logs/2026-10-13-192500-webdav-phase0-1-build.md` | 8000 | 其他（AI 工作日志） |
| 33 | `.ai-logs/2026-10-13-194500-webdav-adapter.md` | 7294 | 其他（AI 工作日志） |
| 34 | `.ai-logs/2026-10-13-200000-webdav-local-e2e.md` | 6701 | 其他（AI 工作日志） |
| 35 | `.ai-logs/2026-10-13-210000-webdav-phase2-3-complete.md` | 8122 | 其他（AI 工作日志） |
| 36 | `.ai-logs/2026-10-14-195111-fix-webdav-p0-p1-p2.md` | 4058 | 其他（AI 工作日志） |
| 37 | `.ai-logs/2026-10-14-213837-fix-sync-gate-blocked-webdav.md` | 4454 | 其他（AI 工作日志） |
| 38 | `.ai-logs/2026-10-14-214500-lessons-distilled-to-memory.md` | 3001 | 其他（AI 工作日志） |
| 39 | `.ai-logs/2026-10-14-220500-jianguoyun-live-verify.md` | 2923 | 其他（AI 工作日志） |
| 40 | `.ai-logs/2026-10-23-145013-deep-health-check-round51.md` | 16612 | 其他（AI 工作日志） |
| 41 | `.ai-logs/2026-11-13-202712-review-recent-changes.md` | 3502 | 其他（AI 工作日志） |
| 42 | `.ai-logs/research-sync-products.md` | 44426 | 其他（AI 工作日志） |
| 43 | `.ai-logs/research-webdav-backends.md` | 31579 | 其他（AI 工作日志） |
| 44 | `CHROMEWEBSTORE.md` | 158050 | 商店文案 |
| 45 | `README.md` | 22423 | 有效说明（产品说明） |
| 46 | `RELEASE-RECORD-STANDARD.md` | 15203 | 规范 |
| 47 | `docs/RELEASE-NOTES.md` | 648832 | 台账 |
| 48 | `docs/arch-review-webdav-2026-10-14.md` | 7951 | 历史审计 |
| 49 | `docs/audit-2026-10-20-round1.md` | 45206 | 历史审计 |
| 50 | `docs/audit-2026-10-20-round2.md` | 16485 | 历史审计 |
| 51 | `docs/audit-2026-10-22-architect.md` | 46540 | 历史审计 |
| 52 | `docs/audit-2026-10-22-data-safety.md` | 42503 | 历史审计 |
| 53 | `docs/audit-2026-10-22-onboarding-honesty.md` | 37440 | 历史审计 |
| 54 | `docs/audit-2026-10-22-product-director.md` | 43586 | 历史审计 |
| 55 | `docs/audit-2026-10-22-round41.md` | 15992 | 历史审计 |
| 56 | `docs/audit-2026-10-22-round42.md` | 46261 | 历史审计 |
| 57 | `docs/audit-2026-10-22-ui-visual.md` | 47022 | 历史审计 |
| 58 | `docs/audit-2026-10-23-architect.md` | 45894 | 历史审计 |
| 59 | `docs/audit-2026-10-23-data-safety.md` | 104788 | 历史审计 |
| 60 | `docs/audit-2026-10-23-onboarding-honesty.md` | 53454 | 历史审计 |
| 61 | `docs/audit-2026-10-23-product-director.md` | 78853 | 历史审计 |
| 62 | `docs/audit-2026-10-23-regression.md` | 97278 | 历史审计 |
| 63 | `docs/audit-2026-10-23-round53.md` | 11551 | 历史审计 |
| 64 | `docs/audit-2026-10-23-round54.md` | 10416 | 历史审计 |
| 65 | `docs/audit-2026-10-23-ui-visual.md` | 45882 | 历史审计 |
| 66 | `docs/audit-2026-10-25-local-first.md` | 8507 | 历史审计 |
| 67 | `docs/deep-audit-2026-10-05-pm.md` | 15850 | 历史审计 |
| 68 | `docs/dev-plan-2026-09-27.md` | 11856 | 其他（计划·部分作废） |
| 69 | `docs/dev-plan-2026-10-05.md` | 11090 | 其他（计划·部分作废） |
| 70 | `docs/expert-audit-2026-10-07.md` | 20019 | 历史审计 |
| 71 | `docs/expert-audit-2026-10-19.md` | 27934 | 历史审计 |
| 72 | `docs/health-check-2026-10-05-v1.22.11.md` | 28569 | 历史审计 |
| 73 | `docs/health-check-2026-10-05.md` | 18136 | 历史审计 |
| 74 | `docs/health-check-2026-10-06-expert-team.md` | 13962 | 历史审计 |
| 75 | `docs/qa-review-webdav-2026-10-14.md` | 8919 | 历史审计 |
| 76 | `docs/rebuild-plan.md` | 11465 | 已作废计划（文首「整体作废」声明） |
| 77 | `docs/recheck-webdav-2026-10-14.md` | 7443 | 历史审计 |
| 78 | `docs/slim-down-plan.md` | 12201 | 其他（计划·已执行决策记录） |
| 79 | `docs/superpowers/plans/2026-09-07-sync-phase1-single-writer.md` | 67803 | 其他（实现计划） |
| 80 | `docs/superpowers/plans/2026-09-09-sync-phase2-op-stamp.md` | 73061 | 其他（实现计划） |
| 81 | `docs/superpowers/plans/2026-10-25-quiet-success.md` | 46323 | 其他（实现计划） |
| 82 | `docs/superpowers/plans/2026-10-26-cleanup-old-sessions.md` | 32367 | 其他（实现计划） |
| 83 | `docs/superpowers/specs/2026-09-07-sync-single-writer-op-stamp-design.md` | 13197 | 其他（设计规范） |
| 84 | `docs/superpowers/specs/2026-10-25-quiet-success-design.md` | 30774 | 其他（设计规范） |
| 85 | `docs/superpowers/specs/2026-10-26-cleanup-old-sessions-design.md` | 10373 | 其他（设计规范） |
| 86 | `docs/ui-rollback-2026-10-24.md` | 15263 | 其他（施工单·历史） |
| 87 | `docs/v2-plan.md` | 34915 | 已作废计划（文首「整体作废」声明） |
| 88 | `docs/webdav-selfhost-sync-plan.md` | 55952 | 其他（方案·已实现） |
| 89 | `docs/y-shadow-v2.md` | 6294 | 其他（设计·部分作废） |
| 90 | `outputs/branch-diff-analysis-webdav-primary-vs-main.md` | 23088 | 其他（输出分析） |
| 91 | `outputs/merge-checklist-webdav-primary-2026-10-17.md` | 14456 | 其他（输出分析） |
| 92 | `outputs/remediation-plan-2026-10-18.md` | 13245 | 其他（输出分析） |
| 93 | `store-assets/logo-redesign/README.md` | 3578 | 其他（设计存档（决策记录）） |

## 说明

- 本表量的是 **PR base 树（commit `572338093873d15140537c05ea020032aea1d01c`）**：所有字节数由 `git show 572338093873d15140537c05ea020032aea1d01c:<path> | wc -c` 逐份实测，合计 `2,632,423` = 下表各行之和（已用脚本复核）。
- 本 PR 随后把两份作废计划 `git mv` 进 `docs/archive/`（`docs/v2-plan.md` → `docs/archive/v2-plan.md`，`docs/rebuild-plan.md` → `docs/archive/rebuild-plan.md`），**只移动、未删任何内容**；本表按 base 口径记其移动前路径，故与移动后路径不同属预期。
- 本次仅 `README.md` 内容有改动（原 `docs/v2-plan.md` 行内路径改为 `docs/archive/v2-plan.md`，+8 字节），base 口径记的是改动前的 22,423。
- `docs/dev-plan-2026-09-27.md` 与 `docs/dev-plan-2026-10-05.md` 文首只是**部分**工作包作废（其余标注 ✅ 仍有效），且被 `tests/docsAlignment.test.ts` 作为内容断言来源，故**不**归档，列在「其他·计划·部分作废」。
- 两类 `.html`（`docs/health-check-2026-10-12-expert-team.html`、`docs/verification-report-2026-10-13.html`）不在 `.md` 口径内，未计入本表。
