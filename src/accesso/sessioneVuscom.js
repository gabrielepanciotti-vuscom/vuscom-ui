import { useEffect, useState } from "react";

import { clearLogoutNotice, showLogoutNotice } from "./logoutNotice.jsx";

export const BASE_SSO = "/api/auth/sso";

// Concurrent 401s (several requests failing together) share one exchange.
let inCorso = null;
// Grows at every logout: an exchange started before it answers `null`, whatever arrives.
let uscite = 0;

let logout = null;
// Pending logout tickets, comma-joined ("1" when none was readable).
const retryKey = "vuscom.sso.logoutUnconfirmed";
let unconfirmed = "";
const LOGOUT_TIMEOUT_MS = 5000;

function pendingLogout() {
  try {
    return unconfirmed || sessionStorage.getItem(retryKey) || "";
  } catch {
    return unconfirmed;
  }
}

function rememberLogout(value) {
  unconfirmed = value;
  try {
    if (value) sessionStorage.setItem(retryKey, value);
    else sessionStorage.removeItem(retryKey);
  } catch {
    // Storage disabled: the in-memory guard still protects this document.
  }
}

// Set by the server next to the session cookie; it can only end that session.
function ticketCorrente() {
  if (typeof document === "undefined") return "";
  return document.cookie.match(/(?:^|; )vuscom_sso_logout=([\w.-]+)/)?.[1] ?? "";
}

// The race, not only the abort, guarantees an answer within the limit.
async function inviaUscita(base, tickets) {
  const controller = new AbortController();
  let timer;
  const scaduto = new Promise((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, LOGOUT_TIMEOUT_MS);
  });
  try {
    const response = await Promise.race([
      fetch(`${base}/esci`, {
        method: "POST",
        credentials: "same-origin",
        signal: controller.signal,
        ...(tickets && { headers: { "X-SSO-Logout": tickets } }),
      }),
      scaduto,
    ]);
    return response?.status === 204;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function annullaScambio() {
  uscite += 1;
  inCorso = null;
}

/**
 * Trades the VUS COM session cookie (`vuscom_auth.sso`) for this portal's login
 * answer. Resolves to that answer, or `null` when there is no valid session
 * (401) or no access to this portal (403): then show the login form.
 */
export function scambiaSessioneVuscom({ base = BASE_SSO } = {}) {
  if (logout) return Promise.resolve(null);
  if (pendingLogout()) {
    showLogoutNotice(() => uscita(base, false));
    return Promise.resolve(null);
  }
  if (!inCorso) {
    const allInizio = uscite;
    const scambio = (async () => {
      try {
        const res = await fetch(`${base}/scambia`, { method: "POST", credentials: "same-origin" });
        const dati = res.ok ? await res.json() : null;
        return uscite === allInizio ? dati : null;
      } catch {
        return null;
      }
    })();
    inCorso = scambio;
    scambio.then(() => {
      if (inCorso === scambio) inCorso = null;
    });
  }
  return inCorso;
}

// `daApp`: the portal asked to log out, so the current session is included.
// A retry from the notice sends only what is already pending: the current
// session may be a newer one, which must survive.
function uscita(base, daApp) {
  const prima = pendingLogout();
  const tickets = [...new Set([...prima.split(","), daApp ? ticketCorrente() : ""])]
    .filter((t) => t && t !== "1");
  const valore = tickets.join(",") || "1";
  // A newer session logged out while a request is in flight needs its own request.
  if (logout && valore === prima) return logout;
  annullaScambio();
  const retry = () => uscita(base, false);
  if (prima) showLogoutNotice(retry, true);
  rememberLogout(valore);
  // Only a first attempt without any ticket lets the server follow the cookie.
  const richiesta = inviaUscita(base, daApp && !tickets.length ? null : valore).then((confirmed) => {
    // Superseded: the latest request carries every pending ticket and decides.
    if (logout !== richiesta) return confirmed;
    logout = null;
    if (confirmed) {
      rememberLogout("");
      clearLogoutNotice();
    } else {
      showLogoutNotice(retry);
    }
    return confirmed;
  });
  logout = richiesta;
  return richiesta;
}

/** Resolves to true only when the server confirms global logout, within 5 s. */
export function esciSessioneVuscom({ base = BASE_SSO } = {}) {
  return uscita(base, true);
}

/**
 * On mount, when the portal has no session of its own (`autenticato` false),
 * tries the VUS COM session before the login form is shown.
 * `onAccesso(risposta)` receives exactly what the password login returns.
 * Returns `{ verificando }`: render a loader, not the form, while true.
 */
export function useSessioneVuscom({ autenticato, onAccesso, base = BASE_SSO } = {}) {
  const [verificando, setVerificando] = useState(!autenticato);

  useEffect(() => {
    if (autenticato) {
      setVerificando(false);
      return undefined;
    }
    let attivo = true;
    setVerificando(true);
    const epoch = uscite;
    scambiaSessioneVuscom({ base }).then(async (dati) => {
      if (dati && attivo && epoch === uscite && !logout && !pendingLogout()) await onAccesso?.(dati);
      if (attivo) setVerificando(false);
    });
    return () => {
      attivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autenticato, base]);

  return { verificando };
}
