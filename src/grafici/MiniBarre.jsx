import { cn } from "../lib/cn.js";

const W = 96;
const H = 48;

/**
 * Small bars for a tile's chart slot (life-private#522 #2): one bar per value,
 * neutral ink; `evidenzia` = index of the bar that needs a look (alert colour,
 * the rest fade). Negative values count as zero. `titolo` is required.
 */
export default function MiniBarre({ valori = [], evidenzia, titolo, className }) {
  const vs = valori.map((v) => Math.max(0, Number(v) || 0));
  const max = Math.max(...vs, 0) || 1;
  const passo = vs.length ? W / vs.length : W;
  const larga = passo * 0.7;
  return (
    <svg
      role="img"
      aria-label={titolo}
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-12 w-24 shrink-0", className)}
    >
      {vs.map((v, i) => {
        const h = Math.max(1, (v / max) * (H - 4));
        const acceso = i === evidenzia;
        return (
          <rect
            key={i}
            x={(i * passo + (passo - larga) / 2).toFixed(1)}
            y={(H - h).toFixed(1)}
            width={larga.toFixed(1)}
            height={h.toFixed(1)}
            rx="2"
            className={acceso ? "fill-destructive" : "fill-muted-foreground"}
            opacity={acceso ? 1 : 0.75}
            data-evidenzia={acceso ? "" : undefined}
          />
        );
      })}
    </svg>
  );
}
