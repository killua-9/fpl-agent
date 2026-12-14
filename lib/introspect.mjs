// Pure functions for the post-gameweek review and the self-calibration loop. No network or file access here,
// so everything can be tested offline against stored snapshots.
//
// Snapshot proj format (reports/history/gwNN.json, v1.5+): proj[id] = [uncal, pPlay, raw, epNext, cal, pPlayCal]
//   uncal  = model projection before calibration (this is what calibration is always fitted on, so fits never compound)
//   raw    = model projection before the blend with FPL's own ep_next
// Older snapshots (v1.3, v1.4) hold only [uncal, pPlay].
// Snapshot actual format: actual[id] = [points, minutes]

export const POSN = { 1: 'GK', 2: 'DEF', 3: 'MID', 4: 'FWD' };
const r2 = x => Math.round(x * 100) / 100;

// Best valid XI (1 GK, 3-5 DEF, 2-5 MID, 1-3 FWD) by a value function. Greedy is optimal for this linear problem.
export function bestXI(ids, pos, val) {
  const by = { 1: [], 2: [], 3: [], 4: [] };
  ids.forEach(id => by[pos(id)].push(id));
  Object.values(by).forEach(a => a.sort((x, y) => val(y) - val(x)));
  const sel = [by[1][0], ...by[2].slice(0, 3), ...by[3].slice(0, 2), by[4][0]].filter(x => x != null);
  const cnt = { 2: 3, 3: 2, 4: 1 }, mx = { 2: 5, 3: 5, 4: 3 };
  for (const id of [...by[2].slice(3), ...by[3].slice(2), ...by[4].slice(1)].sort((x, y) => val(y) - val(x))) {
    if (sel.length >= 11) break; const t = pos(id); if (cnt[t] < mx[t]) { sel.push(id); cnt[t]++; }
  }
  return sel;
}

// Rows for calibration: one per player-gameweek with a stored projection and a known result.
export function rowsFrom(snaps, pos) {
  const rows = [];
  for (const s of snaps) {
    if (!s.actual) continue;
    for (const id in s.proj) {
      const p = s.proj[id], a = s.actual[id] || [0, 0], t = pos(+id);
      if (!t) continue;
      rows.push({ gw: s.gw, id: +id, t, u: p[0], pa: p[1], raw: p[2] ?? null, epn: p[3] ?? null, y: a[0], mins: a[1], news: !!(s.news && s.news[id]) });
    }
  }
  return rows;
}

// Residual variance model: Var(actual - proj) ~ c0 + c1 * proj, fitted on squared centred residuals. Used to judge whether a
// gameweek's gap is within normal variance. Falls back to a conservative heuristic with too little data.
export function varianceModel(rows) {
  const r = rows.filter(x => x.u >= 0.5);
  if (r.length < 300) return { c0: 1, c1: 2.5, n: r.length, fitted: false };
  // Centre the residuals first: a persistent bias is an error to correct, not noise, and must not widen the band
  // that later weeks are judged against.
  const bias = r.reduce((s, x) => s + (x.y - x.u), 0) / r.length;
  const mx = r.reduce((s, x) => s + x.u, 0) / r.length, e2 = r.map(x => (x.y - x.u - bias) ** 2), my = e2.reduce((s, v) => s + v, 0) / r.length;
  let sxx = 0, sxy = 0; r.forEach((x, i) => { sxx += (x.u - mx) ** 2; sxy += (x.u - mx) * (e2[i] - my); });
  const c1 = Math.max(0.5, sxx ? sxy / sxx : 2.5), c0 = Math.max(0.5, my - c1 * mx);
  return { c0: r2(c0), c1: r2(c1), n: r.length, bias: r2(bias), fitted: true };
}

// ---------- Calibration ----------
// Point calibration per position: actual ~ a + b * proj on players projected 0.5+. OLS, then shrunk towards the
// identity (a=0, b=1) with prior weight N0 player-gameweeks, then bounded. This corrects systematic bias and
// compression without letting one wild gameweek move the model much.
const N0 = 600, B_LO = 0.8, B_HI = 1.25, A_LIM = 0.6;
export function fitPoints(rows) {
  const out = {};
  for (const t of [1, 2, 3, 4]) {
    const r = rows.filter(x => x.t === t && x.u >= 0.5), n = r.length;
    if (n < 30) { out[t] = { a: 0, b: 1, n }; continue; }
    const mx = r.reduce((s, x) => s + x.u, 0) / n, my = r.reduce((s, x) => s + x.y, 0) / n;
    let sxx = 0, sxy = 0; r.forEach(x => { sxx += (x.u - mx) ** 2; sxy += (x.u - mx) * (x.y - my); });
    const bo = sxx > 0 ? sxy / sxx : 1, ao = my - bo * mx, w = n / (n + N0);
    let b = 1 + w * (bo - 1); b = Math.min(B_HI, Math.max(B_LO, b));
    // Refit the intercept for the shrunk slope, then shrink and bound it.
    let a = w * (my - b * mx); a = Math.min(A_LIM, Math.max(-A_LIM, a));
    out[t] = { a: r2(a), b: r2(b), n, ols_a: r2(ao), ols_b: r2(bo) };
  }
  return out;
}
export const applyPoints = (cal, t, v) => (v > 0 && cal && cal[t]) ? Math.max(0, cal[t].a + cal[t].b * v) : v;

// Minutes calibration: the model's probability of any minutes against what happened, in four bands, each band's
// observed rate shrunk towards the predicted rate with prior weight M0. Stored as knots for piecewise-linear mapping.
const M0 = 40, BANDS = [[0, 0.3], [0.3, 0.6], [0.6, 0.85], [0.85, 1.01]];
export function fitMinutes(rows) {
  const knots = [[0, 0]], bands = [];
  for (const [lo, hi] of BANDS) {
    const b = rows.filter(x => !x.news && x.pa >= lo && x.pa < hi), n = b.length; // team-news calls are scored separately
    if (!n) continue;
    const pm = b.reduce((s, x) => s + x.pa, 0) / n, obs = b.filter(x => x.mins > 0).length / n;
    const adj = (n * obs + M0 * pm) / (n + M0);
    bands.push({ band: `${lo}-${Math.min(hi, 1)}`, n, pred: r2(pm), obs: r2(obs), adj: r2(adj) });
    knots.push([r2(pm), r2(Math.min(1, Math.max(0, adj)))]);
  }
  knots.push([1, Math.max(knots[knots.length - 1][1], r2(Math.min(1, knots[knots.length - 1][1] + 0.02)))]);
  for (let i = 1; i < knots.length; i++) if (knots[i][1] < knots[i - 1][1]) knots[i][1] = knots[i - 1][1]; // keep monotone
  return { knots, bands };
}
export function applyMinutes(knots, p) {
  if (!knots || knots.length < 2) return p;
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
    if (p <= x1) return x1 > x0 ? y0 + (y1 - y0) * (p - x0) / (x1 - x0) : y1;
  }
  return knots[knots.length - 1][1];
}

// Blend weight on FPL's ep_next for the next gameweek: actual ~ (1 - alpha) * raw + alpha * epNext.
// Closed-form least squares, shrunk towards the current default 0.2, bounded to [0, 0.6].
export function fitBlend(rows) {
  const r = rows.filter(x => x.raw != null && x.epn != null && (x.raw >= 0.5 || x.epn >= 0.5)), n = r.length;
  if (n < 100) return { alpha: 0.2, n };
  let num = 0, den = 0; r.forEach(x => { const d = x.epn - x.raw; num += d * (x.y - x.raw); den += d * d; });
  const ao = den > 0 ? num / den : 0.2, w = n / (n + 800);
  return { alpha: r2(Math.min(0.6, Math.max(0, 0.2 + w * (ao - 0.2)))), n, ols: r2(ao) };
}

// Projections with the learnt chance of playing folded in: the raw projection already scales with the model's own
// chance of any minutes, so it is rescaled by calibrated / raw chance (capped at 3x). Used when params.minutes_in_ep is on.
export const scaleU = (u, pa, knots) => pa > 0.05 && knots ? u * Math.min(3, applyMinutes(knots, pa) / pa) : u;

// Validation in date order. For each gameweek after the first three, the calibration is fitted only on earlier
// gameweeks and scored on that gameweek (squared error on players projected 0.5 or more; Brier score for minutes).
// Three versions are compared: no calibration, calibration on the raw projection, and calibration with the learnt
// chance of playing folded in. The settings in use (prev) are scored on the same gameweeks; they were fitted on some of
// them, which favours them, so a new version is adopted only if it beats them anyway.
export function validate(rows, prev = {}) {
  const gws = [...new Set(rows.map(x => x.gw))].sort((p, q) => p - q);
  if (gws.length < 4) return { gws: gws.length, ok: false, reason: `needs 4 finished gameweeks, has ${gws.length}` };
  let base = 0, cal = 0, calM = 0, cur = 0, n = 0, bb = 0, bc = 0, bcur = 0, m = 0;
  for (const g of gws.slice(3)) {
    const train = rows.filter(x => x.gw < g), test = rows.filter(x => x.gw === g);
    const pc = fitPoints(train), mc = fitMinutes(train);
    const pcM = fitPoints(train.map(x => ({ ...x, u: scaleU(x.u, x.pa, mc.knots) })));
    for (const x of test) {
      if (x.u >= 0.5) {
        base += (x.y - x.u) ** 2; cal += (x.y - applyPoints(pc, x.t, x.u)) ** 2;
        calM += (x.y - applyPoints(pcM, x.t, scaleU(x.u, x.pa, mc.knots))) ** 2;
        const uc = prev.minutes_in_ep ? scaleU(x.u, x.pa, prev.minutes) : x.u;
        cur += (x.y - applyTop(prev.top, x.t, applyPoints(prev.calib, x.t, uc))) ** 2; n++;
      }
      const o = x.mins > 0 ? 1 : 0; bb += (x.pa - o) ** 2; bc += (applyMinutes(mc.knots, x.pa) - o) ** 2; bcur += (applyMinutes(prev.minutes, x.pa) - o) ** 2; m++;
    }
  }
  const res = { gws: gws.length, tested: gws.length - 3, mse_base: r2(base / n), mse_cal: r2(cal / n), mse_cal_minutes: r2(calM / n), mse_in_use: r2(cur / n),
    brier_base: +(bb / m).toFixed(4), brier_cal: +(bc / m).toFixed(4), brier_in_use: +(bcur / m).toFixed(4) };
  res.minutes_in_ep = calM < cal * 0.995;
  const best = Math.min(cal, calM);
  // Adopt: beats no calibration by 0.5% and is no more than 1% worse than the settings in use (which had the advantage
  // of being fitted on some of these gameweeks). Remove: no longer beats no calibration at all.
  res.points_ok = best < base * 0.995 && best <= cur * 1.01;
  res.points_keep = best < base;
  res.minutes_ok = bc < bb * 0.995 && bc <= bcur * 1.01;
  res.minutes_keep = bc < bb;
  res.ok = true;
  return res;
}

// Weight on bookmaker-odds expected goals, learnt from stored fixtures (model and odds expected goals for each side,
// plus the score). The weight with the best Poisson log-likelihood of the goals scored wins; it needs 30 priced and
// finished fixtures and moves at most 0.25 per review.
export function fitOddsW(fixtures, prevW = 0.5) {
  const f = fixtures.filter(x => x.oh != null && x.gh != null), n = f.length;
  if (n < 30) return { w: prevW, n, reason: `needs 30 priced, finished fixtures, has ${n}` };
  const lp = (k, l) => -l + k * Math.log(l) - Math.log([1, 1, 2, 6, 24, 120, 720, 5040, 40320][Math.min(k, 8)]);
  const score = w => f.reduce((s, x) => s + lp(x.gh, (1 - w) * x.mh + w * x.oh) + lp(x.ga, (1 - w) * x.ma + w * x.oa), 0) / n;
  const tried = [0, 0.25, 0.5, 0.75, 1].map(w => ({ w, ll: +score(w).toFixed(4) }));
  const best = tried.reduce((p, q) => q.ll > p.ll ? q : p);
  return { w: r2(Math.min(prevW + 0.25, Math.max(prevW - 0.25, best.w))), best: best.w, n, tried };
}

// Top-end correction (the winner's curse). The optimiser buys the players whose projections are highest, so it keeps
// picking those whose projection errors happen to be high. In GW10 to GW14 the players it selected scored about 1 point
// below their (already calibrated) projection while unselected players with the same projections were on target, and the
// gap sat mostly in defenders and goalkeepers projected above 3.5. This fits, per position, a residual of
// a + b * max(0, ep - KNEE) on players projected 2 or more after calibration, with b never positive (a high projection is
// never raised) and both terms bounded. The ridge strength is chosen by forward validation in date order.
export const KNEE = 3.5;
export function applyTop(top, t, ep) {
  const c = top?.[t]; if (!c || ep < 2) return ep;
  return Math.max(0, ep + c.a + c.b * Math.max(0, ep - KNEE));
}
function fitTopOnce(rows, calib, lam) {
  const out = {};
  for (const t of [1, 2, 3, 4]) {
    const r = rows.filter(x => x.t === t).map(x => ({ e: applyPoints(calib, t, x.u), y: x.y })).filter(x => x.e >= 2), n = r.length;
    if (n < 40) { out[t] = { a: 0, b: 0, n }; continue; }
    // Ridge least squares on [1, max(0, e - KNEE)], penalty lam * n on both terms (shrinks towards no correction).
    let s11 = 0, s12 = 0, s22 = 0, t1 = 0, t2 = 0;
    for (const x of r) { const h = Math.max(0, x.e - KNEE), d = x.y - x.e; s11 += 1; s12 += h; s22 += h * h; t1 += d; t2 += d * h; }
    s11 += lam * n; s22 += lam * n; const det = s11 * s22 - s12 * s12;
    const a = det ? (t1 * s22 - t2 * s12) / det : 0, b = det ? (s11 * t2 - s12 * t1) / det : 0;
    out[t] = { a: r2(Math.max(-1, Math.min(1, a))), b: r2(Math.max(-0.8, Math.min(0, b))), n };
  }
  return out;
}
// Forward validation: for each gameweek after the first three, fit on earlier gameweeks only and score squared error on
// players projected 3 or more (the ones the optimiser chooses between). Returns the best ridge strength, or no correction
// if none beats leaving the projections alone by at least 1%.
export function fitTop(rows, calib) {
  const gws = [...new Set(rows.map(x => x.gw))].sort((p, q) => p - q);
  if (gws.length < 4) return { top: null, reason: `needs 4 finished gameweeks, has ${gws.length}` };
  const score = lam => { let se = 0, base = 0, n = 0;
    for (const g of gws.slice(3)) {
      const tr = rows.filter(x => x.gw < g), te = rows.filter(x => x.gw === g), co = fitTopOnce(tr, calib, lam);
      for (const x of te) { const e = applyPoints(calib, x.t, x.u); if (e < 3) continue; se += (x.y - applyTop(co, x.t, e)) ** 2; base += (x.y - e) ** 2; n++; }
    }
    return { mse: n ? se / n : 0, base: n ? base / n : 0, n };
  };
  const tried = [0, 0.5, 2].map(l => ({ lam: l, ...score(l) }));
  const best = tried.reduce((p, q) => q.mse < p.mse ? q : p);
  const evidence = { tried: tried.map(x => ({ lam: x.lam, mse: r2(x.mse) })), mse_none: r2(best.base), n: best.n };
  if (!(best.mse < best.base * 0.99)) return { top: null, evidence, reason: 'does not beat no correction out of sample' };
  return { top: fitTopOnce(rows, calib, best.lam), lam: best.lam, evidence };
}

// Moves a learnt value at most `step` from where it was, so the model changes gradually between gameweeks.
const capStep = (old, nw, step) => old == null ? nw : r2(Math.min(old + step, Math.max(old - step, nw)));

// Produces the next params.json from all history and the previous params. Every adoption is gated by validation.
export function learn(rows, prev = {}, fixtures = []) {
  const v = validate(rows, prev), mins = fitMinutes(rows), blend = fitBlend(rows);
  const useM = !!(v.ok && v.points_ok && v.minutes_in_ep && v.minutes_ok);
  const rowsP = useM ? rows.map(x => ({ ...x, u: scaleU(x.u, x.pa, mins.knots) })) : rows;
  const pts = fitPoints(rowsP);
  const next = { version: (prev.version || 0) + 1, updated: new Date().toISOString(), validation: v, evidence: { points: pts, minutes: mins.bands, blend } };
  const changes = [];
  if (v.ok && v.points_ok) {
    next.calib = {};
    for (const t of [1, 2, 3, 4]) {
      const o = (!!prev.minutes_in_ep === useM && prev.calib?.[t]) || { a: 0, b: 1 };
      next.calib[t] = !!prev.minutes_in_ep === useM ? { a: capStep(o.a, pts[t].a, 0.2), b: capStep(o.b, pts[t].b, 0.08) } : { a: pts[t].a, b: pts[t].b };
      if (next.calib[t].a !== o.a || next.calib[t].b !== o.b) changes.push(`${POSN[t]} points calibration a ${o.a}->${next.calib[t].a}, b ${o.b}->${next.calib[t].b} (n ${pts[t].n})`);
    }
  } else {
    next.calib = prev.calib || null;
    if (prev.calib && v.ok && !v.points_keep) { next.calib = null; changes.push('points calibration removed: no longer beats the uncalibrated model out of sample'); }
  }
  if (v.ok && v.minutes_ok) {
    next.minutes = mins.knots;
    if (JSON.stringify(prev.minutes) !== JSON.stringify(mins.knots)) changes.push(`minutes calibration knots ${JSON.stringify(mins.knots)}`);
  } else {
    next.minutes = prev.minutes || null;
    if (prev.minutes && v.ok && !v.minutes_keep) { next.minutes = null; changes.push('minutes calibration removed: no longer beats raw probabilities out of sample'); }
  }
  next.minutes_in_ep = v.ok && v.points_ok ? useM : !!prev.minutes_in_ep;
  if (!!prev.minutes_in_ep !== next.minutes_in_ep) changes.push(next.minutes_in_ep ? 'learnt chance of playing now feeds the projections (beat the alternative in date-order testing)' : 'learnt chance of playing no longer feeds the projections');
  // Top-end correction, fitted on top of the calibration just adopted (from raw output, so corrections never compound).
  const tf = fitTop(rows.map(x => ({ ...x, u: next.minutes_in_ep ? scaleU(x.u, x.pa, next.minutes) : x.u })), next.calib);
  next.evidence.top = { ...(tf.evidence || {}), lam: tf.lam ?? null, reason: tf.reason ?? null };
  next.top = tf.top;
  if (JSON.stringify(prev.top ?? null) !== JSON.stringify(next.top)) changes.push(next.top
    ? `top-end correction ${Object.entries(next.top).map(([t, c]) => `${POSN[t]} ${c.a}${c.b ? ` ${c.b}x(ep-${KNEE})` : ''}`).join(', ')} (forward-validated squared error ${tf.evidence.tried.find(x => x.lam === tf.lam).mse} vs ${tf.evidence.mse_none} without)`
    : `top-end correction off: ${tf.reason}`);
  const oldA = prev.ep_blend ?? 0.2;
  next.ep_blend = blend.n >= 100 && v.ok ? capStep(oldA, blend.alpha, 0.05) : oldA;
  if (next.ep_blend !== oldA) changes.push(`ep_next blend weight ${oldA}->${next.ep_blend} (least squares ${blend.ols}, n ${blend.n})`);
  const ow = fitOddsW(fixtures, prev.odds_w ?? 0.5);
  next.evidence.odds = ow; next.odds_w = ow.w;
  if (ow.w !== (prev.odds_w ?? 0.5)) changes.push(`bookmaker odds weight ${prev.odds_w ?? 0.5}->${ow.w} (best ${ow.best} on ${ow.n} fixtures)`);
  next.changes = changes;
  return next;
}
