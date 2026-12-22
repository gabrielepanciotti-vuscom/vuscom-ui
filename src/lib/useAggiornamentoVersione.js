import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const reloadPage = () => window.location.reload();

// An open form must survive polling. Reload only after navigation, or on
// a missing lazy chunk, once per build to avoid reload loops when offline.
export function useAggiornamentoVersione({
  id = typeof __VUSCOM_BUILD_ID__ === "undefined" ? null : __VUSCOM_BUILD_ID__,
  url = "/version.json",
  reload = reloadPage,
} = {}) {
  const { pathname } = useLocation();
  const stale = useRef(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function check() {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) return;
        const published = (await response.json()).id;
        if (active && typeof published === "string" && published && published !== id)
          stale.current = true;
      } catch {
        // Offline or a development server returning HTML.
      }
    }
    function onReturn() {
      if (document.visibilityState === "visible") check();
    }
    function missingChunk(event) {
      if (!navigator.onLine) return;
      try {
        if (sessionStorage.getItem("vuscom.chunkRetry") === id) return;
        sessionStorage.setItem("vuscom.chunkRetry", id);
      } catch {
        return;
      }
      event.preventDefault();
      reload();
    }
    const timer = setInterval(check, 300000);
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("vite:preloadError", missingChunk);
    check();
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("vite:preloadError", missingChunk);
    };
  }, [id, url, reload]);

  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current !== pathname && stale.current) {
      stale.current = false;
      reload();
    }
    previous.current = pathname;
  }, [pathname, reload]);
}
