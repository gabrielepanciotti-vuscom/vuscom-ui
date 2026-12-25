# @vuscom/ui 1.50.0

## New
- `SplitBar`: one total split into its parts, a bar and the legend with numbers and shares (#26).
- `BandeAndamento`: a `null` value breaks the line, `vuoti` shades and names the periods without data; as many period labels as fit (#25).
- `CampoData` `onValidita`: the form knows when the typed date was refused (#27).
- `SidePanel` `side="right"`: the fold arrow points to the right (#28).

## Changed
- `CampoData`: `""` counts as empty; the calendar is no longer cut by a scrolling dialog or table.
- `SidePanel`: the folded title stays on one line.
- `Toggle` off: a darker track, 3:1 against the page in both themes. Portal screenshot tests with a switch off will differ.
- `TagCombinazione`: the electricity tag reads «EE», with «Energia elettrica» on hover; the value stays `luce`. Portal tests that look for «Luce» change.

## Way back
Reinstall the tag the portal had.
