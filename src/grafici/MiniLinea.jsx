import { useRef } from "react";
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { useLarghezza } from "../lib/useLarghezza.js";
import { useSuggerimentoDato } from "../molecules/SuggerimentoDato.jsx";

const SX = 8;
const DX = 26;

/** Default tooltip of a point: period, value, change from the period before. */
const righeDefault = (valori, etichette, format, nome) => (v, i) => [
  nome ? `${nome}, ${etichette[i] ?? ""}` : (etichette[i] ?? ""),
  ["Valore", format(v)],
  ...(i > 0
    ? [["Rispetto al periodo prima", `${v - valori[i - 1] > 0 ? "+" : ""}${format(v - valori[i - 1])}`]]
    : []),
];

/**
 * A stock over time (active customers, active supplies), owner 08/12/2026:
 * a line with every period named under it (every other one when narrow), the
 * current value written at the end point; every point shows its data on hover,
 * focus and tap. Drawn at the real width, so text and dots never stretch.
 * - `valori`, `etichette` (same length); `format` (default formatNumero);
 * - `nome`: title of the tooltip («Clienti attivi»); `suggerimento(v, i)`
 *   replaces its rows; `titolo` required (the values in words).
 */
export default function MiniLinea({
  valori = [],
  etichette = [],
  format = formatNumero,
  nome,
  suggerimento,
  altezza = 96,
  titolo,
  className,
}) {
  const box = useRef(null);
  const W = Math.max(200, useLarghezza(box));
  const H = altezza;
  const { segna, suggerimento: tip } = useSuggerimentoDato();
  const n = valori.length;
  if (!n) return null;
  const lo = Math.min(...valori);
  const hi = Math.max(...valori);
  const margine = (hi - lo || Math.abs(hi) || 1) * 0.1;
  const x = (i) => SX + (n > 1 ? (i * (W - SX - DX)) / (n - 1) : (W - SX - DX) / 2);
  const y = (v) => H - 18 - ((v - lo + margine) / (hi - lo + 2 * margine)) * (H - 38);
  const ogni = (W - SX - DX) / n < 24 ? 2 : 1;
  const righe = suggerimento ?? righeDefault(valori, etichette, format, nome);
  const ultimo = valori[n - 1];
  return (
    <div ref={box} className={cn("w-full", className)}>
      <svg role="group" aria-label={titolo} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full overflow-visible">
        <polyline
          points={valori.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
          fill="none"
          strokeWidth="2"
          className="stroke-primary"
        />
        {valori.map((v, i) => {
          const fine = i === n - 1;
          return (
            <g key={i}>
              <circle
                {...segna(righe(v, i))}
                cx={x(i)}
                cy={y(v)}
                r={fine ? 4 : 3}
                strokeWidth="1.5"
                className={cn(
                  "cursor-pointer stroke-primary outline-hidden focus-visible:stroke-foreground focus-visible:[stroke-width:3]",
                  fine ? "fill-primary" : "fill-card",
                )}
              />
              {(n - 1 - i) % ogni === 0 && (
                <text x={x(i)} y={H - 3} textAnchor="middle" fontSize="10" className="fill-muted-foreground" aria-hidden>
                  {etichette[i]}
                </text>
              )}
            </g>
          );
        })}
        <text
          x={x(n - 1) - 6}
          y={y(ultimo) - 9}
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          className="fill-foreground"
          aria-hidden
        >
          {format(ultimo)}
        </text>
      </svg>
      {tip}
    </div>
  );
}
