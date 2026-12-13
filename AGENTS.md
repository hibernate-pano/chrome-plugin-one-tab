# AGENTS.md — TapStack

给在本仓库里动手的智能体，四件事（都可被抓到、但抓不到「做过头」的那一面）：

- **历史记录是冻结的，别为了「让守卫变绿」去改写它。** `docs/audit-*` `health-check-*` `expert-audit-*` `deep-audit-*` `docs/RELEASE-NOTES.md` `.ai-logs/**` 记录的是过去发生的事；即使措辞不符合现行标准，也不要把它逐行改成今天的标准 —— 那是改历史，不是修 bug。
- **作废计划在 `docs/archive/`**（`v2-plan.md`、`rebuild-plan.md` 文首均有「整体作废」声明）：不要当现行依据引用。
- **三条文档门禁**：`tests/releaseStatusWording.test.ts`（§2 状态四措辞）、`tests/docsDeadLinks.test.ts`（内部死链）、`tests/deprecatedDocsArchived.test.ts`（作废归档）。这三点是机器可抓的，别在别处重复文字提醒。
- 发版状态措辞以 `RELEASE-RECORD-STANDARD.md` §2 为准；措辞标准只对**新增/最新一版**生效（旧台账行冻结，回填历史不是你的任务）。
