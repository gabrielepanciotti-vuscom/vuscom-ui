// Adapted from 21st.dev 49237 "Funnel Chart" (dashboardcn), "bars" variant
// only: one bar per step, the drop between steps, the overall conversion.
// Rewritten on our tokens; the alert colour marks only the step to look at.
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { TESTO } from "../atoms/tones.js";

const pct = (v) => formatNumero(v, { style: "percent", maximumFractionDigits: 1 });

/**
 * Funnel (life-private#522 #14 "imbuto"): each step with its count and share
 * of the first, the drop between consecutive steps written out, the overall
 * conversion. Plain HTML: every number is text, nothing hides behind hover.
 * `passi` [{ label, valore, attenzione? }].
 */
export default function Imbuto({
  passi = [],
  titolo,
  format = formatNumero,
  etichette = { calo: "calo", totale: "Conversione complessiva" },
  className,
}) {
  const primo = passi[0]?.valore ?? 0;
  const ultimo = passi[passi.length - 1]?.valore ?? 0;
  return (
    <figure className={cn("m-0 flex w-full min-w-0 flex-col gap-1 text-sm", className)}>
      <figcaption className="sr-only">{titolo}</figcaption>
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {passi.map((s, i) => {
          const prima = i > 0 ? passi[i - 1].valore : s.valore;
          const quota = primo > 0 ? s.valore / primo : 0;
          const forte = s.attenzione ? cn("font-semibold", TESTO.danger) : "text-muted-foreground";
          return (
            <li key={s.label} className="flex flex-col gap-1" data-attenzione={s.attenzione ? "" : undefined}>
              {i > 0 && (
                <div data-calo="" className={cn("flex items-center gap-2 py-0.5 pl-3 text-xs tabular-nums", forte)}>
                  <span aria-hidden="true" className="h-3 w-px bg-border" />
                  {etichette.calo} −{format(prima - s.valore)} ({pct(prima > 0 ? (prima - s.valore) / prima : 0)})
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3">
                <span className={cn("truncate", s.attenzione && "font-semibold")}>{s.label}</span>
                <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                  <span className="font-semibold">{format(s.valore)}</span>
                  <span className="w-12 text-right text-xs text-muted-foreground">{pct(quota)}</span>
                </span>
              </div>
              <div className="h-5 w-full overflow-hidden rounded-sm bg-muted">
                <div
                  className={cn("h-full rounded-sm", s.attenzione ? "bg-destructive" : "bg-muted-foreground/75")}
                  style={{ width: `${quota * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      {passi.length > 1 && (
        <div className="mt-1 flex items-center justify-between border-t pt-2 text-xs">
          <span className="text-muted-foreground">{etichette.totale}</span>
          <span className="font-semibold tabular-nums">{pct(primo > 0 ? ultimo / primo : 0)}</span>
        </div>
      )}
    </figure>
  );
}
