// Offline tests for the chip planner (lib/chips.mjs) with synthetic values. Run: node test-chips.mjs
import assert from 'node:assert/strict';
import { bestSchedule, planEntries, applyAutoPlan, valueAt } from './lib/chips.mjs';

const gws = [20, 21, 22, 23, 24, 25, 26, 27];
const flat = x => gws.map(() => x);
const base = () => ({ gws, chips: ['wildcard', 'freehit', 'bboost', '3xc'], last: { wildcard: 38, freehit: 38, bboost: 38, '3xc': 38 },
  single: { '3xc': flat(6), bboost: flat(8), freehit: flat(3), wildcard: flat(4) }, afterWC: {} });

// 1. One chip per gameweek; each chip goes to its peak week; value adds up.
let inp = base();
inp.single['3xc'][2] = 16;   // GW22 double for the captain
inp.single.bboost[2] = 20;   // also GW22: conflict, must split
inp.single.freehit[5] = 15;  // GW25 blank
inp.single.wildcard[0] = 12; // GW20
let res = bestSchedule(inp);
const at = c => res.schedule.find(s => s.chip === c);
assert.equal(new Set(res.schedule.filter(s => !s.held).map(s => s.gw)).size, res.schedule.filter(s => !s.held).length, 'one chip per GW');
assert.equal(at('bboost').gw, 22); assert.equal(at('freehit').gw, 25); assert.equal(at('wildcard').gw, 20);
// TC loses GW22 to BB and is held: its hold value (horizon average, (7 x 6 + 16) / 8 = 7.25) beats any other week (6).
assert.ok(at('3xc').held); assert.equal(at('3xc').holdValue, 7.25);
assert.ok(Math.abs(res.total - (20 + 15 + 12 + 7.25)) < 1e-9);
assert.ok(at('bboost').costOfHolding > 0);

// 2. Wildcard and Free Hit never share a week, even when both peak there.
inp = base(); inp.single.wildcard[1] = 30; inp.single.freehit[1] = 25;
res = bestSchedule(inp);
assert.notEqual(res.schedule.find(s => s.chip === 'wildcard').gw, res.schedule.find(s => s.chip === 'freehit').gw);

// 3. Bench Boost after a Wildcard uses the wildcard squad's bench.
inp = base(); inp.single.wildcard[0] = 5; inp.afterWC = { bboost: [[]], '3xc': [[]], freehit: [[]] };
inp.afterWC.bboost[0][3] = 25; // BB GW23 on the GW20 wildcard squad (double gameweek)
assert.equal(valueAt(inp, 'bboost', 3, 0), 25); assert.equal(valueAt(inp, 'bboost', 3, -1), 8);
res = bestSchedule(inp);
assert.equal(res.schedule.find(s => s.chip === 'wildcard').gw, 20);
const bb = res.schedule.find(s => s.chip === 'bboost'); assert.equal(bb.gw, 23); assert.ok(bb.afterWildcard);

// 4. A chip is never held past its last playable gameweek.
inp = base(); inp.gws = [35, 36, 37, 38]; inp.last = { wildcard: 38, freehit: 38, bboost: 38, '3xc': 38 };
for (const c of inp.chips) inp.single[c] = [1, 1, 1, 1];
res = bestSchedule(inp);
assert.ok(res.schedule.every(s => !s.held), 'all four played by GW38');
inp = base(); inp.last['3xc'] = 21;
res = bestSchedule(inp);
assert.ok(!res.schedule.find(s => s.chip === '3xc').held);
assert.ok(res.schedule.find(s => s.chip === '3xc').gw <= 21);

// 5. Bar: written only if within the next 4 GWs and 3+ points above the best later week; or last GW near.
inp = base(); inp.single.bboost[1] = 14; inp.single.bboost[6] = 12; // GW21 14 vs GW26 12: margin 2, below bar
inp.single['3xc'][0] = 12;                                           // GW20 12 vs later 6: margin 6, clears
inp.single.freehit[6] = 20;                                          // GW26: outside the 4-week window
res = bestSchedule(inp);
let ent = planEntries(inp, res, 20);
assert.deepEqual(ent.map(e => `${e.gw}${e.chip}`), ['203xc']);
inp.last.bboost = 22; inp.single.bboost[6] = 30;                     // now BB must go by GW22: forced in
res = bestSchedule(inp);
ent = planEntries(inp, res, 20);
assert.ok(ent.some(e => e.chip === 'bboost' && e.gw <= 22));
// Nothing special anywhere: nothing written.
inp = base(); res = bestSchedule(inp);
assert.deepEqual(planEntries(inp, res, 20), []);

// 6. Automatic writing with guards.
const H = 3600e3, now = Date.parse('2027-01-02T08:00:00Z');
const deadlines = { 19: '2027-01-01T18:30:00Z', 20: '2027-01-05T18:00:00Z', 21: '2027-01-12T18:00:00Z', 22: '2027-01-19T18:00:00Z', 23: '2027-01-26T18:00:00Z' };
const file = { note: 'n', plan: { 16: 'bboost', 17: 'wildcard', 18: 'freehit', 19: '3xc' } };
const ctx = { now, deadlines, halfStart: 20, locked: new Set([19]) };
const E = (gw, chip) => ({ gw, chip, reason: `test ${chip}` });
// Adds; keeps first-half entries.
let r = applyAutoPlan(file, [E(21, '3xc')], ctx);
assert.deepEqual(r.file.plan, { 16: 'bboost', 17: 'wildcard', 18: 'freehit', 19: '3xc', 21: '3xc' });
assert.equal(r.file.auto[21], 'test 3xc'); assert.equal(r.changes.length, 1);
// Never changes a gameweek whose deadline has passed (GW19), even if asked.
r = applyAutoPlan(file, [E(19, 'bboost')], ctx);
assert.equal(r.file.plan[19], '3xc'); assert.equal(r.changes.length, 0); assert.equal(r.skipped.length, 1);
// Never adds within 30 hours of the deadline (GW20 at 2027-01-05 18:00; now set to 20 hours before).
r = applyAutoPlan(file, [E(20, 'bboost')], { ...ctx, now: Date.parse(deadlines[20]) - 20 * H });
assert.equal(r.file.plan[20], undefined);
// Never adds where a decision file already exists.
r = applyAutoPlan(file, [E(20, 'bboost')], { ...ctx, locked: new Set([19, 20]) });
assert.equal(r.file.plan[20], undefined);
// Never two chips in one gameweek (a hand-written entry stays).
const hand = { ...file, plan: { ...file.plan, 21: 'freehit' } };
r = applyAutoPlan(hand, [E(21, '3xc')], ctx);
assert.equal(r.file.plan[21], 'freehit'); assert.equal(r.changes.length, 0);
// Never the same chip twice in one half.
r = applyAutoPlan(hand, [E(22, 'freehit')], ctx);
assert.equal(r.file.plan[22], undefined);
// First-half use of the same chip does not block the second half.
r = applyAutoPlan(file, [E(22, 'freehit')], ctx); assert.equal(r.file.plan[22], 'freehit');
// A stale automatic entry for an unlocked gameweek is removed; a hand-written one is not.
const withAuto = { ...file, plan: { ...file.plan, 21: '3xc', 22: 'wildcard' }, auto: { 21: 'old' } };
r = applyAutoPlan(withAuto, [], ctx);
assert.equal(r.file.plan[21], undefined); assert.equal(r.file.plan[22], 'wildcard'); assert.equal(r.file.auto, undefined);
// ... but never once it is locked (deadline near or passed, or decided).
r = applyAutoPlan(withAuto, [], { ...ctx, now: Date.parse(deadlines[21]) - 10 * H });
assert.equal(r.file.plan[21], '3xc'); assert.equal(r.changes.length, 0);
r = applyAutoPlan(withAuto, [], { ...ctx, now: Date.parse(deadlines[21]) + H });
assert.equal(r.file.plan[21], '3xc');
// A chip can move from one unlocked gameweek to another.
r = applyAutoPlan(withAuto, [E(23, '3xc')], ctx);
assert.equal(r.file.plan[21], undefined); assert.equal(r.file.plan[23], '3xc');
// Unknown deadline counts as locked.
r = applyAutoPlan(file, [E(30, '3xc')], ctx); assert.equal(r.file.plan[30], undefined);
// The executor's chip names only.
for (const c of Object.values(applyAutoPlan(file, [E(21, '3xc'), E(22, 'bboost'), E(23, 'wildcard')], ctx).file.plan)) assert.ok(['wildcard', 'freehit', 'bboost', '3xc'].includes(c));

console.log('All chip planner tests passed.');
