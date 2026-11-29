// Download the UCDP version 26.1 files into archive/ and record them in archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+; needs `unzip` on the PATH)
//
// UCDP puts the version in every file name (…-261-…), so a new release needs
// a new VERSION here and a re-check of the build. This dataset is a frozen
// snapshot of 26.1 (see archive/PROVENANCE.md).

import { writeFileSync, readFileSync, mkdirSync, rmSync, readdirSync, renameSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCSV } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const BASE = "https://ucdp.uu.se/downloads/";

// [url path, local name, kind]
const FILES = [
  ["", "ucdp-downloads-page.html", "page"],
  ["brd/ucdp-brd-conf-261-csv.zip", "BattleDeaths_v26_1_conf.csv", "zip"],
  ["nsos/ucdp-nonstate-261-csv.zip", "NonState_v26_1.csv", "zip"],
  ["nsos/ucdp-onesided-261-csv.zip", "OneSided_v26_1.csv", "zip"],
  ["brd/ucdp-brd-codebook-261.pdf", "codebooks/ucdp-brd-codebook-261.pdf", "file"],
  ["nsos/ucdp-nonstate-261.pdf", "codebooks/ucdp-nonstate-261.pdf", "file"],
  ["nsos/ucdp-onesided-261.pdf", "codebooks/ucdp-onesided-261.pdf", "file"],
];

const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
const out = [];
mkdirSync(join(ARCHIVE, "codebooks"), { recursive: true });

for (const [path, name, kind] of FILES) {
  const url = BASE + path;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const rec = { url, file: name, retrieved, bytes: buf.length, sha256: sha(buf) };
  if (kind === "zip") {
    const tmp = join(ARCHIVE, ".unzip");
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp);
    writeFileSync(join(tmp, "f.zip"), buf);
    execFileSync("unzip", ["-q", "f.zip"], { cwd: tmp });
    const csvs = readdirSync(tmp).filter((f) => f.endsWith(".csv"));
    if (csvs.length !== 1 || csvs[0] !== name) throw new Error(`${url}: expected ${name}, got ${csvs}`);
    renameSync(join(tmp, name), join(ARCHIVE, name));
    rmSync(tmp, { recursive: true, force: true });
    const csv = readFileSync(join(ARCHIVE, name));
    Object.assign(rec, { zip_bytes: buf.length, zip_sha256: rec.sha256, bytes: csv.length, sha256: sha(csv), rows: parseCSV(csv.toString("utf8")).records.length });
  } else {
    writeFileSync(join(ARCHIVE, name), buf);
  }
  out.push(rec);
  console.log(`${name}: ${rec.bytes} bytes${rec.rows ? `, ${rec.rows} rows` : ""}`);
}
writeFileSync(join(ARCHIVE, "sources.json"), JSON.stringify(out, null, 2) + "\n");
