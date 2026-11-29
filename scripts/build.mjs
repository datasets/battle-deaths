// Build the four CSVs in data/ from UCDP's version 26.1 files in archive/.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// Inputs (archive/, see PROVENANCE.md):
//   BattleDeaths_v26_1_conf.csv   UCDP Battle-Related Deaths Dataset, conflict level
//   NonState_v26_1.csv            UCDP Non-State Conflict Dataset
//   OneSided_v26_1.csv            UCDP One-sided Violence Dataset
//
// Values are UCDP's, unchanged; codes are replaced by their codebook labels.
// The build stops with an error if any check at the end fails.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCSV, toCSV } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = "26.1";
const FIRST_YEAR = 1989, LAST_YEAR = 2025;
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const tidy = (s) => s.replace(/\s+/g, " ").trim(); // names only: UCDP has stray spaces and line breaks
const read = (f) => parseCSV(readFileSync(join(ROOT, "archive", f), "utf8"));
const int = (s, ctx) => {
  if (!/^\d+$/.test(s)) throw new Error(`not a whole number: ${JSON.stringify(s)} (${ctx})`);
  return Number(s);
};

// Codebook labels (UCDP codebooks v26.1, archive/codebooks/).
const REGIONS = { 1: "Europe", 2: "Middle East", 3: "Asia", 4: "Africa", 5: "Americas" };
const REGION_ORDER = ["Africa", "Americas", "Asia", "Europe", "Middle East", "Multiple regions"];
const INCOMPATIBILITY = { 1: "territory", 2: "government", 3: "government and territory" };
const TYPE = { 1: "extrasystemic", 2: "interstate", 3: "intrastate", 4: "internationalized intrastate" };
const ORG = { 1: "formally organized groups", 2: "supporters of parties or other organizations", 3: "communal identity groups" };

const regionList = (s, ctx) => s.split(",").map((x) => {
  const r = REGIONS[x.trim()];
  if (!r) throw new Error(`unknown region code ${JSON.stringify(x)} (${ctx})`);
  return r;
});

function expectColumns(name, header, cols) {
  for (const c of cols) check(header.includes(c), `${name}: column ${c} missing`);
}
function estimates(r, lo, be, hi, ctx) {
  const e = { deaths_low: int(r[lo], ctx), deaths_best: int(r[be], ctx), deaths_high: int(r[hi], ctx) };
  check(e.deaths_low <= e.deaths_best && e.deaths_best <= e.deaths_high, `${ctx}: low <= best <= high fails`);
  return e;
}
function common(name, header, records, keyOf) {
  check(records.every((r) => r.version === VERSION), `${name}: version is not ${VERSION} everywhere`);
  const keys = new Set();
  for (const r of records) {
    const k = keyOf(r);
    check(!keys.has(k), `${name}: duplicate key ${k}`);
    keys.add(k);
    const y = int(r.year, name);
    check(y >= FIRST_YEAR && y <= LAST_YEAR, `${name}: year ${y} outside ${FIRST_YEAR}-${LAST_YEAR}`);
  }
  const years = new Set(records.map((r) => +r.year));
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) check(years.has(y), `${name}: no rows for ${y}`);
}

// --- State-based conflicts (Battle-Related Deaths, conflict level) ------------
const brd = read("BattleDeaths_v26_1_conf.csv");
expectColumns("brd", brd.header, ["conflict_id", "location_inc", "side_a", "side_a_2nd", "side_b", "side_b_2nd", "incompatibility", "territory_name", "year", "bd_best", "bd_low", "bd_high", "type_of_conflict", "battle_location", "region", "version"]);
common("brd", brd.header, brd.records, (r) => `${r.year}/${r.conflict_id}`);
const stateBased = brd.records.map((r) => {
  const ctx = `brd ${r.year} conflict ${r.conflict_id}`;
  const regions = regionList(r.region, ctx);
  check(INCOMPATIBILITY[r.incompatibility], `${ctx}: incompatibility ${r.incompatibility}`);
  check(TYPE[r.type_of_conflict], `${ctx}: type_of_conflict ${r.type_of_conflict}`);
  return {
    year: +r.year, conflict_id: int(r.conflict_id, ctx), location: tidy(r.location_inc),
    side_a: tidy(r.side_a), side_a_2nd: tidy(r.side_a_2nd), side_b: tidy(r.side_b), side_b_2nd: tidy(r.side_b_2nd),
    incompatibility: INCOMPATIBILITY[r.incompatibility], territory_name: tidy(r.territory_name),
    type_of_conflict: TYPE[r.type_of_conflict], region: regions.join("; "), battle_location: tidy(r.battle_location),
    ...estimates(r, "bd_low", "bd_best", "bd_high", ctx), _regions: regions,
  };
}).sort((a, b) => a.year - b.year || b.deaths_best - a.deaths_best || a.conflict_id - b.conflict_id);
check(stateBased.every((r) => r.deaths_best >= 25), "brd: a best estimate below the 25-death threshold");

// --- Non-state conflicts -----------------------------------------------------
const ns = read("NonState_v26_1.csv");
expectColumns("nonstate", ns.header, ["conflict_id", "org", "side_a_name", "side_b_name", "year", "best_fatality_estimate", "low_fatality_estimate", "high_fatality_estimate", "location", "region", "version"]);
common("nonstate", ns.header, ns.records, (r) => `${r.year}/${r.conflict_id}`);
const nonState = ns.records.map((r) => {
  const ctx = `nonstate ${r.year} conflict ${r.conflict_id}`;
  const regions = regionList(r.region, ctx);
  check(ORG[r.org], `${ctx}: org ${r.org}`);
  return {
    year: +r.year, conflict_id: int(r.conflict_id, ctx), side_a: tidy(r.side_a_name), side_b: tidy(r.side_b_name),
    organization: ORG[r.org], location: tidy(r.location), region: regions.join("; "),
    ...estimates(r, "low_fatality_estimate", "best_fatality_estimate", "high_fatality_estimate", ctx), _regions: regions,
  };
}).sort((a, b) => a.year - b.year || b.deaths_best - a.deaths_best || a.conflict_id - b.conflict_id);
check(nonState.every((r) => r.deaths_best >= 25), "nonstate: a best estimate below 25");

// --- One-sided violence ------------------------------------------------------
const os = read("OneSided_v26_1.csv");
expectColumns("onesided", os.header, ["conflict_id", "actor_id", "actor_name", "actor_name_fulltext", "year", "best_fatality_estimate", "low_fatality_estimate", "high_fatality_estimate", "is_government_actor", "location", "region", "version"]);
common("onesided", os.header, os.records, (r) => `${r.year}/${r.conflict_id}`);
const oneSided = os.records.map((r) => {
  const ctx = `onesided ${r.year} conflict ${r.conflict_id}`;
  const regions = regionList(r.region, ctx);
  check(r.is_government_actor === "0" || r.is_government_actor === "1", `${ctx}: is_government_actor ${r.is_government_actor}`);
  return {
    year: +r.year, conflict_id: int(r.conflict_id, ctx), actor_id: int(r.actor_id, ctx), actor_name: tidy(r.actor_name),
    actor_name_full: tidy(r.actor_name_fulltext), is_government: r.is_government_actor === "1", location: tidy(r.location), region: regions.join("; "),
    ...estimates(r, "low_fatality_estimate", "best_fatality_estimate", "high_fatality_estimate", ctx), _regions: regions,
  };
}).sort((a, b) => a.year - b.year || b.deaths_best - a.deaths_best || a.conflict_id - b.conflict_id);
check(oneSided.every((r) => r.deaths_best >= 25), "onesided: a best estimate below 25");

// --- Year x region x type totals ---------------------------------------------
const TYPES = [["state-based", stateBased], ["non-state", nonState], ["one-sided", oneSided]];
const byRegion = [];
for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
  for (const [type, rows] of TYPES) {
    for (const region of REGION_ORDER) {
      const rs = rows.filter((r) => r.year === y && (r._regions.length > 1 ? "Multiple regions" : r._regions[0]) === region);
      const sum = (k) => rs.reduce((s, r) => s + r[k], 0);
      byRegion.push({ year: y, violence_type: type, region, count: rs.length, deaths_low: sum("deaths_low"), deaths_best: sum("deaths_best"), deaths_high: sum("deaths_high") });
    }
  }
}
// Every row lands in exactly one region bucket: totals must match the row files.
for (const [type, rows] of TYPES) {
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
    for (const k of ["count", "deaths_low", "deaths_best", "deaths_high"]) {
      const a = byRegion.filter((r) => r.year === y && r.violence_type === type).reduce((s, r) => s + r[k], 0);
      const yr = rows.filter((r) => r.year === y);
      const b = k === "count" ? yr.length : yr.reduce((s, r) => s + r[k], 0);
      check(a === b, `${type} ${y} ${k}: region totals ${a} != rows ${b}`);
    }
  }
}
// Raw source totals equal output totals (nothing dropped or changed).
for (const [name, src, rows, be] of [["brd", brd, stateBased, "bd_best"], ["nonstate", ns, nonState, "best_fatality_estimate"], ["onesided", os, oneSided, "best_fatality_estimate"]]) {
  check(src.records.length === rows.length, `${name}: row count changed`);
  check(src.records.reduce((s, r) => s + +r[be], 0) === rows.reduce((s, r) => s + r.deaths_best, 0), `${name}: best total changed`);
}

if (fail.length) {
  console.error("Build checks failed:\n- " + fail.join("\n- "));
  process.exit(1);
}

const write = (f, cols, rows) => {
  writeFileSync(join(ROOT, "data", f), toCSV(cols, rows));
  console.log(`data/${f}: ${rows.length} rows`);
};
const EST = ["deaths_low", "deaths_best", "deaths_high"];
write("state-based-conflicts.csv", ["year", "conflict_id", "location", "side_a", "side_a_2nd", "side_b", "side_b_2nd", "incompatibility", "territory_name", "type_of_conflict", "region", "battle_location", ...EST], stateBased);
write("non-state-conflicts.csv", ["year", "conflict_id", "side_a", "side_b", "organization", "location", "region", ...EST], nonState);
write("one-sided-violence.csv", ["year", "conflict_id", "actor_id", "actor_name", "actor_name_full", "is_government", "location", "region", ...EST], oneSided);
write("deaths-by-region.csv", ["year", "violence_type", "region", "count", ...EST], byRegion);
