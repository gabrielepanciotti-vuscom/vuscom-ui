import { useCallback, useLayoutEffect, useState } from "react";

const GAP = 4;
const MAX_HEIGHT = 256; // matches max-h-64
const MARGIN = 8;

/**
 * Fixed-position style for a dropdown rendered in a portal, anchored to
 * `triggerRef`. Opens downward, flips upward when there is not enough room
 * below and more room above, and follows scroll (any ancestor) and resize.
 * With `panelRef` the panel keeps its own size (a calendar) and stays in the window.
 */
export default function useFloatingList(triggerRef, open, panelRef) {
  const [style, setStyle] = useState(null);

  const misura = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const sotto = vh - r.bottom - GAP - MARGIN;
    const sopra = r.top - GAP - MARGIN;
    const panel = panelRef?.current;
    if (panel) {
      const { offsetWidth: w, offsetHeight: h } = panel;
      const top = sotto < h && sopra > sotto ? r.top - GAP - h : r.bottom + GAP;
      setStyle({
        position: "fixed",
        left: Math.max(MARGIN, Math.min(r.left, window.innerWidth - w - MARGIN)),
        top: Math.max(MARGIN, Math.min(top, vh - h - MARGIN)),
        // Its field scrolled out of the window: nothing to be anchored to.
        visibility: r.bottom < 0 || r.top > vh ? "hidden" : "visible",
      });
      return;
    }
    const suSu = sotto < MAX_HEIGHT && sopra > sotto;
    const spazio = Math.max(suSu ? sopra : sotto, 0);
    setStyle({
      position: "fixed",
      left: r.left,
      width: r.width,
      maxHeight: Math.min(MAX_HEIGHT, spazio) || MAX_HEIGHT,
      ...(suSu ? { bottom: vh - r.top + GAP } : { top: r.bottom + GAP }),
    });
  }, [triggerRef, panelRef]);

  useLayoutEffect(() => {
    if (!open) return undefined;
    misura();
    // Capture: a scroll inside any ancestor (table, dialog body) moves the
    // trigger. Scrolling the list itself does not, so it is ignored.
    const suScroll = (e) => {
      const t = e.target;
      if (!(t instanceof Element) || t.contains(triggerRef.current))
        misura();
    };
    window.addEventListener("scroll", suScroll, true);
    window.addEventListener("resize", misura);
    return () => {
      setStyle(null); // the next opening starts visible
      window.removeEventListener("scroll", suScroll, true);
      window.removeEventListener("resize", misura);
    };
  }, [open, misura, triggerRef]);

  return style;
}
