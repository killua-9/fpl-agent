// Chip planner (pure functions, no network or file access; tested in test-chips.mjs).
//
// fpl.mjs values each available chip in every gameweek of the chip horizon (up to 8 gameweeks) from the model's own
// projections, and passes them here:
//   Triple Captain  extra armband value: captain projection plus vice cover if the captain does not play
//   Bench Boost     projected points of the four bench players of the best plan
//   Free Hit        best one-week squad minus the best plan for that week
//   Wildcard        6-gameweek weighted gain of the wildcard squad over the best plan, from that gameweek
//                   (scaled up where the horizon ends before six gameweeks are covered)
// Double and blank gameweeks enter through the projections (a player with two fixtures is projected for both, a
// player with none scores zero). Triple Captain, Bench Boost and Free Hit are also valued on the wildcard squad, so
// a schedule with a Wildcard before them uses the squad the Wildcard would build.
//
// bestSchedule() tries every assignment of the remaining chips to gameweeks in the horizon or to "hold" (play after
// the horizon), at most one chip per gameweek, and returns the best. A held chip is credited with its hold value, the
// average of its values over the horizon: a floor on what it is worth later. A chip whose last playable gameweek falls
// inside the horizon cannot be held.
//
// planEntries() applies the bar for writing model/chip-plan.json: a chip is written when its best gameweek is within
// the next WINDOW gameweeks and beats its best later gameweek in the horizon by at least BAR points, or when its last
// playable gameweek is within the next WINDOW gameweeks (so it is never lost). applyAutoPlan() writes those entries
// with guards (see there).

export const NAMES = { wildcard: 'Wildcard', freehit: 'Free Hit', bboost: 'Bench Boost', '3xc': 'Triple Captain' };
export const BAR = 3;          // points a chip must beat its best later gameweek by before it is scheduled
export const WINDOW = 4;       // only gameweeks within the next WINDOW are scheduled
export const LOCK_HOURS = 30;  // the next gameweek's entry is frozen this close to its deadline (the draft runs at -26h)

// Value of chip c played at slot k, given the Wildcard's slot w (-1 or null = no Wildcard before k).
// v = { single: {chip: [k]}, afterWC: {chip: [w][k]} }
export function valueAt(v, c, k, w) {
  if (c === 'wildcard') return v.single.wildcard?.[k] ?? 0;
  if (w != null && w >= 0 && w < k && v.afterWC?.[c]?.[w]?.[k] != null) return v.afterWC[c][w][k];
  return v.single[c]?.[k] ?? 0;
}

// inp = { gws: [20..27], chips: ['wildcard', ...], last: {chip: lastGW}, single, afterWC, hold?: {chip: value} }
export function bestSchedule(inp) {
  const { gws, chips } = inp, K = gws.length;
  const hold = {};
  for (const c of chips) hold[c] = inp.hold?.[c] ?? (K ? gws.reduce((s, g, k) => s + valueAt(inp, c, k, null), 0) / K : 0);
  const canHold = c => (inp.last?.[c] ?? 38) > gws[K - 1];
  const slots = c => { const s = []; for (let k = 0; k < K; k++) if (gws[k] <= (inp.last?.[c] ?? 38)) s.push(k); if (canHold(c) || !s.length) s.push(-1); return s; };
  const total = a => {
    const w = a.wildcard ?? -1; let t = 0;
    for (const c of chips) t += a[c] < 0 ? hold[c] : valueAt(inp, c, a[c], w);
    return t;
  };
  let best = null; const bestHeld = {}; // best total with chip c held
  const rec = (i, a, used) => {
    if (i === chips.length) {
      const t = total(a), sch = { ...a };
      if (!best || t > best.total + 1e-9) best = { total: t, assign: sch };
      for (const c of chips) if (a[c] < 0 && (!bestHeld[c] || t > bestHeld[c].total + 1e-9)) bestHeld[c] = { total: t, assign: sch };
      return;
    }
    const c = chips[i];
    for (const k of slots(c)) {
      if (k >= 0 && used.has(k)) continue;
      a[c] = k; if (k >= 0) used.add(k);
      rec(i + 1, a, used);
      if (k >= 0) used.delete(k); delete a[c];
    }
  };
  rec(0, {}, new Set());
  const w = best ? best.assign.wildcard ?? -1 : -1;
  const schedule = chips.map(c => {
    const k = best.assign[c];
    return { chip: c, gw: k >= 0 ? gws[k] : null, value: k >= 0 ? valueAt(inp, c, k, w) : hold[c], held: k < 0,
      afterWildcard: k >= 0 && c !== 'wildcard' && w >= 0 && w < k,
      holdValue: hold[c], canHold: canHold(c), last: inp.last?.[c] ?? 38,
      costOfHolding: bestHeld[c] ? best.total - bestHeld[c].total : null };
  }).sort((a, b) => (a.gw ?? 99) - (b.gw ?? 99));
  return { total: best ? best.total : 0, schedule, hold };
}

// Which chips of the best schedule clear the bar now. next = the next gameweek.
// Returns [{gw, chip, value, later, laterGw, reason}]. A chip valued on the Wildcard squad is judged on that squad
// only when the Wildcard itself is written (or already scheduled earlier in plan); otherwise on the current squad.
export function planEntries(inp, res, next, opts = {}) {
  const bar = opts.bar ?? BAR, win = opts.window ?? WINDOW, { gws } = inp, K = gws.length;
  const within = g => g != null && g >= next && g < next + win;
  const out = [];
  let wcSlot = opts.wildcardGw != null ? gws.indexOf(opts.wildcardGw) : -1; // a Wildcard already in the plan
  const order = [...res.schedule].sort((a, b) => (a.chip === 'wildcard' ? -1 : 0) - (b.chip === 'wildcard' ? -1 : 0));
  for (const s of order) {
    if (s.held || !within(s.gw)) continue;
    const k = gws.indexOf(s.gw), c = s.chip;
    const v = valueAt(inp, c, k, wcSlot);
    let later = -Infinity, laterGw = null;
    for (let j = k + 1; j < K; j++) {
      if (gws[j] > s.last) break;
      const x = valueAt(inp, c, j, wcSlot); if (x > later) { later = x; laterGw = gws[j]; }
    }
    if (laterGw == null && s.last > gws[K - 1]) { later = res.hold[c]; laterGw = 'hold'; }
    const lastNear = s.last < next + win;
    const margin = v - (later === -Infinity ? 0 : later);
    if (margin >= bar || lastNear) {
      const reason = lastNear && margin < bar
        ? `${NAMES[c]} must be played by GW${s.last}; GW${s.gw} is its best week left (${v.toFixed(1)})`
        : `${NAMES[c]} GW${s.gw} worth ${v.toFixed(1)}, ${margin.toFixed(1)} more than its best later option (${laterGw === 'hold' ? 'holding' : 'GW' + laterGw} ${later.toFixed(1)})`;
      out.push({ gw: s.gw, chip: c, value: +v.toFixed(2), later: later === -Infinity ? null : +later.toFixed(2), laterGw, reason });
      if (c === 'wildcard') wcSlot = k;
    }
  }
  return out.sort((a, b) => a.gw - b.gw);
}

// Writes entries into a chip-plan object ({note, plan: {gw: chip}, auto?: {gw: reason}}) and returns
// {file, changes, skipped}. Guards:
//   - an entry for a gameweek whose deadline has passed, or within LOCK_HOURS of it, or with a decision file or an
//     applied execution record, is never added, removed or changed;
//   - entries written by hand (not listed in auto) are never touched;
//   - never two chips in one gameweek, and never the same chip twice from halfStart onwards;
//   - an earlier automatic entry for an unlocked gameweek that no longer clears the bar is removed.
// ctx = { now: ms, deadlines: {gw: iso}, halfStart, locked?: Set of gws (decision or execution exists), lockHours? }
export function applyAutoPlan(file, entries, ctx) {
  const plan = { ...(file.plan || {}) }, auto = { ...(file.auto || {}) }, changes = [], skipped = [];
  const lockMs = (ctx.lockHours ?? LOCK_HOURS) * 3600e3;
  const locked = g => { const d = Date.parse(ctx.deadlines?.[g] ?? ''); return !Number.isFinite(d) || d <= ctx.now + lockMs || (ctx.locked && ctx.locked.has(+g)); };
  const want = new Map(entries.map(e => [String(e.gw), e]));
  // Remove stale automatic entries.
  for (const g of Object.keys(auto)) {
    if (locked(+g)) continue;
    const e = want.get(g);
    if (!e || e.chip !== plan[g]) { changes.push(`removed GW${g} ${plan[g]} (no longer clears the bar)`); delete plan[g]; delete auto[g]; }
  }
  for (const e of entries) {
    const g = String(e.gw);
    if (plan[g] === e.chip) { if (auto[g]) auto[g] = e.reason; continue; }
    if (locked(e.gw)) { skipped.push(`GW${g} ${e.chip}: too close to the deadline or already decided`); continue; }
    if (plan[g]) { skipped.push(`GW${g} ${e.chip}: GW${g} already has ${plan[g]}`); continue; }
    const dup = Object.entries(plan).find(([h, c]) => c === e.chip && +h >= (ctx.halfStart ?? 1));
    if (dup) { skipped.push(`GW${g} ${e.chip}: already planned for GW${dup[0]}`); continue; }
    plan[g] = e.chip; auto[g] = e.reason; changes.push(`added GW${g} ${e.chip}: ${e.reason}`);
  }
  const sorted = o => Object.fromEntries(Object.entries(o).sort((a, b) => +a[0] - +b[0]));
  const out = { ...file, plan: sorted(plan) };
  if (Object.keys(auto).length) out.auto = sorted(auto); else delete out.auto;
  return { file: out, changes, skipped };
}
