import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Provenienza from "../molecules/Provenienza.jsx";
import { Card, CardContent, CardHeader } from "./Card.jsx";
import { segnalaAttr } from "../segnalazioni/segnalaAttr.js";

const TONI_CHIP = {
  buono: cn("bg-success/15", TESTO.success),
  attenzione: cn("bg-destructive/15", TESTO.danger),
  neutro: "bg-secondary text-secondary-foreground",
};

/**
 * The number that matters on a page (life-private#522 #1, trend at the side).
 * Pattern: 21st.dev 47840 (KPI stat card), without its motion library.
 * - `valore`: already formatted ("24.180"); `unita` optional;
 * - `variazione` { valore: "+0,8%", confronto: "vs fine ottobre", tono?:
 *   "buono"|"attenzione"|"neutro" }: required, a change that does not say its
 *   term of comparison reads as noise (owner, 06/12/2026);
 * - `resta`: one line under the number; `misure` [{ label, valore, attenzione? }]
 *   (three read best); `grafico` + `titoloGrafico`: the trend on the side;
 * - `provenienza`: props of Provenienza, the ⓘ in the corner.
 * Folds like every Card; folded it shows the number and the change as chips.
 */
export default function MetricaPrincipale({
  label,
  valore,
  unita,
  variazione,
  resta,
  misure = [],
  grafico,
  titoloGrafico,
  provenienza,
  collapseId,
  segnala,
  className,
}) {
  const tono = TONI_CHIP[variazione?.tono] ?? TONI_CHIP.neutro;
  const testoVariazione = variazione
    ? `${variazione.valore} ${variazione.confronto}`
    : null;
  return (
    <Card collapseId={collapseId} className={className} {...segnalaAttr(segnala)}>
      <CardHeader
        title={label}
        className="[&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-muted-foreground"
        actions={provenienza && <Provenienza {...provenienza} />}
        riassunto={[
          { label: `${valore}${unita ? ` ${unita}` : ""}` },
          ...(testoVariazione
            ? [{ label: testoVariazione, attenzione: variazione.tono === "attenzione" }]
            : []),
        ]}
      />
      <CardContent className="grid gap-5 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(12rem,340px)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
            <p className="text-5xl font-bold leading-none tracking-tight tabular-nums">
              {valore}
              {unita && (
                <span className="ml-1.5 text-xl font-normal text-muted-foreground">
                  {unita}
                </span>
              )}
            </p>
            {testoVariazione && (
              <span
                data-variazione=""
                className={cn(
                  "mb-1 inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                  tono,
                )}
              >
                {testoVariazione}
              </span>
            )}
          </div>
          {resta && <p className="mt-2 text-sm text-muted-foreground">{resta}</p>}
          {misure.length > 0 && (
            <dl className="mt-4 grid max-w-md grid-cols-3 gap-3 text-sm">
              {misure.map((m) => (
                <div key={m.label} className="min-w-0">
                  <dt className="truncate text-muted-foreground">{m.label}</dt>
                  <dd
                    className={cn(
                      "font-semibold tabular-nums",
                      m.attenzione && TESTO.danger,
                    )}
                  >
                    {m.valore}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {grafico && (
          <div className="min-w-0">
            {titoloGrafico && (
              <p className="mb-1 text-xs text-muted-foreground">{titoloGrafico}</p>
            )}
            {grafico}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
