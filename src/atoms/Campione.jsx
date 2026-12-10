import { cn } from "../lib/cn.js";

/**
 * Commodity colours (owner 08/12/2026): gas always orange, luce always
 * yellow, in every chart, bar, dot and label; red stays for anomalies only.
 * `fondo` = a filled area carrying text, `segno` = a mark without text.
 */
export const TONI_COMMODITY = {
  gas: { fondo: "bg-gas text-gas-foreground", segno: "bg-gas" },
  luce: { fondo: "bg-luce text-luce-foreground", segno: "bg-luce" },
};

/** The small square before a gas/luce label; identity is never colour alone, the label stays. */
export default function Campione({ tono, className }) {
  const t = TONI_COMMODITY[tono];
  if (!t) return null;
  return (
    <span
      aria-hidden
      data-campione={tono}
      className={cn("mr-1 inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] align-baseline", t.segno, className)}
    />
  );
}
