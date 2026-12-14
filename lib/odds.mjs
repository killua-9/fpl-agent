// Bookmaker odds for upcoming Premier League fixtures, turned into expected goals for each side.
//
// Source: football-data.co.uk fixtures.csv (free, no key). It lists the coming week's fixtures with average pre-match
// odds across bookmakers for home/draw/away and over/under 2.5 goals. The bookmaker margin is removed, then the two
// Poisson goal rates that best reproduce those four probabilities are found by grid search.
//
// Why: on 110 matches of 2026/27, odds-implied clean-sheet chances beat an xG-rating method like the model's
// (Brier 0.396 against 0.409) and a 50/50 blend gave the best goals log-likelihood. Odds are an independent estimate,
// so averaging them in also reduces the selection error the optimiser exploits.

const URL = 'https://football-data.co.uk/fixtures.csv';
const ALIAS = { manutd: 'manunited', spurs: 'tottenham', nottinghamforest: 'nottmforest', wolverhampton: 'wolves', wolverhamptonwanderers: 'wolves', newcastleunited: 'newcastle', leedsunited: 'leeds', westhamunited: 'westham', brightonandhovealbion: 'brighton', brightonhovealbion: 'brighton', afcbournemouth: 'bournemouth', sheffieldunited: 'sheffieldutd' };
export const teamKey = s => { let k = String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, ''); k = k.replace(/(city|town|fc|afc)$/, ''); return ALIAS[k] || k; };

export function parseCsv(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
  const head = lines[0].split(',');
  return lines.slice(1).map(l => { const c = l.split(','); const o = {}; head.forEach((h, i) => o[h] = c[i]); return o; });
}

const fact = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880];
const pois = (k, l) => Math.exp(-l) * l ** k / fact[k];
function outcome(lh, la) {
  let H = 0, D = 0, A = 0, O = 0;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const p = pois(i, lh) * pois(j, la);
    if (i > j) H += p; else if (i === j) D += p; else A += p;
    if (i + j > 2) O += p;
  }
  return [H, D, A, O];
}
// Expected goals for home and away from decimal odds; null if the odds are missing or unusable.
export function impliedGoals(oh, od, oa, over, under) {
  if (![oh, od, oa].every(x => x > 1)) return null;
  const s = 1 / oh + 1 / od + 1 / oa, ph = 1 / oh / s, pd = 1 / od / s, pa = 1 / oa / s;
  const po = over > 1 && under > 1 ? (1 / over) / (1 / over + 1 / under) : null;
  let best = null;
  for (let a = 0.2; a <= 4.0001; a += 0.05) for (let b = 0.2; b <= 4.0001; b += 0.05) {
    const [H, D, A, O] = outcome(a, b);
    const e = (H - ph) ** 2 + (D - pd) ** 2 + (A - pa) ** 2 + (po == null ? 0 : (O - po) ** 2);
    if (!best || e < best[0]) best = [e, a, b];
  }
  return { lh: +best[1].toFixed(2), la: +best[2].toFixed(2) };
}

// Returns { byFixture: { <FPL fixture id>: { lh, la } }, priced, unmatched[] }. Never throws: no odds means the model
// simply runs on its own ratings.
export async function loadOdds(bs, fixtures, gws, fetchText = async u => (await fetch(u, { redirect: 'follow' })).text()) {
  const out = { byFixture: {}, priced: 0, unmatched: [], source: URL };
  try {
    const rows = parseCsv(await fetchText(URL)).filter(r => r.Div === 'E0'); out.rows = rows.length;
    const tk = {}; bs.teams.forEach(t => { tk[teamKey(t.name)] = t.id; tk[teamKey(t.short_name)] = t.id; });
    const day = s => { const [d, m, y] = s.split('/').map(Number); return Date.UTC(y, m - 1, d); };
    for (const r of rows) {
      const h = tk[teamKey(r.HomeTeam)], a = tk[teamKey(r.AwayTeam)];
      if (!h || !a) { out.unmatched.push(`${r.HomeTeam} v ${r.AwayTeam}`); continue; }
      const f = fixtures.find(x => x.team_h === h && x.team_a === a && gws.includes(x.event) && x.kickoff_time && Math.abs(Date.parse(x.kickoff_time.slice(0, 10)) - day(r.Date)) <= 86400000 * 1.5);
      if (!f) continue;
      const num = k => +r[k] || 0;
      const g = impliedGoals(num('AvgH') || num('B365H'), num('AvgD') || num('B365D'), num('AvgA') || num('B365A'), num('Avg>2.5') || num('B365>2.5'), num('Avg<2.5') || num('B365<2.5'));
      if (g) { out.byFixture[f.id] = g; out.priced++; }
    }
  } catch (x) { out.error = String(x.message || x); }
  return out;
}
