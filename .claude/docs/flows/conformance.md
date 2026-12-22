# Portal conformance

> Portal maintainers run a static scan to identify blocking findings and warnings.

## Trigger
- Run `npx vuscom-ui-conformita` from the portal frontend, optionally with `--offline` or `--json`.

## Flow
1. `bin/conformita.mjs:REGOLE` — parse the adjacent rules and kit manifest. Read the working directory manifest. Use AppShell checks unless `vuscomUi.struttura` is `propria`.
2. `bin/conformita.mjs:fileSorgente` — recurse under src for JS, JSX, TS, TSX and CSS. Skip hidden entries, dependencies, test directories and test or spec files.
3. `bin/conformita.mjs:confronta` — extract the declared dependency version and compare numeric components to the minimum. Report missing or unparseable versions.
4. `bin/conformita.mjs:ultimaVersione` — if a version exists and online, sort matching remote release tags and compare to the latest. Record unavailable sources separately.
5. `bin/conformita.mjs:tailwind` — check the first nonempty supported Tailwind config for the preset and scan source for theme import, token overrides and forbidden colors.
6. `bin/conformita.mjs:struttura` — in AppShell mode require shell, guide and portal identity. Check literal colors against registered colors with `bin/conformita.mjs:colorePiuVicino`.
7. `bin/conformita.mjs:segnala` — collect findings for duplicate portal lists or impersonation UI, hand-written tables with seven or more headers lacking TopScrollX in the file, centered page caps and noncollapsible panels. Card heuristics exempt positioned overlays and recognized overlay roles.
8. `bin/conformita.mjs:loghiLogin` — check custom branding alongside sidebar icon and HTML favicon checks.
9. `bin/conformita.mjs:difformita` — attach configured severity and evidence. Split blockers and warnings. Print JSON or human-readable results. Exit 1 for blockers, otherwise 0.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Rules, manifests and portal files | Read only | `bin/conformita.mjs:leggi` |
| Report | Write to stdout | `bin/conformita.mjs:risposta` |

## External calls
Git remote tag listing with a ten-second timeout. No retry. Offline mode skips this call.

## Errors
| Condition | What the caller sees |
|---|---|
| Offline, failed lookup or no matching tags with declared version | Missing source entry, no latest-version finding |
| Missing source directory | Empty scan input, required patterns may fail |
| Invalid manifest JSON | Parsing exception before report generation |
