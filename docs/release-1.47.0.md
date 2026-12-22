# @vuscom/ui 1.47.0: prepared on main, not tagged

Changes since 1.46.0. The portals do not receive it until the tag exists.

## New
- `destinazioneLogin()`: the internal path the person had opened before the login, or null (#20). **Each portal must adopt it**
  in its login callback: `navigate(destinazioneLogin() ?? "/")`. Without that line nothing changes.
- `azioniSidebar({ compressa, chiudiMenu })`: `chiudiMenu()` closes the mobile menu.

## Fixed
- On a phone «Segnala un problema» closes the menu, which used to cover the page to pick from.
- `GraficoBarre`: the hidden table no longer widens the page at 390 px.
- `MatriceCalore`: numbers readable at every intensity in both themes; a wide matrix scrolls from the keyboard, with the bar on top.
- Contrast: portal links on the login, filter chips, primary badge in the dark theme, small sidebar headings, deactivated users
  (light background instead of a faded row).
- `vuscom-ui-conformita`: `card-compattabili` skips `role="tooltip|listbox|menu"` (#19); `pagina-centrata` skips pixel widths under 768 (#18).

## Removed
- `coloreTesto` and `SOGLIA_TESTO_CHIARO`, exported by `MatriceCalore`: no longer needed. No use found in the portal frontends on dev-linux.

## After the tag
- Configuratore removes its exception in `frontend/tests/conformita.test.mjs` (#18); Cruscotto can go back to `border` on tooltips (#19).
