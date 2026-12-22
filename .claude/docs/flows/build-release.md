# Build and release notifications

> Maintainers build the package and notify affected portal agents after publishing a Git tag.

## Trigger
- Run `npm run build` or the npm version lifecycle.
- Run `npm run notifica -- --prova` for preview or `npm run notifica` for delivery.

## Flow
1. `build.mjs:common` — bundle five browser ES modules sequentially with esbuild targeting ES2020. Transform JSX automatically and inline PNGs as data URLs.
2. `build.mjs:common` — keep React, React DOM, JSX runtime and icons external. The main entry also externalizes the router, reports externalize rrweb and modern-screenshot, and charts externalize Chart.js. Copy the preset and theme CSS unchanged.
3. The version script in `package.json` rebuilds and stages dist. Publishing commits and tags is a separate maintainer action. The notifier reads existing tags.
4. `scripts/rilascia-e-notifica.mjs:main` — use automatic planning unless a target or base is specified. Require the target tag on origin before live delivery. Filter recipients with `--solo` when supplied.
5. `scripts/rilascia-e-notifica.mjs:automatica` — select the newest release and read each registered frontend lock with `scripts/lib/io.mjs:versioneInstallata`. Skip unknown, current or newer versions.
6. `scripts/lib/io.mjs:moduliTraTag` — compare installed and latest tags. If the installed tag is missing locally, consider all modules changed.
7. `scripts/lib/rilascio.mjs:pianoAggiornamenti` — intersect changes with consumer usage. Skip empty intersections and wait seven days after the previous order per agent unless forced.
8. For explicit ranges, `scripts/rilascia-e-notifica.mjs:main` compares the chosen tags directly. `scripts/lib/rilascio.mjs:buildDimenticata` rejects source changes without dist changes on this path. Select consumers by changed bundles and bin changes without the automatic cooldown.
9. `scripts/rilascia-e-notifica.mjs:emetti` — render the order with version range, affected modules and commit subjects. In preview print and continue. Otherwise open a conversation, persist its ID and launch a detached watcher per recipient.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Entry sources and theme | Read and write bundles and copies in dist | `build.mjs:common` |
| Consumer registry and locks | Read | `scripts/lib/io.mjs:caricaConsumatori` |
| Notification history | Read and write local state | `scripts/lib/io.mjs:registraNotifica` |
| Watcher logs | Append in temporary directory | `scripts/rilascia-e-notifica.mjs:seguiConversazione` |

## External calls
Git tag lookup on origin, local Git diff and log, then `scripts/rilascia-e-notifica.mjs:apriConversazione` invokes the bus CLI. The watcher runs separately. The notifier does not wait for portal deployment.

## Errors
| Condition | What the caller sees |
|---|---|
| Build or copy fails | Build stops, earlier outputs may already exist |
| Missing target, invalid registry or bus response without an integer ID | Notification command reports error and exits 1 |
| Consumer lock unreadable | Automatic plan classifies that consumer as aligned |
