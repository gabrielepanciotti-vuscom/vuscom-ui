import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { TESTO } from "../atoms/tones.js";
import Tooltip from "../molecules/Tooltip.jsx";
import TabellaGrafico from "../molecules/TabellaGrafico.jsx";

const W = 240;

/**
 * Rows per item (life-private#522 #14 "righe per voce"): one small line per
 * item on the same time axis, label on the left, last value on the right. Each
 * row has its own scale (shape is compared, not size), so the last value is
 * written out. `voci` [{ label, valori: n[], attenzione? }], `periodi` labels;
 * `oggiIndice`: after it the baseline is dashed (still to come). Every row is a
 * tab stop with a tooltip; "Mostra la tabella" under it.
 */
export default function RighePerVoce({
  voci = [],
  periodi = [],
  oggiIndice,
  titolo,
  format = formatNumero,
  altezzaRiga = 40,
  className,
}) {
  const n = periodi.length;
  const x = (i) => ((i + 0.5) / Math.max(n, 1)) * W;
  const h = altezzaRiga;
  return (
    <figure className={cn("m-0 w-full min-w-0", className)}>
      <figcaption className="sr-only">{titolo}</figcaption>
      <div className="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)_auto] items-end gap-x-3 gap-y-1 text-xs">
        {voci.map((v) => {
          const vs = v.valori;
          const mn = Math.min(...vs);
          const mx = Math.max(...vs);
          const y = (val) => h - 3 - ((val - mn) / (mx - mn || 1)) * (h - 8);
          const d = vs
            .map((val, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(val).toFixed(1)}`)
            .join(" ");
          const ultimo = vs[vs.length - 1];
          const accento = v.attenzione ? cn("font-semibold", TESTO.danger) : "text-muted-foreground";
          return (
            <div key={v.label} className="contents" data-attenzione={v.attenzione ? "" : undefined}>
              <span className={cn("max-w-[9rem] truncate pb-1 text-right", accento)} title={v.label}>
                {v.label}
              </span>
              <Tooltip
                content={`${v.label} · ${periodi[vs.length - 1]} ${format(ultimo)} · da ${format(mn)} a ${format(mx)}`}
              >
                <svg
                  role="img"
                  aria-label={`${v.label}: ${vs.map((val, i) => `${periodi[i]} ${format(val)}`).join(", ")}`}
                  tabIndex={0}
                  viewBox={`0 0 ${W} ${h}`}
                  preserveAspectRatio="none"
                  className="block w-full rounded-xs outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  style={{ height: h }}
                >
                  <line
                    x1="0"
                    x2={W}
                    y1={h - 1}
                    y2={h - 1}
                    stroke="currentColor"
                    className="text-border"
                    vectorEffect="non-scaling-stroke"
                  />
                  {oggiIndice !== undefined && oggiIndice < n - 1 && (
                    <line
                      x1={x(oggiIndice)}
                      x2={W}
                      y1={h - 1}
                      y2={h - 1}
                      stroke="currentColor"
                      strokeDasharray="2 3"
                      className="text-muted-foreground"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                  <path
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={v.attenzione ? 2.2 : 1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={v.attenzione ? "text-destructive" : "text-muted-foreground"}
                  />
                </svg>
              </Tooltip>
              <span className={cn("pb-1 text-right tabular-nums", accento)}>{format(ultimo)}</span>
            </div>
          );
        })}
        <span aria-hidden="true" />
        <div
          aria-hidden="true"
          className="grid text-center text-[11px] text-muted-foreground"
          style={{ gridTemplateColumns: `repeat(${Math.max(n, 1)}, minmax(0, 1fr))` }}
        >
          {periodi.map((p, i) => (
            // One label in two (one in four on phones): a column is narrower than "gen".
            <span
              key={p}
              className={cn("whitespace-nowrap", i % 2 ? "invisible" : i % 4 && "max-sm:invisible")}
            >
              {p}
            </span>
          ))}
        </div>
        <span aria-hidden="true" />
      </div>
      <TabellaGrafico
        titolo={titolo}
        intestazioneRiga="Voce"
        colonne={periodi}
        righe={voci.map((v) => ({
          label: v.label,
          attenzione: v.attenzione,
          celle: periodi.map((_, i) => (i < v.valori.length ? format(v.valori[i]) : "—")),
        }))}
      />
    </figure>
  );
}
