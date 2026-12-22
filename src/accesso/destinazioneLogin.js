import { PARAMETRO_ACCEDI } from "./portali.js";

// The Microsoft login leaves the page: the link the person started from waits here, in this tab only.
const CHIAVE = "vuscomLoginDestinazione";

/** The path to go back to, or null: only this portal, never the login, the bare home or a link with a token. */
function interna(valore) {
  if (typeof valore !== "string") return null;
  let url;
  try {
    url = new URL(valore, window.location.origin);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  // "/.//evil.example" normalises to "//evil.example", another site for a router or a link.
  if (url.pathname.startsWith("//")) return null;
  if (/\/login\/?$/.test(url.pathname) || url.searchParams.has("token")) return null;
  url.searchParams.delete(PARAMETRO_ACCEDI);
  if (/^#microsoft(_errore)?=/.test(url.hash)) url.hash = "";
  const percorso = url.pathname + url.search + url.hash;
  return percorso === "/" ? null : percorso;
}

/**
 * Where the person wanted to go: the address in the bar if the login is drawn over it, else the
 * `state.from` of a react-router redirect, else the address the document was opened with
 * (a plain `<Navigate to="/login" replace />` has already erased it from the bar).
 */
function partenza() {
  const da = window.history.state?.usr?.from;
  return (
    interna(window.location.href) ??
    interna(da?.pathname ? `${da.pathname}${da.search ?? ""}${da.hash ?? ""}` : da) ??
    interna(globalThis.performance?.getEntriesByType?.("navigation")?.[0]?.name)
  );
}

/** Before leaving for Microsoft. Without a starting link a previous one stays (a retry after an error). */
export function salvaDestinazioneLogin() {
  const percorso = partenza();
  if (!percorso) return;
  try {
    sessionStorage.setItem(CHIAVE, percorso);
  } catch {
    /* storage blocked: the login works, only without the way back */
  }
}

/**
 * After any login (password, Microsoft, VUS COM session): the internal path the person had opened,
 * or null for the portal's own home. Read once: call it in the login callback, not while rendering.
 */
export function destinazioneLogin() {
  let salvata = null;
  try {
    salvata = sessionStorage.getItem(CHIAVE);
    sessionStorage.removeItem(CHIAVE);
  } catch {
    /* storage blocked */
  }
  return interna(salvata) ?? partenza();
}
