About 150,000 people were killed in armed conflicts involving governments in 2025, six in ten of them in Europe; in the mid-2000s the yearly toll was nearer 20,000. Deaths in every armed conflict, fight between armed groups and campaign of killing civilians worldwide since 1989, from the Uppsala Conflict Data Program.

## Coverage and sources

How many people were killed in the world's armed conflicts, conflict by conflict and year by year since 1989, as counted by the Uppsala Conflict Data Program (UCDP) at Uppsala University. The main table gives battle-related deaths in every state-based armed conflict (one where at least one side is the government of a state and the fighting kills at least 25 people in a calendar year), with the sides, location, region, type of conflict and what it is fought over. Two smaller tables add UCDP's other kinds of organized violence: fighting between groups none of which is a government (non-state conflict), and deliberate killing of civilians by governments and armed groups (one-sided violence). A fourth table sums all three by year and region. Every figure keeps UCDP's low, best and high estimates. In 2025 UCDP counted 153,643 battle-related deaths (best estimate; low 141,388, high 237,196) in 65 state-based conflicts, 14,483 deaths in non-state conflicts and 76,453 civilians killed in one-sided violence.

## What stands out

All death totals, comparisons and rankings below use UCDP version 26.1 best estimates; ranges give UCDP's low and high estimates. In 2025, state-based armed conflicts accounted for 153,643 battle-related deaths (141,388–237,196), 2.9 times the 52,676 in 2019 (48,642–61,722). Using UCDP's primary-side names, the largest conflict was Government of Russia (Soviet Union) versus Government of Ukraine: 94,741 deaths, or 62% of the state-based total (87,321–140,889). Next were Government of Israel versus Hamas, PIJ, PRC, Palestinian Mujahideen Movement: 14,434 (13,818–15,110); and Government of Sudan versus RSF, SFA, SPLM/A-North: 12,269 (11,718–12,661). Across 1989–2025, the highest annual state-based best estimate was 284,981 in 2022 (255,298–378,706). The 2025 best estimate was close to 2024's 155,038 (131,580–195,831).

## Data

- `data/state-based-conflicts.csv`: one row per state-based armed conflict and year with at least 25 battle-related deaths (1,650 rows, 1989-2025). UCDP's Battle-Related Deaths Dataset, conflict level. Columns: `year`, `conflict_id`, `location` (country or countries whose government claims the incompatibility), `side_a`, `side_a_2nd` (states sending troops to side A), `side_b`, `side_b_2nd`, `incompatibility` (territory, government, or both), `territory_name`, `type_of_conflict` (extrasystemic, interstate, intrastate, internationalized intrastate), `region`, `battle_location`, `deaths_low`, `deaths_best`, `deaths_high`.
- `data/non-state-conflicts.csv`: one row per non-state conflict and year (1,821 rows). Columns: `year`, `conflict_id`, `side_a`, `side_b`, `organization` (formally organized groups; supporters of parties or other organizations; communal identity groups), `location`, `region` and the three estimates.
- `data/one-sided-violence.csv`: one row per actor and year that killed at least 25 civilians (1,408 rows). Columns: `year`, `conflict_id`, `actor_id`, `actor_name`, `actor_name_full`, `is_government`, `location`, `region` and the three estimates.
- `data/deaths-by-region.csv`: totals by `year`, `violence_type` (state-based, non-state, one-sided) and `region` (Africa, Americas, Asia, Europe, Middle East, Multiple regions), with `count` (conflicts or actors) and the summed `deaths_low`, `deaths_best`, `deaths_high` (666 rows: every combination, zeros included).

Regions are UCDP's: Europe, Middle East, Asia, Africa and the Americas, defined by Gleditsch and Ward country codes. For state-based conflicts the region is that of the incompatibility, not of the fighting, so Government of Russia (Soviet Union) versus Government of Ukraine counts under Europe. A few rows have more than one region (state-based conflict-years: conflict 13692 in 2001, conflict 420 in 2003, and conflict 16099 in 2024 and 2025). In the row files they list each region, separated by "; ". In `deaths-by-region.csv` each such row is counted once, under Multiple regions, so regions add up to the world total without double counting.

## Definitions (UCDP)

- **State-based armed conflict**: "a contested incompatibility that concerns government and/or territory over which the use of armed force between two parties, of which at least one is the government of a state, has resulted in at least 25 battle-related deaths in one calendar year."
- **Battle-related deaths**: deaths caused by the warring parties that can be directly related to combat, military and civilian alike, including civilians killed in crossfire and indiscriminate bombing. They are not war-related deaths, which would also count deaths from disease, starvation and crime, and they exclude attacks aimed only at civilians (one-sided violence).
- **Non-state conflict**: "the use of armed force between two organized armed groups, neither of which is the government of a state, which results in at least 25 battle-related deaths in a year."
- **One-sided violence**: "the use of armed force by the government of a state or by a formally organized group against civilians which results in at least 25 deaths." Extrajudicial killings in custody are excluded. The threshold is 25 civilian deaths per actor per year.
- **Best, low and high estimates**: the best estimate is UCDP's most reliable figure, summed over all incidents in the year; where sources disagree and none is judged more reliable, UCDP takes the lower figure. The low and high estimates give an uncertainty range. UCDP: "it is possible that there are more fatalities than the UCDP high estimate, but it is very unlikely that there is fewer than the UCDP best estimate."

## Caveats

- **These are estimates from public reports.** UCDP's figures are deliberately cautious and based on publicly available sources; many events go unreported. The range can be wide: for Government of Russia (Soviet Union) versus Government of Ukraine in 2025 the high estimate is 49% above the best estimate; for the Sudan Founding Alliance's killing of civilians in 2025 the best estimate is 61,973 but the low estimate is 8,288. Use `deaths_best` for totals and rankings and show the range where it matters.
- **Low estimates can fall below the threshold**, even to 0 (75 state-based conflict-years have a low estimate under 25), because inclusion is decided on the best estimate.
- **Only conflict-years or actor-years meeting the threshold are listed.** Inclusion requires a UCDP best estimate of at least 25 deaths in the relevant category; observations below that threshold do not appear.
- **Do not add the three types without thinking.** UCDP codes each death to one category, but the one-sided figures are civilians killed deliberately, not battle deaths.
- **The worldwide one-sided-violence series peaks in 1994** at 779,685 deaths (UCDP best estimate), of which 759,800 (97.4%) are attributed to Government of Rwanda. This exceptional year strongly affects the scale of charts.
- **Location fields have different meanings.** In the state-based table, `location` identifies the country or countries whose governments have a primary claim to the incompatibility; `battle_location` lists countries where deaths were recorded. In the non-state and one-sided tables, `location` lists countries where violence occurred. These occurrence fields include a country even if only one death occurred there and do not allocate deaths geographically; use UCDP's Georeferenced Event Dataset (GED) for spatial analysis.
- **UCDP revises past years** with every annual release. This is version 26.1; numbers from other versions will differ. Names are UCDP's (e.g. "Russia (Soviet Union)", "DR Congo (Zaire)").

## Source and licence

Uppsala Conflict Data Program (UCDP), Department of Peace and Conflict Research, Uppsala University, https://ucdp.uu.se/downloads/: UCDP Battle-Related Deaths Dataset version 26.1 (conflict level), UCDP Non-State Conflict Dataset version 26.1 and UCDP One-sided Violence Dataset version 26.1, retrieved 2026-11-29. Codebooks: https://ucdp.uu.se/downloads/brd/ucdp-brd-codebook-261.pdf, https://ucdp.uu.se/downloads/nsos/ucdp-nonstate-261.pdf, https://ucdp.uu.se/downloads/nsos/ucdp-onesided-261.pdf.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). UCDP's downloads page: "All datasets are free of charge and licensed under CC BY 4.0 — you are free to use and redistribute them provided you cite the relevant publications listed with each dataset."

Please cite, as UCDP asks for all three datasets:

- Davies, Shawn, Therése Pettersson and Magnus Öberg (2026). Organized violence 1989–2025, and violent political protests. *Journal of Peace Research* 63(4). https://doi.org/10.1093/jopres/xjag046
- For non-state conflicts, also: Sundberg, Ralph, Kristine Eck and Joakim Kreutz (2012). Introducing the UCDP Non-State Conflict Dataset. *Journal of Peace Research* 49(2): 351-362.
- For one-sided violence, also: Eck, Kristine and Lisa Hultman (2007). One-sided violence against civilians in war: insights from new fatality data. *Journal of Peace Research* 44(2): 233-246.

Always give the version number (26.1). This is DataHub's tidy compilation of UCDP's data, with UCDP's codes replaced by their codebook labels; it is not an official UCDP product.

This is a frozen snapshot of UCDP version 26.1, retrieved 2026-11-29. UCDP releases a new version once a year, with a new file name each time; `scripts/fetch.mjs` downloads the files and `scripts/build.mjs` rebuilds the tables, checking that low, best and high estimates are in order, that nothing is dropped and that the regional totals match the conflict rows.
