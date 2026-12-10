import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn.js";

/**
 * The one tooltip of the dashboard kit (life-private#522, owner 08/12/2026):
 * every mark (bar, point, slice) shows its data on hover, keyboard focus and
 * tap. `righe`: the first string is the title, a later string a sub-heading
 * («Per processo»), a [label, valore] pair a row.
 */
export function SuggerimentoDato({ righe, x, y }) {
  const box = useRef(null);
  const [pos, setPos] = useState({ left: x, top: y, visibile: false });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const larga = typeof window !== "undefined" ? window.innerWidth : 1024;
    setPos({
      left: Math.min(larga - w - 8, Math.max(8, x - w / 2)),
      top: y - h - 12 < 8 ? y + 16 : y - h - 12,
      visibile: true,
    });
  }, [righe, x, y]);
  if (!righe?.length || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={box}
      role="tooltip"
      data-suggerimento=""
      style={{ left: pos.left, top: pos.top, visibility: pos.visibile ? "visible" : "hidden" }}
      className="pointer-events-none fixed z-50 max-w-[min(280px,calc(100vw-16px))] rounded-lg border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg"
    >
      {righe.map((r, i) =>
        Array.isArray(r) ? (
          <div key={i} className="flex justify-between gap-4">
            <span className="min-w-0 text-muted-foreground">{r[0]}</span>
            <span className="shrink-0 whitespace-nowrap font-medium tabular-nums">{r[1]}</span>
          </div>
        ) : (
          <div key={i} className={cn(i ? "mt-1.5 font-medium" : "mb-1 font-semibold")}>
            {r}
          </div>
        ),
      )}
    </div>,
    document.body,
  );
}

/** Text of a tooltip for screen readers and aria-label. */
export const testoRighe = (righe = []) =>
  righe.map((r) => (Array.isArray(r) ? `${r[0]} ${r[1]}` : r)).join(", ");

/**
 * `const { segna, suggerimento, mostra, nascondi } = useSuggerimentoDato()`:
 * spread `segna(righe)` on a mark (it becomes a tab stop named by its data),
 * render `suggerimento` once. `mostra(righe, x, y)` for marks drawn elsewhere
 * (chart.js). Esc and a tap outside close it.
 */
// One tooltip open on the page: opening one closes the chart that had it.
let chiudiAperto = null;

export function useSuggerimentoDato() {
  const [stato, setStato] = useState(null);
  const nascondi = useCallback(() => setStato(null), []);
  const mostra = useCallback(
    (righe, x, y) => {
      if (chiudiAperto && chiudiAperto !== nascondi) chiudiAperto();
      chiudiAperto = nascondi;
      setStato({ righe, x, y });
    },
    [nascondi],
  );
  const aperto = stato !== null;
  useEffect(() => {
    if (!aperto) return undefined;
    const fuori = (e) => {
      if (!e.target?.closest?.("[data-segno]")) nascondi();
    };
    const esc = (e) => e.key === "Escape" && nascondi();
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto, nascondi]);
  const segna = (righe) => ({
    "data-segno": "",
    role: "img",
    tabIndex: 0,
    "aria-label": testoRighe(righe),
    onPointerMove: (e) => mostra(righe, e.clientX, e.clientY),
    onPointerDown: (e) => mostra(righe, e.clientX, e.clientY),
    onPointerLeave: (e) => e.pointerType === "mouse" && nascondi(),
    onFocus: (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      mostra(righe, r.left + r.width / 2, r.top);
    },
    onBlur: nascondi,
  });
  const suggerimento = stato ? <SuggerimentoDato {...stato} /> : null;
  return { segna, suggerimento, mostra, nascondi };
}
