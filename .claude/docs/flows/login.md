# Login and Microsoft return

> A portal can accept credentials, reuse a browser session or exchange a Microsoft ticket and recover the original link.

## Trigger
- The portal mounts the optional shared session hook or the login page.
- A user submits credentials, chooses Microsoft or follows a link with `?accedi=microsoft`.
- The browser returns with a Microsoft result in the fragment.

## Flow
1. `src/accesso/sessioneVuscom.js:useSessioneVuscom` — IF unauthenticated, expose verification state and try the same-origin cookie. Concurrent exchanges share one promise. Forward a successful response to `onAccesso` while mounted.
2. `src/templates/LoginPage.jsx:LoginPage` — IF registration is enabled, consume the invitation handoff once and prefill the email. Show the registration hint for an expired invitation with an email.
3. `src/templates/LoginPage.jsx:handleSubmit` — clear errors, mark busy and await the portal's `onSubmit` with username and password. Add the remember flag only when enabled. Clear busy in finally.
4. `src/accesso/useAccessoMicrosoft.js:chiestoDaAltroPortale` — on Microsoft block mount, consume the automatic login parameter with history replacement.
5. `src/accesso/useAccessoMicrosoft.js:leggiFrammento` — read the ticket or error and clear the result fragment before exchange. Display the mapped error if present.
6. `src/accesso/useAccessoMicrosoft.js:useAccessoMicrosoft` — IF a ticket exists, POST it as `biglietto` and await `onAccesso` on success. Independently check availability. Start automatically only when requested, available and returning neither ticket nor error.
7. `src/accesso/destinazioneLogin.js:salvaDestinazioneLogin` — before automatic or manual departure, save a valid starting path and navigate to the login endpoint. Keep a previous value if no path qualifies.
8. `src/accesso/destinazioneLogin.js:partenza` — try the current address, router history's `usr.from`, then the initial navigation entry.
9. `src/accesso/destinazioneLogin.js:interna` — reject malformed or foreign URLs, normalized double-slash paths, login suffixes and token query parameters. Remove the login parameter and Microsoft result fragment. Discard bare root.
10. `src/accesso/destinazioneLogin.js:destinazioneLogin` — the portal can call this after any successful login. Read and remove the saved path, validate again, then fall back to step 8. Return null if none qualifies. The portal stores the session and chooses the route.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Session storage | Read and clear invitation state, save and consume destination | `src/accesso/statoLogin.js:leggiStatoLogin`, `src/accesso/destinazioneLogin.js:destinazioneLogin` |
| Local storage | Read and write `rememberMe` | `src/templates/LoginPage.jsx:cambiaRicorda` |
| History | Read and replace query or fragment | `src/accesso/useAccessoMicrosoft.js:leggiFrammento` |

## External calls
Default Microsoft base `/api/auth/microsoft` supports GET `/disponibile`, navigation to `/login` and POST `/scambia`.
Shared session uses POST `/api/auth/sso/scambia`. No explicit fetch timeout or automatic retry, except logout below.

Logout (`esciSessioneVuscom`) POSTs `/api/auth/sso/esci` with a 5 s hard limit; only 204 confirms. The ticket in cookie `vuscom_sso_logout` is saved first in `vuscom.sso.logoutUnconfirmed` and sent as `X-SSO-Logout` (comma-joined when several are pending). The notice retry sends only the saved value (`1` if no ticket was readable), so a newer session is never closed. Exchanges stay blocked while pending.
Password transport belongs to the portal.

## Errors
| Condition | What the caller sees |
|---|---|
| Shared exchange fails or returns invalid JSON | Null session |
| Password error | Registration prompt for `non_registrato` when enabled, otherwise error text |
| Availability request fails | Microsoft button hidden when idle |
| Ticket exchange fails | Detail or fallback alert |
| Storage blocked | Login remains usable, saved choices or destination may be lost |
