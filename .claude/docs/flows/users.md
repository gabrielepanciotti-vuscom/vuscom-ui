# Portal users

> The portal supplies the authenticated client and actor for account and access management.

## Trigger
- Mount the users page, toggle inactive accounts or filter the list.
- Open a person, handle an access request or submit a dialog.

## Flow
1. `src/utenti/useUtenti.js:useUtenti` — GET the base path with `includi_disattivati` initially false. Repeat on toggle or reload. Only the latest request can update state. Treat a non-array response as empty.
2. `src/utenti/GestioneUtenti.jsx:caricaGestore` — GET `/gestore` independently. `src/utenti/RichiesteAccesso.jsx:RichiesteAccesso` loads `/richieste` and refreshes when its version changes. Rejection POSTs to `/richieste/{id}/rifiuta` and reloads requests. Creation opens a prefilled dialog.
3. `src/utenti/GestioneUtenti.jsx:corrisponde` — filter locally by case-insensitive substring across name, surname, username and email.
4. `src/utenti/useUtenteUrl.js:useUtenteUrl` — read numeric `utente` from the query and follow popstate. Replace history on open or close. Resolve the person from the loaded list.
5. `src/utenti/useAree.js:useAree` — fetch areas and edit permission from `/aree`. `src/utenti/CardOrganigramma.jsx:CardOrganigramma` sends PUT to `/{id}/organigramma` for preview and again for save.
6. `src/utenti/CardPortali.jsx:CardPortali` — PUT the role to `/{id}` or DELETE `/{id}/a-mano` to restore calculation.
7. `src/utenti/useRicerca.js:useRicerca` — for existing users wait 300 ms after at least two trimmed characters, then GET `/cerca?q=…`. Ignore obsolete responses. `src/utenti/FinestraAggiungiEsistente.jsx:FinestraAggiungiEsistente` POSTs to `/{id}/accesso`.
8. `src/utenti/FinestraNuovoUtente.jsx:FinestraNuovoUtente` — POST a new account to the base path. For a recognized existing person offer access if active and without a role.
9. `src/utenti/FinestraModifica.jsx:FinestraModifica` — PUT changed fields to `/{id}`. `src/utenti/FinestraElimina.jsx:FinestraElimina` uses DELETE on that path.
10. `src/utenti/GestioneUtenti.jsx:conferme` — after confirmation DELETE access, POST deactivation, reactivation or invitation resend, or PUT password reset under the person ID.
11. `src/utenti/GestioneUtenti.jsx:GestioneUtenti` — supply list reload as the completion callback. Manager changes PUT `user_id` to `/gestore` and refresh the manager separately.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Users, requests, manager and role panel | Read and update through client | `src/utenti/GestioneUtenti.jsx:GestioneUtenti` |
| Browser query | Read and replace selected ID | `src/utenti/useUtenteUrl.js:useUtenteUrl` |

## External calls
All paths above are relative to `/api/utenti` by default. The supplied client controls transport and authentication. No kit-level timeout or automatic retry.

## Errors
| Condition | What the caller sees |
|---|---|
| List retrieval fails | Error with reload action |
| Manager or requests unavailable | Corresponding section hidden |
| Area lookup fails | Editing disabled |
| Dialog operation rejects | `src/utenti/useAzione.js:useAzione` returns failure and shows a formatted error unless the dialog handles it |
