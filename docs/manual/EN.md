# User guide — Google Reviews Dashboard

> Version v0.2.0, prepared for stable distribution. The candidate passed reference Chrome acceptance (#10); exhaustive native linguistic review and installation-specific validation were not performed. Publication and final artifact: #12.

## 1. Quick start

Use Google Chrome and the authorized build of `generar_dashboard.html`. Open it directly as a local file (`file://`). No Node, Python, server, extensions or installation are required. Manual imports and exports work offline; Apify is optional.

Start with the [fictional demo](../demo/README.md). Download the two example files as raw files. Select JSONL/JSON as the source, import `reviews.jsonl` and optionally `config.json`. Select **Generate dashboard**, open the downloaded HTML and choose **Entire imported range**. Expect 5 counted reviews, an average of 3.8 stars and 2 reviews excluded from store metrics (3 in the exclusions KPI, including the multiple-staff review). Demo dates are fixed.

## 2. Generate a dashboard

1. Select one or more Apify-compatible JSONL or JSON files. CSV is not supported.
2. Choose a store if several are detected. Each dashboard represents one store.
3. Optionally import the store's configuration JSON. If the identity does not match, choose another store or continue without the configuration; do not force a match.
4. Consolidation is the default capture mode. You can instead choose the latest or a specific complete capture. Duplicate observations by ID are reconciled; older observations missing from the newest capture may become audit records. Contradictory duplicates within a capture are blocked.
5. Review the summary, select **Generate dashboard**, and save and open `dashboard_tienda_<store_id>.html`.

The shared screenshots show r51 (`f5e0d64634fe24bb`) with the fictional demo in Spanish. For this candidate's software, see [LICENSE](../../LICENSE.md); CC BY data has separate terms.

![Generator with fictional demo files](../images/generator-files.webp)

Without a configuration, monthly targets are 200 reviews per store and 20 per staff member. Automatic name detection is approximate; always review the staff list and aliases.

New imports require the original `reviewId` of each review. Rows without a verifiable ID are omitted and reported, and do not establish complete coverage; a capture with no valid IDs is rejected. Older full backups retain local IDs as unverified, without automatically promoting them.

## 3. Read the report

The initial period is the last 30 calendar days including today. Select the current month, a month covered by the data, or Entire imported range. Monthly targets are not prorated; the full range does not display a comparison with the monthly store target. The ranking still shows each salesperson’s monthly target and percentage, and alerts still compare each salesperson’s count with that target. Missing or invalid dates may appear in the full range but not in bounded periods.

For period calculations, timestamps with a time zone are interpreted in Europe/Madrid; civil dates without a zone are preserved. When comparing the current month in progress with the previous month, the latter is the full month, not the same number of days.

- Summary: counted reviews, average rating, distribution and period targets. Global Google metrics, when available, belong to the capture and are not period calculations.
- Ranking: exactly one detected ranking-eligible staff member receives individual credit. Multiple eligible mentions count for the store without duplicate individual credit. Eligible staff with zero reviews remain visible.
- Reviews: filter identified, unidentified, multiple mentions, outside ranking and audit records. Review the text before correcting attribution. An automatic match is not proof of identity or performance. The period review and monitoring cards open the review explorer with their filters while retaining the period. Exclusion filters distinguish edited reviews, multiple staff, ranking settings and other reasons; multiple mentions count for the store, not the ranking.
- Alerts: counted reviews rated 3 stars or below and session alerts. Edited and otherwise excluded reviews remain visible but do not count. A possible absence does not confirm removal by Google. In consolidation, older audit records do not count; incremental updates do not remove existing credit solely because a review was not observed.
- Comparisons use available eligible reviews, including retained history. Uncertain coverage is indicated in the summary, ranking and JPG; without eligible previous data, no zero or delta is inferred. Partial captures do not prove a decline.

![Fictional demo summary and KPIs](../images/dashboard-summary.webp)

![Fictional demo staff ranking](../images/dashboard-ranking.webp)

## 4. Staff settings

Open Settings. Add staff members and comma-separated aliases (agreed names, nicknames or variants). Set store and individual targets. Select **Apply all changes** before checking the results. Attribution can also be corrected from the review explorer.

Active and in ranking: eligible for individual credit and visible even with zero reviews. Active outside ranking: identifiable but not individually ranked. Ignored: not attributed to that identity or automatically recreated. Merge into an active destination to combine aliases without duplicate targets. Ignoring or reactivating an existing group preserves the merge; do not merge different people based solely on a shared name.

Ambiguous compound names require manual review. Explicit configuration takes priority over the catalog. Do not use automated rankings as definitive employee evaluations.

Change the interface language or visual theme in Settings and apply changes. v0.2.0 offers six experimental interface languages. The r55 candidate, after v0.2.0 (#52), adds Valencian, Catalan, Basque and Galician (ten languages in total). In r55, if Chrome lacks Intl support for the requested regional formats, dates and numbers use es-ES without changing the language preference or the Europe/Madrid analytical time zone. The language does not alter original review data. The theme affects the HTML and JPG, not the calculations. Five themes are available: blue (default), yellow, green, warm orange and violet.

![Staff, language, and theme settings](../images/dashboard-config.webp)

## 5. Update and extend history

In Update data, use the JSON/JSONL import for a new capture of the same store. Review the preview and select **Apply update** or discard. The report is not changed before confirmation. Updates by ID preserve older unobserved records and canonical exclusions; do not assume full coverage.

For older files, use **Extend history (multiple JSON/JSONL files)**. The batch is validated and applied together. Older observations do not overwrite newer ones and do not change the latest snapshot's global metrics. Reliable dates and identities are required. Ambiguous local IDs, identity conflicts or contradictory duplicates may block the batch to protect KPIs. Do not alter IDs to force an import.

![Incremental data update preview](../images/dashboard-update.webp)

## 6. Optional Apify acquisition (online)

Use your own account and personal token, and only stores/data you are authorized to process. Review the Google and Apify terms. Do not share tokens or personal data. See [Apify's official integration documentation](https://docs.apify.com/integrations/api) for token management.

In the generator, choose Apify as the source and enter a Google Maps link or Place ID. The dashboard target is bound to the store and cannot be edited. Initial parameters are 90 calendar days, at most 600 reviews and a requested limit of USD 0.75. Review and adjust them. Controls accept 1–365 days, 1–5000 reviews and USD 0.01–10. Acquisition language is separate from interface language: the current provider requests `es`, which does not establish the actual language of review texts.

Before selecting **Retrieve reviews**, verify current prices, account, target, window, review limit and requested USD limit, then confirm consent. Charges may occur even when few or no reviews are returned; final cost is reported by the service or unknown. This does not guarantee exact cost or full coverage. Do not bypass a failed preflight.

Follow progress. If the connection fails after starting, do not repeat the POST: check the run in your account. With an existing Run ID and its corresponding token, **Recover results** retrieves that run without starting another. Cancellation is limited to runs started/controlled by the session; closing the tab does not cancel a remote run. Manage other runs from Apify.

In the generator, select **Confirm store and use reviews** before generating. In the dashboard, review and apply the update. If the API fails, keep existing data and use manual import. Do not disable CORS or use public proxies. The token is used in memory and is not saved in HTML, settings or backups.

## 7. Save, export and restore

| File | Purpose |
| --- | --- |
| Dashboard HTML | Keeps data and settings. Select Save updated dashboard and verify the download before closing. |
| Settings JSON | Staff, aliases, targets and preferences, not review history. |
| Observed reviews JSONL | Observations from the latest capture/update; not a full history backup. |
| Full JSON backup | History, provenance, alerts and settings; restore only in the updated generator. |
| Ranking JPG | Image of the selected period/theme; not a backup. It can include staff names and metrics; share only with authorization. |

Exporting settings applies pending settings changes first. It does not replace saving the updated HTML or a full JSON backup if you need to retain reviews and history.

Apply changes and save the updated HTML. Chrome uses normal file downloads; files are not automatically overwritten. To replace an older file, enable Chrome's option to ask where to save and check the filename. Reopen the downloaded file before deleting an older copy. The browser does not preserve session changes on its own.

To restore, open the updated generator, select the dashboard JSON backup in the full backup restoration section, choose **Restore and generate dashboard**, confirm the summary and open the new HTML. Do not import a backup as a review capture. Keep private backups and verify identity, counts and settings.

![Ranking JPG export](../images/ranking-export-jpg.webp)

![Full JSON backup restoration in the generator](../images/generator-restore.webp)

## 8. Troubleshooting and privacy

- No rows in the period: choose Entire imported range and check dates and coverage.
- Incompatible settings or rejected capture: check store, dates, format, IDs and limits. Do not force an import or remove exclusions to increase counts.
- Unidentified or misattributed reviews: check aliases/status and apply changes; do not treat possible surnames as established given-name compounds.
- API, permission, quota or CORS error: retain the local file, check your account and use manual import. Do not start paid runs only for testing.
- Lost changes: open the correct saved HTML or restore a full backup. Settings alone cannot recover reviews.
- Individual Google link: available only for compatible identifiers; the format is unofficial and may not resolve. Opening it is an explicit online action.
- When reporting a problem, record the version, revision and fingerprint from Information. Provide only counts and sanitized errors, never tokens, Run IDs, names, addresses, review data or production files.

Files stay local except for explicit online actions. Protect downloaded HTML, JSONL, JSON and JPG files; they may contain personal information. Never upload real data to GitHub or distribute store files without authorization. See the [license](../../LICENSE.md), [name data provenance](../NAME_CATALOG_SOURCES.md) and [Chrome acceptance checklist](../SMOKE_TEST.md). The software is source-available, not OSI open source; it does not imply permission for every business to use it.
