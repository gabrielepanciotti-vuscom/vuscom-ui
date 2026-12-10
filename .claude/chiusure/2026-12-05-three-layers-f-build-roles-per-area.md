# Roles per area in the Utenti page

## What was done

- Shared «Utenti» page (@vuscom/ui v1.37.0) shows where each role comes from (by hand, area, general role, by-hand no), the person's org chart and the effective role per portal; admin/superadmin edit the org chart with a preview of the portals that change.
- Live in prod: Campagne `b35c3ce` (page + backend), Offerte `fd136ee3` (backend only), vuscom-db `b66eacf` (`upr_denied_20261205`), vuscom-auth v2.4.0/v2.4.1.
- Open: Offerte frontend on branch `feat/vuscom-ui-1.37` (`c4655e71`, 26 cards made collapsible) to check visually before merge; integra Tailscale logged out (vuscom-db prova down, VM api at `ede32ed`).

## How it works

- vuscom-auth `bi/roles.effective_role`: by hand > by-hand no (`user_progetto_ruolo.denied`) > best area mapping (`portal_role_mapping`) > none. The users API returns `ruolo` (effective), `origine`, `organigramma`, `altri_portali`; new `GET /aree`, `PUT /{id}/organigramma` (with `anteprima`), `DELETE /{id}/a-mano`; `DELETE /{id}/accesso` writes a by-hand no.
- @vuscom/ui: `TabellaUtenti` shows the source under the role and an Aree column; `PannelloRuoli` (kit `SidePanel`, `?utente=<id>` in the URL) holds `CardOrganigramma` and `CardPortali`.
- vuscom-auth 2.4.1: `ruolo_minimo` accepts a callable, so Campagne admits the lateral role `billing` by name.

## Structure

- vuscom-ui: `src/utenti/{ruoli.js,BadgePortale.jsx,origine.js,useUtenteUrl.js,useAree.js,CardOrganigramma.jsx,CardPortali.jsx,PannelloRuoli.jsx,GestioneUtenti.jsx,TabellaUtenti.jsx}`, `test/utenti/RuoliPerArea.test.jsx`, README, `.claude/docs/api.md`.
- vuscom-db: `alembic/versions/upr_denied_20261205.py`.
- vuscom-auth: `bi/roles.py`, `accessi.py`, `utenti/{modelli,sql,archivio_sql,archivio,regole,servizio,router}.py`, `sso.py`, `invito.py`, `entra/router.py`, tests, docs.
- OutBound: `src/api/{deps,routes_auth,routes_auth_microsoft,routes_utenti,sso}.py`, 3 frontend files, vendor submodule.
- Offerte: vendor submodule (main); 26 frontend files on the branch.

## How to verify it

- `npm test` here (505 green); vuscom-auth `pytest`; OutBound `pytest` 1428 + `npx vitest run` 237.
- `curl -s -o /dev/null -w "%{http_code}" https://campagne.vuscom.dev/admin/utenti/aree` → 401 (route exists); same on `https://offerte.vuscom.dev/api/utenti/aree`.
- Full report: `~/condivisi/ristrutturazione/three-layers-f-build-resoconto.md`.

## Decisions

- By-hand no in its own column, not `abilitato=false`: the legacy trigger `users_sincronizza_upr` writes disabled rows for everyone, which would have cut areas off for most people.
- Org chart editable only by admin/superadmin (owner decision); admin/superadmin roles in it only from a superadmin.
- Offerte page kept on a branch: no DEV Offerte backend is safe to start (its workers send emails), so the 26 layout changes were not seen in a browser.
- `npm run notifica` skipped: Network suspended.
