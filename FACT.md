# Fact check: battle-deaths

Claims (README intro, "What stands out", Data and Caveats; PACK.md). All from UCDP version 26.1, best estimates unless stated:

- 2025 state-based battle-related deaths: 153,643 (low 141,388, high 237,196) in 65 conflicts; 2019: 52,676 (ratio 2.92, "2.9 times"); 2024: 155,038.
- 2025 largest conflicts: Government of Russia (Soviet Union) versus Government of Ukraine (conflict 13243) 94,741, 61.7% of the total ("62%"), low 87,321, high 140,889 (high 48.7% above best, "49%"); Government of Israel versus Hamas, PIJ, PRC, Palestinian Mujahideen Movement (conflict 234) 14,434; Government of Sudan versus RSF, SFA, SPLM/A-North (conflict 309) 12,269.
- State-based battle-related deaths, UCDP best estimates, 1989–2025: highest annual total 2022, 284,981 (low 255,298, high 378,706); second-highest 2021, 199,816; lowest 2005, 12,437. Also low/high: 2019 48,642–61,722; 2024 131,580–195,831.
- 2025 non-state: 14,483; one-sided: 76,453 (2024: 14,260), of which Sudan Founding Alliance (SFA) best 61,973, low 8,288, high 77,011; within 1989–2025, the only year with a higher worldwide one-sided-violence best estimate than 2025 is 1994 (779,685), 97.4% of it by the Government of Rwanda (759,800).
- 2025 state-based by region: Europe 94,741, Africa 32,497, Middle East 17,545, Asia 6,570, Americas 1,509, Multiple regions 781.
- 75 state-based conflict-years have a low estimate under 25. Multi-region state-based conflict-years: conflict 13692 in 2001; conflict 420 in 2003; conflict 16099 in 2024 and 2025.
- 2025 state-based plus non-state battle deaths: 168,126, of which Government of Russia (Soviet Union) versus Government of Ukraine is 56.35% (state-based only: 61.7%).
- Row counts: 1,650 / 1,821 / 1,408 / 666.

Also check the licence quote in `archive/PROVENANCE.md` and the README against https://ucdp.uu.se/downloads/ (archived as `archive/ucdp-downloads-page.html`), and the definitions against the codebooks in `archive/codebooks/`.

Recompute (run in the dataset root; Node 18+, no dependencies):

```sh
node --input-type=module - <<'JS'
import { readFileSync } from "node:fs";
const parse = (f) => { const [h, ...b] = readFileSync(f, "utf8").trim().split("\n"); const H = h.split(","); return b.map((l) => { const v = []; let s = "", q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '"') { if (q && l[i + 1] === '"') { s += '"'; i++; } else q = !q; } else if (c === "," && !q) { v.push(s); s = ""; } else s += c; } v.push(s); return Object.fromEntries(H.map((k, i) => [k, v[i]])); }); };
const S = parse("data/state-based-conflicts.csv"), N = parse("data/non-state-conflicts.csv"), O = parse("data/one-sided-violence.csv"), R = parse("data/deaths-by-region.csv");
const tot = (rows, y, k = "deaths_best") => rows.filter((r) => +r.year === y).reduce((s, r) => s + +r[k], 0);
const years = [...new Set(S.map((r) => +r.year))].sort((a, b) => a - b), last = years.at(-1);
const series = years.map((y) => [y, tot(S, y)]);
const s25 = tot(S, last), s19 = tot(S, 2019);
const top = S.filter((r) => +r.year === last).sort((a, b) => b.deaths_best - a.deaths_best).slice(0, 5).map((r) => ({ conflict_id: +r.conflict_id, location: r.location, side_b: r.side_b, best: +r.deaths_best, low: +r.deaths_low, high: +r.deaths_high, share_pct: +(100 * r.deaths_best / s25).toFixed(1) }));
const regionLast = Object.fromEntries(R.filter((r) => +r.year === last && r.violence_type === "state-based").map((r) => [r.region, +r.deaths_best]));
const osSeries = years.map((y) => [y, tot(O, y)]);
console.log(JSON.stringify({
  years: [years[0], last],
  state_based_best: { [last]: s25, 2024: tot(S, 2024), 2019: s19, ratio_last_vs_2019: +(s25 / s19).toFixed(2), low_last: tot(S, last, "deaths_low"), high_last: tot(S, last, "deaths_high") },
  conflicts_last: S.filter((r) => +r.year === last).length, conflicts_2019: S.filter((r) => +r.year === 2019).length,
  top5_last: top,
  low_high: Object.fromEntries([2019, 2024, 2022].map((y) => [y, [tot(S, y, "deaths_low"), tot(S, y, "deaths_high")]])),
  state_plus_nonstate_last: tot(S, last) + tot(N, last), russia_share_of_state_plus_nonstate_pct: +(100 * top[0].best / (tot(S, last) + tot(N, last))).toFixed(2),
  peak_year: series.reduce((a, b) => (b[1] > a[1] ? b : a)), second: [...series].sort((a, b) => b[1] - a[1])[1], lowest: series.reduce((a, b) => (b[1] < a[1] ? b : a)),
  region_state_based_last: regionLast,
  non_state_best_last: tot(N, last), one_sided_best_last: tot(O, last), one_sided_2024: tot(O, 2024),
  one_sided_top_last: O.filter((r) => +r.year === last).sort((a, b) => b.deaths_best - a.deaths_best).slice(0, 2).map((r) => [r.actor_name, r.location, +r.deaths_low, +r.deaths_best, +r.deaths_high]),
  one_sided_years_above_last: osSeries.filter(([y, v]) => v > tot(O, last)),
  russia_high_over_best_pct: +(100 * (top[0].high / top[0].best - 1)).toFixed(1),
  rwanda_1994: O.filter((r) => +r.year === 1994).sort((a, b) => b.deaths_best - a.deaths_best).slice(0, 1).map((r) => [r.actor_name, +r.deaths_best, +(100 * r.deaths_best / tot(O, 1994)).toFixed(1)]),
  state_low_below_25: S.filter((r) => +r.deaths_low < 25).length,
  multi_region_state: S.filter((r) => r.region.includes(";")).map((r) => [+r.year, r.side_a, r.side_b]),
  rows: { state: S.length, nonstate: N.length, onesided: O.length, region: R.length },
}, null, 1));
JS
```

Output (2026-11-29):

```json
{
 "years": [
  1989,
  2025
 ],
 "state_based_best": {
  "2019": 52676,
  "2024": 155038,
  "2025": 153643,
  "ratio_last_vs_2019": 2.92,
  "low_last": 141388,
  "high_last": 237196
 },
 "conflicts_last": 65,
 "conflicts_2019": 57,
 "top5_last": [
  {
   "conflict_id": 13243,
   "location": "Russia (Soviet Union), Ukraine",
   "side_b": "Government of Ukraine",
   "best": 94741,
   "low": 87321,
   "high": 140889,
   "share_pct": 61.7
  },
  {
   "conflict_id": 234,
   "location": "Israel",
   "side_b": "Hamas, PIJ, PRC, Palestinian Mujahideen Movement",
   "best": 14434,
   "low": 13818,
   "high": 15110,
   "share_pct": 9.4
  },
  {
   "conflict_id": 309,
   "location": "Sudan",
   "side_b": "RSF, SFA, SPLM/A-North",
   "best": 12269,
   "low": 11718,
   "high": 12661,
   "share_pct": 8
  },
  {
   "conflict_id": 283,
   "location": "DR Congo (Zaire)",
   "side_b": "AFC, CRP",
   "best": 4428,
   "low": 4253,
   "high": 21297,
   "share_pct": 2.9
  },
  {
   "conflict_id": 16069,
   "location": "Ethiopia",
   "side_b": "Fano",
   "best": 3835,
   "low": 2275,
   "high": 12282,
   "share_pct": 2.5
  }
 ],
 "low_high": {
  "2019": [
   48642,
   61722
  ],
  "2022": [
   255298,
   378706
  ],
  "2024": [
   131580,
   195831
  ]
 },
 "state_plus_nonstate_last": 168126,
 "russia_share_of_state_plus_nonstate_pct": 56.35,
 "peak_year": [
  2022,
  284981
 ],
 "second": [
  2021,
  199816
 ],
 "lowest": [
  2005,
  12437
 ],
 "region_state_based_last": {
  "Africa": 32497,
  "Americas": 1509,
  "Asia": 6570,
  "Europe": 94741,
  "Middle East": 17545,
  "Multiple regions": 781
 },
 "non_state_best_last": 14483,
 "one_sided_best_last": 76453,
 "one_sided_2024": 14260,
 "one_sided_top_last": [
  [
   "SFA",
   "Sudan",
   8288,
   61973,
   77011
  ],
  [
   "IS",
   "Afghanistan, Burkina Faso, Cameroon, DR Congo (Zaire), Iraq, Mali, Mozambique, Niger, Nigeria, Pakistan, Philippines, Syria",
   2302,
   2399,
   2506
  ]
 ],
 "one_sided_years_above_last": [
  [
   1994,
   779685
  ]
 ],
 "russia_high_over_best_pct": 48.7,
 "rwanda_1994": [
  [
   "Government of Rwanda",
   759800,
   97.4
  ]
 ],
 "state_low_below_25": 75,
 "multi_region_state": [
  [
   2001,
   "Government of Afghanistan",
   "Government of United Kingdom, Government of United States of America"
  ],
  [
   2003,
   "Government of Australia, Government of United Kingdom, Government of United States of America",
   "Government of Iraq"
  ],
  [
   2024,
   "Government of United Kingdom, Government of United States of America",
   "Government of Yemen (North Yemen)"
  ],
  [
   2025,
   "Government of United Kingdom, Government of United States of America",
   "Government of Yemen (North Yemen)"
  ]
 ],
 "rows": {
  "state": 1650,
  "nonstate": 1821,
  "onesided": 1408,
  "region": 666
 }
}
```
