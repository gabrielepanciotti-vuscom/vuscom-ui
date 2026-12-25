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
 * - a `null` value is a period without data: the line breaks there; `vuoti`
 *   [{ da, a, nome }] (indexes) shades those periods and says why;
 * - `etichette` the periods; `format` (default formatNumero);
 * - `prefisso` of the tooltip title («Forniture» → «Forniture gas, ott»);
 * `titolo` required (the trend in words).
 */
export default function BandeAndamento({
  serie = [],
  etichette = [],
  format = formatNumero,
  prefisso,
  vuoti = [],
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
  const passo = n > 1 ? (W - SX - DX) / (n - 1) : W;
  // One label every so many periods: as many as fit, by the longest one (about 6 px a character).
  const nomi = etichette.map((m) => String(m).split(" ")[0]);
  const ogni = Math.max(1, Math.ceil((Math.max(0, ...nomi.map((m) => m.length)) * 6 + 6) / passo));
  return (
    <div ref={box} className={cn("w-full", className)}>
      <svg role="group" aria-label={titolo} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full overflow-visible">
        {vuoti.map(({ da, a, nome }) => {
          const x0 = Math.max(SX, x(da) - passo / 2);
          const x1 = Math.min(W - DX, x(a) + passo / 2);
          return (
            <g key={da}>
              <rect x={x0} y={0} width={x1 - x0} height={H - 18} className="fill-muted" />
              {(nome?.length ?? 0) * 6 <= x1 - x0 ? (
                <text x={(x0 + x1) / 2} y={12} textAnchor="middle" fontSize="10" className="fill-muted-foreground">
                  {nome}
                </text>
              ) : (
                <title>{nome}</title>
              )}
            </g>
          );
        })}
        {serie.map((s, r) => {
          const t = TONI[s.tono] ?? TONI.primario;
          const alto = r * banda + 6;
          const basso = alto + banda - 12;
          const noti = s.valori.filter((v) => v != null);
          if (!noti.length) noti.push(0);
          const lo = Math.min(...noti);
          const hi = Math.max(...noti);
          const y = (v) => basso - ((v - lo) / (hi - lo || 1)) * (basso - alto);
          const nome = prefisso ? `${prefisso} ${s.nome.toLowerCase()}` : s.nome;
          const fine = s.valori.reduce((f, v, k) => (v == null ? f : k), -1);
          const tratti = s.valori.reduce((t, v, k) => {
            if (v == null) return [...t, []];
            t[t.length - 1].push(`${x(k).toFixed(1)},${y(v).toFixed(1)}`);
            return t;
          }, [[]]);
          return (
            <g key={s.nome} data-banda={s.tono ?? "primario"}>
              <text x={0} y={(alto + basso) / 2 + 4} fontSize="11" className="fill-muted-foreground" aria-hidden>
                {s.nome}
              </text>
              {r > 0 && <line x1={SX} x2={W - 4} y1={alto - 6} y2={alto - 6} className="stroke-border" />}
              {tratti.map((p, k) =>
                p.length > 1 && <polyline key={k} points={p.join(" ")} fill="none" strokeWidth={r ? 2 : 2.4} className={t.linea} />,
              )}
              {s.valori.map((v, k) => {
                if (v == null) return null;
                const prima = s.valori[k - 1];
                return (
                  <circle
                    key={k}
                    {...segna([
                      `${nome}, ${etichette[k] ?? ""}`,
                      ["Valore", format(v)],
                      ...(prima != null
                        ? [["Rispetto al periodo prima", `${v - prima > 0 ? "+" : ""}${format(v - prima)}`]]
                        : []),
                    ])}
                    cx={x(k)}
                    cy={y(v)}
                    r={k === fine ? 4 : 2.6}
                    strokeWidth="1.5"
                    className={cn(
                      "cursor-pointer outline-none focus-visible:stroke-foreground focus-visible:[stroke-width:3]",
                      t.linea,
                      k === fine ? t.punto : "fill-card",
                    )}
                  />
                );
              })}
              {fine >= 0 && (
                <text x={x(fine) + 8} y={y(s.valori[fine]) + 4} fontSize="11" fontWeight="600" className="fill-foreground" aria-hidden>
                  {format(s.valori[fine])}
                </text>
              )}
            </g>
          );
        })}
        {nomi.map((_, k) =>
          (n - 1 - k) % ogni ? null : (
            <text key={k} x={x(k)} y={H - 3} textAnchor="middle" fontSize="10" className="fill-muted-foreground" aria-hidden>
              {nomi[k]}
            </text>
          ),
        )}
      </svg>
      {suggerimento}
    </div>
  );
}
