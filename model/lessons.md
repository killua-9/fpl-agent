# FPL agent lessons

Read before every deadline decision.

## Automated findings

Regenerated after every review from reports/reviews/.

- Season to date over 11 reviewed gameweek(s): lineup regret 80, captain regret 69, bench points unused 132, transfers net -2.0, minutes-miss cost 0.0.
- Projection check over the last 6 gameweeks: the fielded side was projected 370.7 and scored 382 (+1.9 a gameweek; below projection in 3 of 6; combined z 0.18). Within what variance can explain.
- Team-news calls: 2 so far; error 0.034 for the news calls against 0.106 for the model alone (Brier score, lower is better). Too few calls to judge yet.
- Departures from the model: 7, net +15.0 points. A persistent negative total means judgement overrides are costing points and the bar for overriding should rise; a positive total means the news layer is adding value.
- 10+ points left on the bench in 2 of the last 4 gameweeks. Bench spend may be too high, or the XI selection is not trusting bench players who are starting.
- Calibration in force: GK a -0.07 b 1.02, DEF a -0.06 b 0.95, MID a 0.16 b 0.88, FWD a 0.06 b 0.97; minutes mapping active; ep_next blend 0.21. 

## Reflections

Written by the deadline agent after each review, newest first. Each entry names what went wrong in its own judgement, the evidence, and the rule it will apply from now on. Rules here are advisory to the judgement layer; they do not change model code.

### GW18 reflection (31 December 2026)

Result: 65 with the Free Hit (no hit) against 62.5 projected for the side fielded (plus 0.2 standard deviations, variance); gameweek average 56; overall rank 1,907,665 to 1,815,841; Mane League 25th to 23rd, 132 behind the leader (the leader extended the gap from 114).

Judgement layer: the planned Free Hit was played and verified, built from the model's FREE HIT SQUAD line with four news or rule-based changes. Maddison was dropped on predicted line-ups (written as 75% play, 30% start): he played 17 minutes for 0 points, a correct call. Verbruggen was left out to avoid three Brighton defensive starters; Trafford scored 6 against Verbruggen's 2 (+4). Rogers was started over Silva under the Mane League cover rule (54% league, 64% elite ownership, within 0.4 projected points): Rogers 16, Silva 9 on the bench (+7 on the XI). Rudoni was left out because his start was unconfirmed; he started and scored 9, but as the fifth midfielder he would have sat on the bench, so the cost was nil in counted points. That last exclusion was a doubt rather than a confirmed absence and did not meet the bar set in the GW17 reflection. The armband followed the arithmetic (Haaland 7.4 against N.Jackson 5.4) and Haaland blanked with 2; Rogers at 4.2 projected was not a credible captain, so the 14-point captain regret is variance. Wirtz, sold in the Free Hit squad, scored 16 after missing GW17 through illness; the brief named this risk, and the sale came from the model's own Free Hit line.

Evidence: departures from the model returned +16 this week and the automated total is now +15 over 7. Team-news calls score 0.034 against 0.106 for the model alone (two calls). The six-gameweek projection check (combined z 0.18) is not systematic. The 19 points left on the bench came mainly from Silva (9) behind Hill, who was withdrawn at half-time after 44 minutes, which was not foreseeable before the deadline.

No rule change: decisions were sound and the overrides added value. Keep to the GW17 bar: leave a model pick out only for a confirmed absence or a confirmed bench role, not an unconfirmed start. GW19 is the planned Triple Captain, the last first-half chip: captain the highest armband value, re-check his fitness and start in the FINAL run, and use the two free transfers on the reverted squad.

### GW17 reflection (28 December 2026)

Result: 53 with the Wildcard (no hit) against 59.1 projected for the side fielded (minus 0.5 standard deviations, variance); gameweek average 60; overall rank 1,532,813 to 1,907,665; Mane League 22nd to 25th, 114 behind the leader; knockout league 15th to 17th.

Judgement layer: the planned Wildcard was played and verified, built from the model's WILDCARD SQUAD line (6-GW 286.8 against 279.6 for the best ordinary plan). The review records six departures worth -10 because it compares the Wildcard with the model's one-transfer view (Van Hecke to Silva); that comparison is a chip artefact, not a news override, and a Wildcard is judged over six gameweeks, not one. In this gameweek the outgoing players hauled (Van Hecke 9, N.Jackson 9, Vuskovic 8, Verbruggen 7) and the incoming ones blanked, so transfers returned -17; the model's own final XI would have scored 64. The armband followed the arithmetic: Haaland 12 with the armband, captain regret 0. Goalkeeper choice followed the projection (Trafford 4.6 against Kinsky 3.5); Kinsky scored 10 on the bench, which with Gomez, Silva and Tavernier left 16 unused and lineup regret of 10.

Evidence: Wirtz's 19 minutes came from illness; he was left on the bench at Hull, and Iraola said he could not train the day before. That news surfaced with the team sheet on 26 December, after the 11:00 UTC deadline, so it was not foreseeable. Every other starter played 70 minutes or more. The six-gameweek projection check (combined z -0.34) is not systematic. The reserve goalkeeper outscoring the starter is now a recurring pattern (GW8, GW9, GW11, GW12, GW13, GW17), but every choice followed the projection and the direction has flipped often enough that it would not have changed a decision.

No rule change: decisions were sound and followed the chip plan; the one-week loss is variance on a six-week move. Note that the automated departures total is now -1.0 over 6, solely because of the Wildcard comparison; the deadline rule still applies as written, so from GW18 only confirmed absences, not doubts, justify overriding the model. GW18 is the planned Free Hit: start from the FREE HIT SQUAD line, value only GW18, and expect the review to record the Free Hit squad as departures in the same way.

### GW16 reflection (22 December 2026)

Result: 96 with the Bench Boost (no hit) against 75.9 projected for the side fielded (plus 1.3 standard deviations, plausibly variance); gameweek average 68; overall rank 1,983,946 to 1,532,813; Mane League 25th to 22nd, 104 behind the leader (gap up from 93, as the leader scored 119); knockout league 18th to 15th.

Judgement layer: the planned Bench Boost was played and verified. The one free transfer departed from the model's last view (M.Sangaré to Ødegaard) and went Konsa to Vuskovic, because in a Bench Boost week the 15-player total is what scores (+2.2 on that total) and Konsa was missing from predicted line-ups after two blank-minute weeks at Arsenal. Vuskovic scored 6 and Konsa 1, so the transfer returned +5; the model's alternative would have returned 0 (Ødegaard 2, Sangaré 2). The model's own recommended XI would have scored 83 against our 96. The armband followed the arithmetic (Haaland 7.0); he scored 13 (26 with the armband). The hindsight best, Barnes (18, projected 4.3), was not a credible armband pick. The bench scored 9, all of it counted.

Evidence: the Konsa minutes call was wrong in itself (he played 90 minutes), so the gain came from Vuskovic's clean-sheet return rather than from the rotation read; the 15-player arithmetic alone justified the move. Every one of the 15 played, which is what a Bench Boost needs. The six-gameweek projection check (combined z -1.19) is not systematic, and departures from the model now total +9 over 5.

No rule change: decisions were sound and followed the chip plan. Arsenal rotation remains an automated watch item, but Konsa's 90 minutes this week weakens it; weigh it only alongside predicted line-ups. GW17 is the planned Wildcard: build from the WILDCARD SQUAD line, favour nailed starters, and keep no more than two starters from one defence.

### GW15 reflection (15 December 2026)

Result: 71 (no hit) against 56.3 projected for the side fielded (plus 1.1 standard deviations, plausibly variance); gameweek average 55; overall rank 2,313,013 to 1,983,946; Mane League 30th to 25th, 93 behind the leader; knockout league 22nd to 18th.

Judgement layer: one free transfer (Rogers to Gibbs-White), the model's best plan (273.5 against 271.1 for rolling; the best hit plan, 272.7, was below the threshold). It returned -8 against a projected +1.4: Rogers scored 10 after his sale, Gibbs-White 2. No news override was made, so there were no departures from the model. The armband followed the arithmetic (Haaland 6.5); he scored 6 (12 with the armband). The hindsight best, N.Jackson (20, projected 3.4 and benched behind Barry at 4.4), was not a credible armband or starting pick at the deadline. Goalkeeper choice followed the projection and was right (Verbruggen 2, Kinsky 0). Bench order was the model's.

Evidence: Van Hecke got no minutes despite starting in the XI; the FINAL check found him unflagged and in predicted line-ups, and a post-review search found no pre-deadline report of an absence, so this was not foreseeable. N.Jackson came on as first autosub and supplied 20 points, so the minutes-miss cost was 0 and the bench order worked as intended. Konsa's 0 minutes (second time, after GW13) again cost nothing from the bench; the automated ARS rotation finding already covers this, and it should weigh in any choice between Konsa and another bench or starting defender. The six-gameweek projection check (combined z -1.16) is not systematic. No defence held three starters, so the GW12 concentration watch was not triggered.

No rule change: decisions were sound and the transfer loss was variance on a marginal move. GW16 is the planned Bench Boost: Konsa's rotation risk makes him the first candidate to replace if the free transfer is best spent on the bench.

### GW14 reflection (7 December 2026)

Result: 54 (no hit) against 58.4 projected for the side fielded (minus 0.4 standard deviations, variance); gameweek average 48; overall rank 2,572,042 to 2,313,013; Mane League 28th to 30th, 92 behind the leader (gap down from 98).

Judgement layer: one free transfer (Mbeumo to Barnes), executed early in the draft run for price protection (Barnes under strong rise pressure, Mbeumo under strong fall pressure). Both scored 2, so the move returned 0 points against a projected +2.4, while protecting team value. No news override and no hit, so there were no departures from the model; the model's own final XI would also have scored 54, and rolling the transfer 55. The armband followed the arithmetic (Haaland 5.8 projected, 6 points); the hindsight best, Gabriel (10, projected 4.4), was never a credible armband pick. Goalkeeper choice followed the projection and was right this time (Verbruggen 9 against Kinsky 3).

Evidence: lineup regret was only 4 and captain regret 4. The 11 unused bench points were spread evenly (Kinsky 3, Konsa 3, Rogers 3, Sangare 2), so no single ordering or selection call cost more than 2 points; this is the bench simply all playing, not a misjudged starter. The blanks (Hill 1, Jackson 1, Barnes 2, Tavernier 2) had no pre-deadline warning; every starter played. No defence held three starters, so the GW12 concentration watch was not triggered.

No rule change: variance, with sound decisions. The repeated automated bench flag has, across GW11 to GW14, come from goalkeeper coin-flips and evenly scoring benches rather than misordering; revisit bench spend only if a review shows a benched player clearly ahead on projection outscoring a starter.

### GW13 reflection (5 December 2026)

Result: 43 (no hit) against 58.5 projected for the side fielded (minus 1.3 standard deviations, plausibly variance); gameweek average 43; overall rank 2,396,546 to 2,572,042; Mane League 25th to 28th, 98 behind the leader.

Judgement layer: one free transfer (Vuskovic to Hill), executed early in the draft run; Hill scored 8 against Vuskovic's 5 (+3, projected +2.2). The FINAL run moved the armband from Van Hecke to Haaland because the fresh report put Haaland ahead (5.7 against 5.4); Haaland scored 8 (16 with the armband), Van Hecke 0 in 45 minutes, so following the latest armband arithmetic rather than the draft gained 8. Captain regret was 0 (Hill, the hindsight best, also scored 8). No hit was considered and no news override was made, so there were no departures from the model. Bench order was the model's.

Evidence: the 12 points of lineup regret and 16 unused on the bench came mainly from Verbruggen (10, projected 3.6) behind Kinsky (3, projected 4.4), a projection gap of 0.8 in the starter's favour, and from Mbeumo (4) behind short-shift starters. Konsa's 0 minutes was not foreseeable as an absence: he was unflagged at 100% with only a watchlist rotation tag at the FINAL check, and Gross (3) came on as autosub, so the minutes-miss cost was 0. Van Hecke's half-time withdrawal and Tavernier's 28 minutes had no pre-deadline warning. The reserve goalkeeper has outscored the starter in four of the last five reviewed gameweeks, but in each case the choice followed the projection and the gaps flipped direction; that is not yet evidence that would have changed a decision. No defence held three starters, so the GW12 concentration watch was not triggered.

No rule change: variance, with sound decisions. The GW12 watch on defensive concentration stays in force. Keep re-checking the armband in the FINAL run against the freshest report, as this week's switch showed.

### GW12 reflection (30 November 2026)

Result: 47 (no hit) against 60.7 projected for the side fielded (minus 1.1 standard deviations, plausibly variance); gameweek average 46; overall rank 2,280,141 to 2,396,546; Mane League 27th to 25th, 91 behind the leader.

Judgement layer: one free transfer (Calvert-Lewin to N.Jackson). The two-transfer plan with a hit gained 0.0 over the best free plan, so the threshold ruled it out. The model's last pre-deadline view (Mbeumo to Le Fee, Calvert-Lewin to Isak) would have scored no better: Le Fee 1, Isak 2, and the model's recommended XI would have scored 39 against our 47, so the recorded departure was worth 0 this week and positive against the model's full alternative. The transfer itself lost 5 (Calvert-Lewin 7 after sale, Jackson 2), against a projected gain of 0.9; that is noise on a marginal move. Captaincy followed the armband arithmetic in a flat field (Barry 5.6, Jackson 5.5, Vuskovic 5.4); Barry scored 2. The hindsight best, Tavernier (10), projected 4.6 and was not a foreseeable armband pick. Bench order was the model's; the 12 unused were Kinsky 6 (projected 4.1 against Verbruggen 5.0, not a coin-flip this time), Sangare 3, Rogers 2, Mbeumo 1.

Evidence: every starter played (Vuskovic 43 minutes was the only short shift, with no pre-deadline warning), so there was no news or minutes miss. Brighton again provided three blanking starters (Verbruggen, Vuskovic, Gross) and Arsenal two (Gabriel, Konsa), the same defensive concentration noted in GW11. The automated finding of 6+ armband regret in four successive gameweeks reflects flat captaincy projections, where hindsight regret is structurally large; in none of the four was a higher-scoring alternative ahead on armband value at the deadline.

No rule change: variance, with sound decisions. Watch: Brighton and Arsenal defensive stacks have now blanked together in GW11 and GW12; when the model's plan keeps three or more starters from one defence, state the concentration in the brief and prefer the less concentrated plan among those within 1.0 net point. Revisit captaincy only if a review shows a rejected candidate led on armband value and outscored the pick.

### GW11 reflection (24 November 2026)

Result: 34 (no hit) against 67.9 projected for the side fielded (minus 2.5 standard deviations); overall rank 2,184,887 to 2,280,141; Mane League 25th to 27th, 86 behind the leader.

Judgement layer: one transfer (Diop to Konsa) within the free transfer. The model's top plan added Calvert-Lewin to N.Jackson for a -4, but its gain was 0.2 points, far below the 2.0 hit threshold, so declining it followed the rule rather than a news override; the departure was worth +7 (Calvert-Lewin 9 on the bench, Jackson 2, plus the 4 saved). Captaincy followed the armband arithmetic (Gabriel 6.9 against Haaland 6.5); Gabriel scored 1, Haaland 2, so the template alternative would have gained only 2. Tavernier's 8 was not a foreseeable armband pick. Bench order was the model's; the 18 unused came from Calvert-Lewin (9, behind Barry projected 5.7 against 3.6) and Kinsky (7, behind Verbruggen 4.9 against 4.3).

Evidence: every starter played 60+ minutes, so there was no minutes or news miss. The shortfall was correlated defensive failure: Arsenal drew 2-2 at Newcastle (Gabriel as captain and Konsa) and Brighton lost 0-2 at Hull (Verbruggen, Vuskovic, Gross), so five starters and the armband sat in two defences that both conceded. That is concentration risk, not a judgement error that pre-deadline information would have exposed. The reserve goalkeeper has now outscored the starter in three of four reviewed gameweeks, but each choice was a near coin-flip.

No rule change: variance, amplified by correlated defensive stacks. Watch: when the armband goes to a defender, note in the brief how many other starters share his defence; revisit only if stacked-defence blanks recur. Departures from the model now total +11 over 4, so the news layer is adding value.

### GW10 reflection (10 November 2026)

Result: 83 less a 4-point hit (79 net) against 65.4 projected for the side fielded (plus 1.4 standard deviations, plausibly variance); overall rank 3,185,415 to 2,184,887; Mane League 32nd to 25th, top score in the league this week.

Judgement layer: the plan (B.Fernandes to Rogers, Thomas to Van Hecke, one -4) was the model's best plan within one hit, executed early from the DRAFT run on price pressure (Fernandes fall, Van Hecke rise). The hit cleared the threshold (295.8 against 292.6 best no-hit, confirmed at 295.7 against 292.1 in the FINAL report). The recorded departure (-6) is the one-hit cap, not a news override: the model's top plan needed two hits (adding Calvert-Lewin to Isak). Net of the second hit that plan would have scored about 81, two points more than the 79 achieved, which is within noise. Captaincy followed the armband arithmetic: Gabriel 6.8 against Haaland 6.0; Gabriel returned 8 with the armband, Haaland 2. Barry's 16 (projected 5.0) was not a foreseeable armband choice. Bench order was the model's and left 6 points, all from low-scoring reserves.

Evidence: the transfer loss (-8) is Fernandes scoring 10 after his sale against Rogers' 2; Fernandes was projected 3.5 with an 86% start chance and nothing reported before the deadline pointed to a haul. Thomas (calf) did not play, so that sale was correct. Mbeumo has now blanked in three successive gameweeks; the new MID calibration (b 0.92) addresses part of that and it remains an automated watch item, not a rule.

No rule change: decisions were sound and the swing was variance. Watch: the one-hit cap has now cost about 2 net points once; revisit only if two-hit plans keep beating the capped plan over several gameweeks. Check Mbeumo's underlying numbers before keeping or captaining him in GW11.

### GW9 reflection (4 November 2026)

Result: 44 against 60.7 projected for the side fielded (minus 1.3 standard deviations, plausibly variance); overall rank 2,814,721 to 3,185,415.

Judgement layer: no departures from the model. Both transfers were the model's plan and returned +9 net. The armband went to Haaland, the highest armband value at the deadline (7.7); he blanked while Barry scored 9. The no-hit call followed the threshold (best free plan 291.3 against best hit plan 290.4). Bench order was the model's. The one news call, keeping Gabriel through a reported knock with no FPL flag and predicted line-ups still starting him, was correct: 90 minutes, 6 points.

Evidence: the shortfall came from blanks across projected starters (Haaland, Mbeumo, Tavernier, Gross) and Verbruggen's 11 on the bench. Nothing reported before the deadline pointed to these outcomes. The goalkeeper choice (Kinsky 4.1 over Verbruggen 3.8) was a near coin-flip that went the other way in GW8 (Kinsky 9 on the bench); the reserve goalkeeper accounts for 20 of the 29 bench points unused over GW8 and GW9, so the bench finding reflects two near-equal goalkeepers rather than excess outfield bench spend.

No rule change: variance. Watch: revisit bench spend only if 10+ outfield bench points persist over four gameweeks. The backtest showed the recommended XI over-projecting materially over GW8 and GW9, so close calls warrant extra caution until calibration starts.
