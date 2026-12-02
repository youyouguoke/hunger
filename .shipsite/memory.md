# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-02 · Maker chose build: A committed source tree that passes build_check end to end: (1) BEFORE anything else, commit the existing complete source tree (all 5 routes, chrome, plague-yea — why: The build failed on 14 source-side findings (js admission, copy renderer, section anchors, mobile hero, contact overflow) plus an unapplied D1 migration, not on any wrong upstream decision — the plan, copy and design all passed their checks (from run_fa10cdd2-bd8)

## Open issues
- 2026-12-02 · Build-check findings to fix in source this run: shared copy renderer (raw_copy_prose ContactPage.tsx:57 + markdown-link-leak on /); section ids for every frozen content section on / #live-data #how-we-verify #beginner-ti — why: The build check failed on these 14 findings and the version was never deployed; QA reads exported HTML ids before scripts run. (from run_fa10cdd2-bd8)
- 2026-12-02 · repository_not_bound blocks every runner tool (run_command, quick_check): report_repository says bound:true for youyouguoke/hunger but the repo is EMPTY (GET /branches = [], size 0) — likely no commit to check out; platf — why: The next run must not relearn the refusal, must not redo the chrome/h1 fixes, and must know the repo is empty so it can tell the platform the real root cause; the fixes are in source but unverified by any build. (from run_fa10cdd2-bd8)
- 2026-12-02 · The runner refused every run_command with a sticky repository_not_bound through turns 1–2 — including two attempts AFTER report_repository bound youyouguoke/hunger (bound:true) — so the full source tree (5 pages, chrome, — why: The next run must trust nothing sight-unseen: start with npm run build + quick_check, create the D1 database and record its binding in wrangler.toml ([env.preview] and [env.production]) and apply migrations before QA, then run_build_check. Also: the comp drew  (from run_fa10cdd2-bd8)

## Lessons
- 2026-12-02 · A Worker-only site still needs three source files for QA's backend-behavior smoke: db/schema.sql (applied to an empty throwaway D1; keep it exactly equal to migrations/), backend-manifest.json (contract shipsite.backend- — why: Turn 3 of run_cae4107b-54a lost a build check to exactly this: only migrations/ existed, the smoke D1 stayed empty and POST /api/_site/events 500'd; db/schema.sql + backend-manifest.json + /api/health fixed it and quick_check full went green in 18s. (from run_cae4107b-54a)
- 2026-12-02 · repository_not_bound here means "repo has no commit to check out", not "repo unbound": report_repository said bound:true while /branches was []. First move after this refusal is to COMMIT the existing source tree with th — why: Run run_fa10cdd2-bd8 burned its whole budget on the refusal while all 5 routes, chrome, design CSS, ledger tool and Worker routes sat complete-but-uncommitted in source; the maker decision (2026-12-02) sent one build+build_backend run with commit-first as step (from run_fa10cdd2-bd8)
- 2026-12-02 · HUNGER 攻略站设计定案：瘟疫年台账方向（深乌木 #14120f/骨白/黄铜戳记/血红主按钮，Cinzel+Public Sans），首屏即核验事实台账（dataset-query），手机端隐藏英雄主图保证台账在上半屏；素材只用官方 Steam 商店 6 图，地图标记代码绘制。 — why: check_design 通过、render 1 已出图并按控件表修复（pressed 态、字号收敛、手机台账可见）；QA 以此文档为准，后续构建不得重学或改动这些定案。 (from run_d3c05209-4ef-design)
