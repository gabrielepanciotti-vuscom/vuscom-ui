import { useRef } from "react";
import { cn } from "../lib/cn.js";
import { useLarghezza } from "../lib/useLarghezza.js";
import { TESTO } from "../atoms/tones.js";
import Provenienza from "../molecules/Provenienza.jsx";
import Campione from "../atoms/Campione.jsx";
import { Card, CardContent, CardHeader } from "./Card.jsx";
import { segnalaAttr } from "../segnalazioni/segnalaAttr.js";

const TONI_CHIP = {
  buono: cn("bg-success/15", TESTO.success),
  attenzione: cn("bg-destructive/15", TESTO.danger),
  neutro: "bg-secondary text-secondary-foreground",
};

const AFFIANCATI_DA = 540; // px: the blocks with entries/exits need about 220 + 320

const testo = (v) => (v ? `${v.valore} ${v.confronto}` : null);

function Numero({ valore, unita, variazione, resta, label }) {
  const t = testo(variazione);
  return (
    <div className="min-w-0">
      {label && <h4 className="mb-1 text-sm font-medium text-muted-foreground">{label}</h4>}
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="text-5xl font-bold leading-none tracking-tight tabular-nums">
          {valore}
          {unita && <span className="ml-1.5 text-xl font-normal text-muted-foreground">{unita}</span>}
        </p>
        {t && (
          <span
            data-variazione=""
            className={cn(
              "mb-1 inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
              TONI_CHIP[variazione.tono] ?? TONI_CHIP.neutro,
            )}
          >
            {t}
          </span>
        )}
      </div>
      {typeof resta === "string" ? (
        <p className="mt-2 text-sm text-muted-foreground">{resta}</p>
      ) : (
        resta && <div className="mt-3">{resta}</div>
      )}
    </div>
  );
}

/**
 * The number that matters on a page (life-private#522 #1, trend at the side).
 * Pattern: 21st.dev 47840 (KPI stat card), without its motion library.
 * - `valore`: already formatted ("24.180"); `unita` optional;
 * - `variazione` { valore: "+0,8%", confronto: "vs fine ottobre", tono?:
 *   "buono"|"attenzione"|"neutro" }: required, a change that does not say its
 *   term of comparison reads as noise (owner, 06/12/2026);
 * - `resta`: a line of text under the number, or a block (TortaQuote compatta,
 *   EntrateUscite); `misure` [{ label, valore, attenzione?, tono? }] (tono
 *   "gas"|"luce", three read best); `grafico` + `titoloGrafico`: the trend,
 *   big, on the right (about 57% of the width, owner 08/12/2026), under the
 *   numbers on narrow screens (BandeAndamento for total, gas and luce);
 * - `secondo` { label, valore, unita?, variazione, resta? }: a second headline
 *   number beside the first (owner, 08/12/2026: forniture attive + saldo del
 *   mese), stacked on phones, with its own change chip;
 * - `provenienza`: props of Provenienza, the ⓘ in the corner.
 * Folds like every Card; folded it shows the number and the change as chips.
 */
export default function MetricaPrincipale({
  label,
  valore,
  unita,
  variazione,
  resta,
  secondo,
  misure = [],
  grafico,
  titoloGrafico,
  provenienza,
  collapseId,
  segnala,
  className,
}) {
  const chip = (v) => (v ? [{ label: testo(v), attenzione: v.tono === "attenzione" }] : []);
  // Two numbers side by side only where both fit (owner: stacked on phones);
  // measured, because the column width depends on the page, not the screen.
  const numeri = useRef(null);
  const larghezza = useLarghezza(numeri, 0);
  const affiancati = Boolean(secondo) && larghezza >= AFFIANCATI_DA;
  return (
    <Card collapseId={collapseId} className={className} {...segnalaAttr(segnala)}>
      <CardHeader
        title={label}
        className="[&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-muted-foreground"
        actions={provenienza && <Provenienza {...provenienza} />}
        riassunto={[
          { label: `${valore}${unita ? ` ${unita}` : ""}` },
          ...chip(variazione),
          ...(secondo ? [{ label: `${secondo.label} ${secondo.valore}` }, ...chip(secondo.variazione)] : []),
        ]}
      />
      <CardContent className="grid gap-5 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div ref={numeri} className="min-w-0">
          <div className={cn("grid gap-5", affiancati && "grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]")}>
            <Numero valore={valore} unita={unita} variazione={variazione} resta={resta} />
            {secondo && (
              <div data-secondo="" className={cn(affiancati && "border-l pl-5")}>
                <Numero {...secondo} />
              </div>
            )}
          </div>
          {misure.length > 0 && (
            <dl className="mt-4 grid max-w-md grid-cols-3 gap-3 text-sm">
              {misure.map((m) => (
                <div key={m.label} className="min-w-0">
                  <dt className="truncate text-muted-foreground">
                    <Campione tono={m.tono} />
                    {m.label}
                  </dt>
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
