import { createElement, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import AvvisoVersione from "../molecules/AvvisoVersione.jsx";

const reloadPage = () => window.location.reload();

function nothingToLose(hasUnsavedChanges) {
  try {
    return hasUnsavedChanges?.() === false;
  } catch {
    return false;
  }
}

/**
 * Opens a newly published version after a navigation or on a missing lazy chunk, never while
 * polling. The page reloads by itself only when `hasUnsavedChanges()` answers exactly `false`;
 * any other answer, or no function, counts as unsaved work and the person decides.
 * Returns the notice (or `null`): render it, once, in the root component.
 */
export function useAggiornamentoVersione({
  id = typeof __VUSCOM_BUILD_ID__ === "undefined" ? null : __VUSCOM_BUILD_ID__,
  url = "/version.json",
  reload = reloadPage,
  hasUnsavedChanges,
} = {}) {
  const { pathname } = useLocation();
  const stale = useRef(false);
  const [notice, setNotice] = useState(false);
  const unsavedCheck = useRef(hasUnsavedChanges);
  useEffect(() => {
    unsavedCheck.current = hasUnsavedChanges;
  });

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
      if (!nothingToLose(unsavedCheck.current)) {
        // Not prevented: the failed import reaches the portal's error boundary.
        stale.current = true;
        setNotice(true);
        return;
      }
      try {
        // Once per build, to avoid reload loops.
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
      if (nothingToLose(unsavedCheck.current)) {
        stale.current = false;
        reload();
      } else setNotice(true);
    }
    previous.current = pathname;
  }, [pathname, reload]);

  return notice
    ? createElement(AvvisoVersione, { onReload: () => reload(), onLater: () => setNotice(false) })
    : null;
}
