# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from the Uppsala Conflict Data Program's downloads page, https://ucdp.uu.se/downloads/. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `BattleDeaths_v26_1_conf.csv` | https://ucdp.uu.se/downloads/brd/ucdp-brd-conf-261-csv.zip | UCDP Battle-Related Deaths Dataset v26.1, conflict level; 1,650 rows, 1989-2025 |
| `NonState_v26_1.csv` | https://ucdp.uu.se/downloads/nsos/ucdp-nonstate-261-csv.zip | UCDP Non-State Conflict Dataset v26.1; 1,821 rows (some quoted fields contain line breaks, so the file has more lines than rows) |
| `OneSided_v26_1.csv` | https://ucdp.uu.se/downloads/nsos/ucdp-onesided-261-csv.zip | UCDP One-sided Violence Dataset v26.1; 1,408 rows |
| `codebooks/ucdp-brd-codebook-261.pdf` | https://ucdp.uu.se/downloads/brd/ucdp-brd-codebook-261.pdf | Battle-Related Deaths codebook v26.1 (definitions, estimates, variables, region codes) |
| `codebooks/ucdp-nonstate-261.pdf` | https://ucdp.uu.se/downloads/nsos/ucdp-nonstate-261.pdf | Non-State Conflict codebook v26.1 |
| `codebooks/ucdp-onesided-261.pdf` | https://ucdp.uu.se/downloads/nsos/ucdp-onesided-261.pdf | One-sided Violence codebook v26.1 |
| `ucdp-downloads-page.html` | https://ucdp.uu.se/downloads/ | The downloads page, for the licence and citation wording |

Each CSV is stored as extracted from its zip, unchanged. `sources.json` records each URL, the sizes and sha256 of the zip and the CSV, the row count and the retrieval date. Every row carries `version` 26.1, which the build checks.

UCDP offers the Battle-Related Deaths Dataset at dyad level and at conflict level. The codebook calls the conflict version "an automatic aggregation of the dyadic version"; this dataset uses the conflict version because the task is deaths per conflict and year. The dyad-level file is at https://ucdp.uu.se/downloads/brd/ucdp-brd-dyadic-261-csv.zip.

## What the build does

`scripts/build.mjs` keeps UCDP's values unchanged and replaces codes by the labels in the codebooks: region (1 Europe, 2 Middle East, 3 Asia, 4 Africa, 5 Americas), incompatibility (1 territory, 2 government, 3 government and territory), type of conflict (1 extrasystemic, 2 interstate, 3 intrastate, 4 internationalized intrastate), non-state `org` (1 formally organized groups, 2 supporters of parties or other organizations, 3 communal identity groups) and `is_government_actor` (1 = true). It trims stray spaces and line breaks from names, and drops columns a reader rarely needs (dyad identifiers, Gleditsch-Ward codes, mother-tongue names, start and end dates); they remain in the archived files. It then sums every table by year, region and type, putting rows UCDP codes to more than one region under "Multiple regions".

Checks (the build stops if any fails): expected columns present; version 26.1 on every row; one row per year and conflict (or actor); every year 1989-2025 present; whole-number estimates with low <= best <= high; best estimates at least 25; row counts and best-estimate totals unchanged from the source; regional totals equal to the row totals for every year, type and estimate.

## Upkeep

UCDP publishes a new version every year (26.1 covers 1989-2025) and revises earlier years each time. The download URLs carry the version (`-261-`), so they change with every release and a scheduled job could not find the new files without guessing names. The dataset is therefore a frozen snapshot of version 26.1. To update it, change the file names in `scripts/fetch.mjs` and `VERSION`/`LAST_YEAR` in `scripts/build.mjs`, then re-run both.

## Licence

UCDP's downloads page (archived as `ucdp-downloads-page.html`, sha256 `db03b5cc3756df5b50dc297069eaa4a1eec08ecd0826924f17cfffcd0cfbe1e5`), quoted verbatim:

> All datasets are free of charge and licensed under CC BY 4.0 — you are free to use and redistribute them provided you cite the relevant publications listed with each dataset.

"CC BY 4.0" links to https://creativecommons.org/licenses/by/4.0/.

## Citation

For each of the three datasets the downloads page says "Please cite" Davies, Pettersson and Öberg, "Organized violence 1989–2025, and violent political protests", Journal of Peace Research, 2026, https://doi.org/10.1093/jopres/xjag046 (the codebooks give it as volume 63(4)). It also lists, for the Non-State Conflict Dataset, Sundberg, Eck and Kreutz (2012), Journal of Peace Research 49(2), and for the One-sided Violence Dataset, Eck and Hultman (2007), Journal of Peace Research 44(2). The codebooks add: "Always include the Version number in analyses using the dataset."

The BRD codebook is internally inconsistent: its dyadic-variable table gives incompatibility codes 1 = territory and 2 = government, while its conflict-variable table reverses those labels. We retain 1 = territory and 2 = government, consistent with the dyadic table and the archived CSV: every code-1 row names a territory and every code-2 row leaves that field empty.
