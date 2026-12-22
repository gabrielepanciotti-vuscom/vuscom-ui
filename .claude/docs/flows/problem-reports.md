# Problem reports

> The portal widget collects a report and optional evidence for a ticket.

## Trigger
- Mount the provider, open a report and select an element, or open a public report directly.
- Submit or retry from the modal.

## Flow
1. `src/segnalazioni/SegnalazioniProvider.jsx:SegnalazioniProvider` — GET configuration. Require `abilitato` and, in public mode, `pubblico`. Use the positive server recording duration or the provider setting (30 seconds by default).
2. `src/segnalazioni/SegnalazioniProvider.jsx:SegnalazioniProvider` — enable the action log and recording only for enabled private reports. Exclude report and configuration endpoints from the log.
3. `src/segnalazioni/SegnalazioniProvider.jsx:apri` — ignore disabled requests. Start element selection from idle, or skip selection for public reports.
4. `src/segnalazioni/SegnalazioniProvider.jsx:scegli` — freeze actions, events and page URL. Try `src/segnalazioni/cattura.js:catturaSchermata` for private-element and fully masked screenshots. Keep one new report ID for this draft. Open the modal even if capture failed.
5. `src/segnalazioni/ModaleSegnalazione.jsx:invia` — require ten trimmed characters and a valid email for public submissions. Block simultaneous submissions. Screenshot starts enabled and video starts off.
6. `src/segnalazioni/invio.js:componiInvio` — serialize ID, element, comment, category and URL in multipart report JSON. Masking strips query and fragment, masks element and actions and selects the masked screenshot. Public contact and honeypot fields travel separately.
7. `src/segnalazioni/invio.js:componiInvio` — attach actions and optional PNG. For selected video with at least two events, mask and trim to attachment and remaining total budgets. Omit video if trimming yields no result.
8. `src/segnalazioni/invio.js:inviaSegnalazione` — POST the form. On 2xx return ticket ID, optional URL and duplicate flag. The modal shows a success toast and clears the draft on close. Manual retries reuse its ID.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| In-memory draft | Freeze evidence and clear on close | `src/segnalazioni/SegnalazioniProvider.jsx:SegnalazioniProvider` |
| Ticket request | Write multipart fields | `src/segnalazioni/invio.js:componiInvio` |

## External calls
GET `/api/segnalazioni/config` and POST `/api/segnalazioni` by default.
Private requests include credentials and optional bearer token. Public requests omit credentials and POST to `/api/segnalazioni/pubblica`. No explicit fetch timeout or automatic retry.

## Errors
| Condition | What the caller sees |
|---|---|
| Configuration unavailable | Button hidden, console warning on private 401 or 403 |
| POST 404, 405 or 503 with `riprova: false` | Submission disabled |
| 401 or 403, 413, 429, 422 | Session, size, rate or validation feedback |
| Network or other status failure | Retry action |
