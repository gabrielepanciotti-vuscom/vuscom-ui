import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { TESTO } from "../atoms/tones.js";

function Colonna({ Icona, colore, titolo, dati }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 font-medium">
        <Icona className={cn("h-4 w-4 shrink-0", colore)} aria-hidden />
        {titolo} <span className="tabular-nums">{formatNumero(dati.totale)}</span>
      </p>
      {dati.voci?.length > 0 && (
        <dl className="mt-1 space-y-0.5 whitespace-nowrap text-xs text-muted-foreground">
          {dati.voci.map((v) => (
            <div key={v.label} className="flex justify-between gap-2">
              <dt>{v.label}</dt>
              <dd className="tabular-nums">{formatNumero(v.valore)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/**
 * Entries and exits under a headline balance (owner 08/12/2026, mockup v9):
 * an arrow each (in green, out red), the total, a small list by type
 * (label · count, never wrapping). `entrate`/`uscite` { totale, voci:
 * [{ label, valore }] }; `etichette` renames the two titles.
 */
export default function EntrateUscite({
  entrate,
  uscite,
  etichette = { entrate: "Entrate", uscite: "Uscite" },
  className,
}) {
  return (
    <div className={cn("grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-x-5 gap-y-3 text-sm", className)}>
      {entrate && <Colonna Icona={ArrowDownLeft} colore={TESTO.success} titolo={etichette.entrate} dati={entrate} />}
      {uscite && <Colonna Icona={ArrowUpRight} colore={TESTO.danger} titolo={etichette.uscite} dati={uscite} />}
    </div>
  );
}
