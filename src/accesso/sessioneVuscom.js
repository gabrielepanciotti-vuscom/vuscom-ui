import { useEffect, useState } from "react";

import { clearLogoutNotice, showLogoutNotice } from "./logoutNotice.jsx";

export const BASE_SSO = "/api/auth/sso";

// Concurrent 401s (several requests failing together) share one exchange.
let inCorso = null;
// Grows at every logout: an exchange started before it answers `null`, whatever arrives.
let uscite = 0;

let logout = null;
const retryKey = "vuscom.sso.logoutUnconfirmed";
let unconfirmed = false;

function needsRetry() {
  try {
    return unconfirmed || sessionStorage.getItem(retryKey) === "1";
  } catch {
    return unconfirmed;
  }
}

function rememberLogout(value) {
  unconfirmed = value;
  try {
    if (value) sessionStorage.setItem(retryKey, "1");
    else sessionStorage.removeItem(retryKey);
  } catch {
    // Storage disabled: the in-memory guard still protects this document.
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
  if (needsRetry()) {
    showLogoutNotice(() => esciSessioneVuscom({ base }));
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

/** Resolves to true only when the server confirms global logout. */
export function esciSessioneVuscom({ base = BASE_SSO } = {}) {
  if (logout) return logout;
  annullaScambio();
  const retry = () => esciSessioneVuscom({ base });
  if (needsRetry()) showLogoutNotice(retry, true);
  rememberLogout(true);
  logout = (async () => {
    try {
      const response = await fetch(`${base}/esci`, { method: "POST", credentials: "same-origin" });
      return response.status === 204;
    } catch {
      return false;
    }
  })().then((confirmed) => {
    logout = null;
    if (confirmed) {
      rememberLogout(false);
      clearLogoutNotice();
    } else {
      showLogoutNotice(retry);
    }
    return confirmed;
  });
  return logout;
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
      if (dati && attivo && epoch === uscite && !logout && !needsRetry()) await onAccesso?.(dati);
      if (attivo) setVerificando(false);
    });
    return () => {
      attivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autenticato, base]);

  return { verificando };
}
