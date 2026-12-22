# Campaign chart data export

> The campaign report lets a user download the snapshot history behind the charts as CSV.

## Trigger
- Click the CSV action in the campaign history.

## Flow
1. `src/grafici/PaginaReportCampagna.jsx:PaginaReportCampagna` — keep matching campaign rows and rows without a campaign. When no campaign is selected keep all.
2. `src/grafici/report/datiReport.js:unisciPerGiorno` — group by the first ten date characters. Fill missing metrics from later rows, preserve earlier indicator keys and combine monthly flags with OR. Sort by date ascending.
3. `src/grafici/report/datiReport.js:filtra` — apply inclusive date bounds. Default to monthly snapshots if present until the user sets the toggle. Chart period aggregation is separate.
4. `src/grafici/report/StoricoCampagna.jsx:colonneStorico` — build date, snapshot type and metric columns. CSV accessors return the reference date, Italian type label and text or numeric values.
5. `src/grafici/report/StoricoCampagna.jsx:StoricoCampagna` — pass the same rows to the table and export button. Table sorting and pagination leave export order and row count unchanged.
6. `src/molecules/PulsanteEsportaCsv.jsx:PulsanteEsportaCsv` — disable for an empty array. Resolve a function-valued row source at click time.
7. `src/lib/esportaCsv.js:toCsv` — skip columns with `csv: false`. Prefer CSV header, string header, then key. Prefer CSV function, sort accessor, then field value.
8. `src/lib/esportaCsv.js:cella` — format finite numbers with decimal comma, dates in UTC and booleans in Italian. Prefix formula-like strings with an apostrophe except numeric matches. Quote delimiters, line breaks and quotes, doubling embedded quotes.
9. `src/lib/esportaCsv.js:esportaCsv` — add the extension if missing, create a UTF-8 blob with BOM, semicolon separators and CRLF rows. Click a temporary anchor, remove it and schedule object URL revocation.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Snapshot props and filters | Read | `src/grafici/PaginaReportCampagna.jsx:PaginaReportCampagna` |
| Local download | Write `report_<campaign>.csv` with `campagna` fallback | `src/lib/esportaCsv.js:esportaCsv` |

## External calls
None.

## Errors
| Condition | What the caller sees |
|---|---|
| Null, invalid date or nonfinite numeric value | Empty cell |
| Accessor or download API throws | Exception propagates without retry |
