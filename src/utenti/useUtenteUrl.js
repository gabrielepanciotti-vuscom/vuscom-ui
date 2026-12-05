import { useCallback, useEffect, useState } from "react";

const PARAM = "utente";

function leggi() {
  const v = new URLSearchParams(window.location.search).get(PARAM);
  return v && /^\d+$/.test(v) ? Number(v) : null;
}

/**
 * The person open in the roles panel, kept in the URL (`?utente=<id>`) so the view has its own
 * link. Plain History API: the utenti entry must not depend on react-router (OutBound has none).
 */
export function useUtenteUrl() {
  const [id, setId] = useState(leggi);
  useEffect(() => {
    const segui = () => setId(leggi());
    window.addEventListener("popstate", segui);
    return () => window.removeEventListener("popstate", segui);
  }, []);
  const imposta = useCallback((nuovo) => {
    const url = new URL(window.location.href);
    if (nuovo == null) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, String(nuovo));
    window.history.replaceState(window.history.state, "", url);
    setId(nuovo ?? null);
  }, []);
  return [id, imposta];
}
