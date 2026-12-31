# Model changelog

Every learnt parameter change, newest first. Changes are adopted only if they beat the current model on gameweeks they were not fitted on, and move at most a fixed step per review.

## params v11, 2026-12-31 (after GW18)

Validation over 11 gameweeks: tested in date order on 8 gameweeks, squared error 8.82 raw, 8.75 calibrated, 8.67 calibrated with learnt minutes, 8.63 with the settings in use; minutes Brier 0.185 raw, 0.138 calibrated, 0.1374 in use.

- GK points calibration a -0.06->-0.07, b 1.03->1.02 (n 260)
- DEF points calibration a -0.04->-0.06, b 0.95->0.95 (n 1431)
- MID points calibration a 0.2->0.16, b 0.85->0.88 (n 1929)
- FWD points calibration a 0.06->0.06, b 0.98->0.97 (n 432)
- ep_next blend weight 0.22->0.21 (least squares 0.21, n 3175)
- bookmaker odds weight 0.5->0.75 (best 1 on 30 fixtures)

## params v10, 2026-12-28 (after GW17)

Validation over 10 gameweeks: tested in date order on 7 gameweeks, squared error 8.73 raw, 8.66 calibrated, 8.56 calibrated with learnt minutes, 8.51 with the settings in use; minutes Brier 0.1848 raw, 0.1381 calibrated, 0.1374 in use.

- GK points calibration a -0.07->-0.06, b 1.03->1.03 (n 236)
- DEF points calibration a -0.06->-0.04, b 0.95->0.95 (n 1298)
- MID points calibration a 0.18->0.2, b 0.87->0.85 (n 1753)
- FWD points calibration a 0.07->0.06, b 0.97->0.98 (n 395)
- ep_next blend weight 0.21->0.22 (least squares 0.22, n 2819)

## params v9, 2026-12-22 (after GW16)

Validation over 9 gameweeks: tested in date order on 6 gameweeks, squared error 8.78 raw, 8.72 calibrated, 8.62 calibrated with learnt minutes, 8.57 with the settings in use; minutes Brier 0.1841 raw, 0.1378 calibrated, 0.1372 in use.

- GK points calibration a -0.05->-0.07, b 1.04->1.03 (n 213)
- DEF points calibration a -0.01->-0.06, b 0.92->0.95 (n 1167)
- MID points calibration a 0.2->0.18, b 0.84->0.87 (n 1578)
- FWD points calibration a 0.09->0.07, b 0.96->0.97 (n 359)
- minutes calibration knots [[0,0],[0.17,0.44],[0.44,0.72],[0.73,0.86],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.2->0.21 (least squares 0.22, n 2474)

## params v8, 2026-12-15 (after GW15)

Validation over 8 gameweeks: tested in date order on 5 gameweeks, squared error 8.87 raw, 8.79 calibrated, 8.7 calibrated with learnt minutes, 8.71 with the settings in use; minutes Brier 0.1845 raw, 0.1386 calibrated, 0.1379 in use.

- GK points calibration a 0->-0.05, b 1->1.04 (n 189)
- DEF points calibration a 0->-0.01, b 1->0.92 (n 1031)
- MID points calibration a 0->0.2, b 1->0.84 (n 1392)
- FWD points calibration a 0->0.09, b 1->0.96 (n 318)
- minutes calibration knots [[0,0],[0.18,0.44],[0.44,0.72],[0.73,0.86],[0.98,0.96],[1,0.98]]
- learnt chance of playing now feeds the projections (beat the alternative in date-order testing)

## params v7, 2026-12-07 (after GW14)

Validation over 7 gameweeks: out-of-sample MAE 1.98 raw vs 1.95 calibrated; minutes Brier 0.1884 vs 0.1424.

- GK points calibration a 0.01->0.01, b 0.98->0.99 (n 156)
- DEF points calibration a 0.23->0.3, b 0.86->0.83 (n 809)
- MID points calibration a 0.44->0.47, b 0.8->0.8 (n 1086)
- FWD points calibration a 0.19->0.22, b 0.92->0.91 (n 238)
- minutes calibration knots [[0,0],[0.18,0.44],[0.44,0.72],[0.73,0.85],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.19->0.2 (least squares 0.19, n 1765)

## params v6, 2026-12-04 (after GW13)

Validation over 6 gameweeks: out-of-sample MAE 1.96 raw vs 1.94 calibrated; minutes Brier 0.1898 vs 0.1444.

- GK points calibration a 0.01->0.01, b 1->0.98 (n 133)
- DEF points calibration a 0.11->0.23, b 0.92->0.86 (n 689)
- MID points calibration a 0.4->0.44, b 0.82->0.8 (n 932)
- FWD points calibration a 0.16->0.19, b 0.95->0.92 (n 203)
- minutes calibration knots [[0,0],[0.18,0.44],[0.44,0.72],[0.74,0.85],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.21->0.19 (least squares 0.18, n 1407)

## params v5, 2026-11-30 (after GW12)

Validation over 5 gameweeks: out-of-sample MAE 1.97 raw vs 1.95 calibrated; minutes Brier 0.1899 vs 0.1458.

- GK points calibration a 0.03->0.01, b 1->1 (n 110)
- DEF points calibration a 0.14->0.11, b 0.92->0.92 (n 577)
- MID points calibration a 0.31->0.4, b 0.84->0.82 (n 778)
- FWD points calibration a 0.1->0.16, b 0.97->0.95 (n 169)
- minutes calibration knots [[0,0],[0.18,0.45],[0.44,0.7],[0.73,0.84],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.19->0.21 (least squares 0.22, n 1061)

## params v4, 2026-11-24 (after GW11)

Validation over 4 gameweeks: out-of-sample MAE 1.97 raw vs 1.95 calibrated; minutes Brier 0.1905 vs 0.1475.

- DEF points calibration a 0.1->0.14, b 0.99->0.92 (n 460)
- MID points calibration a 0.2->0.31, b 0.92->0.84 (n 620)
- FWD points calibration a 0.05->0.1, b 1->0.97 (n 135)
- minutes calibration knots [[0,0],[0.18,0.45],[0.44,0.69],[0.73,0.82],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.16->0.19 (least squares 0.18, n 711)

## params v3, 2026-11-09 (after GW10)

Validation over 3 gameweeks: out-of-sample MAE 1.92 raw vs 1.9 calibrated; minutes Brier 0.1932 vs 0.1504.

- GK points calibration a 0->0.03, b 1->1 (n 64)
- DEF points calibration a 0->0.1, b 1->0.99 (n 344)
- MID points calibration a 0->0.2, b 1->0.92 (n 456)
- FWD points calibration a 0->0.05, b 1->1 (n 103)
- minutes calibration knots [[0,0],[0.18,0.45],[0.44,0.69],[0.72,0.79],[0.98,0.96],[1,0.98]]
- ep_next blend weight 0.2->0.16 (least squares 0.08, n 359)

## params v2, 2026-11-03 (after GW9)

Validation over 2 gameweeks: needs 3 finished gameweeks, has 2.

No change adopted.

## params v1, 2026-11-03 (after GW8)

Validation over 1 gameweeks: needs 3 finished gameweeks, has 1.

No change adopted.
