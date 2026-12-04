# Three layers step F: mockup roles per area

## What was done

Mockup of the «roles per area» section of the shared «Utenti» page, published as an Artifact and republished by the
mother of `life-ristrutturazione` from the owner's account. 3 open questions for the owner, answers saved with the page.
The component is NOT built: it waits for the owner's answers.

## How it works

The page draws the real AppShell (Cruscotto tile) with the `@vuscom/ui` theme. The edit panel holds the org chart
(general role + one role per area) and, per portal, the effective role with its source: by hand, translated (with the
rule that produced it) or no access. The page recomputes it like `vuscom_auth.bi.roles.effective_role` (vuscom-auth
v2.3.0): by hand wins, then the most specific translation rule (exact area > any area), highest role among grants,
else none. A «Variante» switch shows the open point from step E: explicit «no access here» by hand vs today's
behaviour (disabled portal row is not a no). Questions use the ui-mockup-review `.dq` block; with the db capability
`{"db":{"rules":[{"path":"scelte","read":"view","write":"admin"}]}}` answers land in `scelte/<question>`.

## Structure

- `docs/mockup/ruoli-per-area.html` (new): the mockup source.
- Copy for the owner's republish: `~/condivisi/ristrutturazione/mockup-roles-per-area.html` + `.capabilities.txt`.

## How to verify it

- `bash <ui-mockup-review>/scripts/render.sh docs/mockup/ruoli-per-area.html` → desktop and phone screenshots.
- Open the owner's Artifact (link held by the mother), change an area role: effective roles update.
- Answers: `scelte/no-esplicito`, `scelte/chi-modifica`, `scelte/fonte-in-tabella` in the Artifact db.

## Decisions

- Questions: (1) explicit «no» by hand (proposed) vs today; (2) who edits the org chart from a portal: admin +
  superadmin with confirmation (proposed) vs superadmin only; (3) source of the role in the list (proposed) vs panel only.
- Translation rules are read-only here: they stay portal data (step G).
- External scale (client/agent/superagent) left out of this mockup.
- Not verified: key interactions not clicked in Playwright (screenshots only).
