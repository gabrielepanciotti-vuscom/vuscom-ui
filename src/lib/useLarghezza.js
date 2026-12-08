import { useEffect, useState } from "react";

/** Width in px of the element in `ref`, kept current (ResizeObserver); `riserva` until measured. */
export function useLarghezza(ref, riserva = 300) {
  const [w, setW] = useState(riserva);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const misura = () => {
      const v = el.getBoundingClientRect().width;
      if (v > 0) setW(v);
    };
    misura();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}
