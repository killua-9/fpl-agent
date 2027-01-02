# fpl-agent
FPL projection model and daily report for Hold My Tzoli

## Executor (makes the transfers)
`execute.mjs` applies a decision file in `decisions/gwNN.json` to the FPL team: transfers, starting XI, bench order, captain and vice. It plays a chip only when `model/chip-plan.json` schedules it, refuses more than one -4 hit whatever the file says, refuses flagged incoming players, and stops within 10 minutes of the deadline. Pushing a decision file runs `.github/workflows/execute.yml`; changes are made only if the file says `"apply": true`. Each run writes `reports/executions/gwNN.json`, and any failure opens a GitHub issue.

Sign-in: run `node tools/fpl-login.mjs` on your own computer (fresh private window, close it straight away). It stores the `FPL_REFRESH_TOKEN` repository secret. FPL rotates the token on every use, so the workflow keeps the latest one in its cache, encrypted with that secret, and checks the sign-in every morning. Repeat the login if the morning check opens an issue, or about every six months.

## Self-review and learning (v1.5)

After every finished, data-checked gameweek, `review.mjs` writes `reports/reviews/gwNN.md` (and `.json`): the score against projection and against normal variance, rank and league movement, and where the points went (lineup, armband, bench, transfers, players who were expected to play and did not, and any departure from the model's last pre-deadline view).

It then refits three things from every stored pre-deadline snapshot: a per-position points calibration, a mapping of the model's probability of playing onto what actually happened, and the weight placed on FPL's own `ep_next`. A change is adopted only when it beats the current model on gameweeks it was not fitted on (leave-one-gameweek-out, needs three finished gameweeks), is shrunk towards no change, and moves a capped step per review. Results go to `model/params.json`, which `fpl.mjs` reads; every change is logged in `model/changelog.md`.

`model/lessons.md` holds automated findings (regenerated each review) and reflections written by the deadline agent on its own judgement calls. The deadline agent reads it before every decision.

## Chip planner (v1.8)

`lib/chips.mjs`, called from `fpl.mjs`, values each remaining chip in every gameweek of an 8-gameweek chip horizon from the model's own projections (transfer and line-up advice still uses the 6-gameweek horizon): Triple Captain as the armband value with vice cover, Bench Boost as the four bench players' projection after the best plan, Free Hit as the best one-week squad less the best plan, and Wildcard as the 6-gameweek gain of the wildcard squad over the best plan. Double and blank gameweeks come through the projections. It tries every order of the remaining chips (one chip per gameweek, Triple Captain, Bench Boost and Free Hit valued on the wildcard squad when a Wildcard comes first) and reports the best schedule, its value, each chip's hold value and the cost of holding it (`CHIP PLANNER` in `reports/latest.txt`, `chip_planner` in `reports/latest.json`). A chip is never held past its last playable gameweek.

On every model run it writes `model/chip-plan.json` for a chip whose best gameweek is within the next 4 gameweeks and beats its best later gameweek in the horizon by at least 3 points, or whose last playable gameweek is within the next 4. Entries it writes are listed under `auto`. It never adds, removes or changes an entry for a gameweek whose deadline has passed, that is within 30 hours of its deadline, or that has a decision file or an applied execution; never touches entries written by hand; and never puts two chips in one gameweek or the same chip twice in one half. Tests: `node test-chips.mjs`.
