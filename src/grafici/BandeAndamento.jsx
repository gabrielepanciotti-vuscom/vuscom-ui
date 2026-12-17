import { useRef } from "react";
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { useLarghezza } from "../lib/useLarghezza.js";
import { useSuggerimentoDato } from "../molecules/SuggerimentoDato.jsx";

const SX = 52;
const DX = 50;
// Line and dot colour per band: primary for the total, gas orange, luce yellow.
const TONI = {
  primario: { linea: "stroke-primary", punto: "fill-primary" },
  gas: { linea: "stroke-gas", punto: "fill-gas" },
  luce: { linea: "stroke-luce", punto: "fill-luce" },
};

/**
 * The hero trend with several measures on the same periods (owner 08/12/2026,
 * mockup v9): one band per series, stacked, each on its own scale, its name on
 * the left and its current value at the end; the periods named once at the
 * bottom (every other one when narrow). Every point shows its data on hover,
 * focus and tap. Drawn at the real width.
 * - `serie` [{ nome: "Totale", valori, tono: "primario"|"gas"|"luce" }];
 * - `etichette` the periods; `format` (default formatNumero);
 * - `prefisso` of the tooltip title («Forniture» → «Forniture gas, ott»);
 * `titolo` required (the trend in words).
 */
export default function BandeAndamento({
  serie = [],
  etichette = [],
  format = formatNumero,
  prefisso,
  altezza = 240,
  titolo,
  className,
}) {
  const box = useRef(null);
  const W = Math.max(240, useLarghezza(box));
  const H = altezza;
  const { segna, suggerimento } = useSuggerimentoDato();
  const n = etichette.length || serie[0]?.valori.length || 0;
  if (!n || !serie.length) return <div ref={box} />;
  const banda = (H - 18) / serie.length;
  const x = (k) => SX + (n > 1 ? (k * (W - SX - DX)) / (n - 1) : 0);
  const ogni = (W - SX - DX) / n < 24 ? 2 : 1;
  return (
    <div ref={box} className={cn("w-full", className)}>
      <svg role="group" aria-label={titolo} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full overflow-visible">
        {serie.map((s, r) => {
          const t = TONI[s.tono] ?? TONI.primario;
          const alto = r * banda + 6;
          const basso = alto + banda - 12;
          const lo = Math.min(...s.valori);
          const hi = Math.max(...s.valori);
          const y = (v) => basso - ((v - lo) / (hi - lo || 1)) * (basso - alto);
          const nome = prefisso ? `${prefisso} ${s.nome.toLowerCase()}` : s.nome;
          const ultimo = s.valori[s.valori.length - 1];
          return (
            <g key={s.nome} data-banda={s.tono ?? "primario"}>
              <text x={0} y={(alto + basso) / 2 + 4} fontSize="11" className="fill-muted-foreground" aria-hidden>
                {s.nome}
              </text>
              {r > 0 && <line x1={SX} x2={W - 4} y1={alto - 6} y2={alto - 6} className="stroke-border" />}
              <polyline
                points={s.valori.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
                fill="none"
                strokeWidth={r ? 2 : 2.4}
                className={t.linea}
              />
              {s.valori.map((v, k) => {
                const fine = k === s.valori.length - 1;
                return (
                  <circle
                    key={k}
                    {...segna([
                      `${nome}, ${etichette[k] ?? ""}`,
                      ["Valore", format(v)],
                      ...(k > 0
                        ? [["Rispetto al periodo prima", `${v - s.valori[k - 1] > 0 ? "+" : ""}${format(v - s.valori[k - 1])}`]]
                        : []),
                    ])}
                    cx={x(k)}
                    cy={y(v)}
                    r={fine ? 4 : 2.6}
                    strokeWidth="1.5"
                    className={cn(
                      "cursor-pointer outline-hidden focus-visible:stroke-foreground focus-visible:[stroke-width:3]",
                      t.linea,
                      fine ? t.punto : "fill-card",
                    )}
                  />
                );
              })}
              <text x={x(n - 1) + 8} y={y(ultimo) + 4} fontSize="11" fontWeight="600" className="fill-foreground" aria-hidden>
                {format(ultimo)}
              </text>
            </g>
          );
        })}
        {etichette.map((m, k) =>
          (n - 1 - k) % ogni ? null : (
            <text key={k} x={x(k)} y={H - 3} textAnchor="middle" fontSize="10" className="fill-muted-foreground" aria-hidden>
              {m.split(" ")[0]}
            </text>
          ),
        )}
      </svg>
      {suggerimento}
    </div>
  );
}
