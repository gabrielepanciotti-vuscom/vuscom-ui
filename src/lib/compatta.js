import { useCallback, useEffect, useState } from "react";

const PREFISSO = "vuscom.compatta:";

/**
 * Where a Card or Section remembers whether it is open, per person (browser)
 * and page. Contract: `get(key)` → true (open) | false | undefined,
 * `set(key, open)`. Blocked storage (private mode) = just not remembered.
 */
export const localCollapseStore = {
  get(key) {
    try {
      const v = localStorage.getItem(PREFISSO + key);
      return v === null ? undefined : v === "1";
    } catch {
      return undefined;
    }
  },
  set(key, open) {
    try {
      localStorage.setItem(PREFISSO + key, open ? "1" : "0");
    } catch {
      /* storage unavailable: the state just won't persist */
    }
  },
};

/** Labels a portal may translate (mutate once at startup). */
export const CARD_COLLAPSE_LABELS = { collapse: "Comprimi", expand: "Espandi" };

const STRETTO = "(max-width: 1023px)"; // below Tailwind lg

/** True below lg; follows resizes. */
export function useStretto() {
  const mq = () =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(STRETTO)
      : null;
  const [stretto, setStretto] = useState(() => mq()?.matches ?? false);
  useEffect(() => {
    const m = mq();
    if (!m) return undefined;
    const on = () => setStretto(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return stretto;
}

const percorso = () =>
  typeof window === "undefined" ? "" : window.location.pathname;

/**
 * Collapsed state shared by Card and Section: remembered under
 * `<tipo>:<page path>#<id>` when there is an id, controlled when `collapsed`
 * is passed, forced folded when `forzaChiusa` (a side panel below lg).
 */
export function useCompatta({
  tipo,
  id,
  attiva,
  defaultCollapsed = false,
  collapsed: controllato,
  onCollapsedChange,
  store = localCollapseStore,
  forzaChiusa = false,
}) {
  const chiave = id ? `${tipo}:${percorso()}#${id}` : null;
  const [interno, setInterno] = useState(defaultCollapsed || forzaChiusa);
  useEffect(() => {
    if (forzaChiusa) {
      setInterno(true);
      return;
    }
    if (controllato !== undefined || !store || !chiave) return;
    const salvato = store.get(chiave);
    if (salvato !== undefined) setInterno(!salvato); // the store keeps "open"
  }, [chiave, store, controllato, forzaChiusa]);
  const compatta = attiva && (controllato ?? interno);
  const toggle = useCallback(() => {
    const next = !compatta;
    if (controllato === undefined) setInterno(next);
    if (store && chiave) store.set(chiave, !next);
    onCollapsedChange?.(next);
  }, [compatta, controllato, store, chiave, onCollapsedChange]);
  return { compatta, toggle };
}
