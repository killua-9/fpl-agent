// Tests for lib/odds.mjs (no network): run with node test-odds.mjs
import assert from 'node:assert/strict';
import { impliedGoals, loadOdds, teamKey } from './lib/odds.mjs';
const g = impliedGoals(1.59, 4.43, 4.77, 1.41, 2.76);
assert.ok(g.lh > g.la && g.lh > 1.7 && g.lh < 2.6 && g.la > 0.6 && g.la < 1.4, JSON.stringify(g));
assert.equal(impliedGoals(0, 3, 3, 2, 2), null);
assert.equal(teamKey('Man Utd'), teamKey('Man United'));
assert.equal(teamKey('Spurs'), teamKey('Tottenham'));
assert.equal(teamKey('Hull City'), teamKey('Hull'));
assert.equal(teamKey("Nott'm Forest"), teamKey("Nott'm Forest"));
const bs = { teams: [{ id: 1, name: 'Man City', short_name: 'MCI' }, { id: 2, name: 'Hull City', short_name: 'HUL' }, { id: 3, name: 'Spurs', short_name: 'TOT' }, { id: 4, name: 'Man Utd', short_name: 'MUN' }] };
const fx = [{ id: 11, event: 16, team_h: 1, team_a: 2, kickoff_time: '2026-12-19T15:00:00Z' }, { id: 12, event: 16, team_h: 3, team_a: 4, kickoff_time: '2026-12-20T16:30:00Z' }];
const csv = 'Div,Date,Time,HomeTeam,AwayTeam,AvgH,AvgD,AvgA,Avg>2.5,Avg<2.5\nE0,19/12/2026,15:00,Man City,Hull,1.25,6.5,11,1.33,3.3\nE0,20/12/2026,16:30,Tottenham,Man United,2.4,3.5,2.9,1.7,2.1\nSC0,19/12/2026,15:00,Celtic,Hearts,1.3,5,9,1.5,2.5\nE0,19/12/2026,15:00,Mystery FC,Man City,2,3,4,2,2\n';
const r = await loadOdds(bs, fx, [16], async () => '﻿' + csv);
assert.equal(r.priced, 2); assert.ok(r.byFixture[11].lh > 2.2 && r.byFixture[11].la < 1.0 && r.byFixture[11].lh > 3 * r.byFixture[11].la); assert.deepEqual(r.unmatched, ['Mystery FC v Man City']);
const bad = await loadOdds(bs, fx, [16], async () => { throw new Error('offline'); });
assert.equal(bad.priced, 0); assert.equal(bad.error, 'offline');
console.log('All odds tests passed.', JSON.stringify(g), JSON.stringify(r.byFixture));

// Learnt odds weight: picks the weight that best explains goals, moves at most 0.25, needs 30 fixtures.
import { fitOddsW } from './lib/introspect.mjs';
const mk = (n, mh, oh, gh) => Array.from({ length: n }, () => ({ mh, ma: 1.2, oh, oa: 1.2, gh, ga: 1 }));
assert.equal(fitOddsW(mk(10, 1, 2, 2), 0.5).w, 0.5);
const fw = fitOddsW([...mk(20, 1.0, 2.0, 2), ...mk(20, 1.0, 2.0, 3)], 0.5);
assert.equal(fw.best, 1); assert.equal(fw.w, 0.75);
console.log('Odds weight tests passed.');
