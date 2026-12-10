import { useId, useState } from "react";
import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";

/**
 * The "see as table" every chart carries (dataviz rule: a table view exists).
 * Closed by default; the toggle is a real button with aria-expanded. `righe` =
 * [{ label, celle: [node], attenzione? }], cells already formatted.
 */
export default function TabellaGrafico({
  titolo,
  intestazioneRiga,
  colonne = [],
  righe = [],
  etichette = { mostra: "Mostra la tabella", nascondi: "Nascondi la tabella" },
  className,
}) {
  const [aperta, setAperta] = useState(false);
  const id = useId();
  return (
    <div className={cn("mt-2 text-xs", className)}>
      <button
        type="button"
        aria-expanded={aperta}
        aria-controls={id}
        onClick={() => setAperta((v) => !v)}
        className="rounded-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        {aperta ? etichette.nascondi : etichette.mostra}
      </button>
      {aperta && (
        <div id={id} className="mt-2 max-w-full overflow-x-auto">
          <TabellaDati
            titolo={titolo}
            intestazioneRiga={intestazioneRiga}
            colonne={colonne}
            righe={righe}
          />
        </div>
      )}
    </div>
  );
}

/** The bare table, also used as the "Tabella" view of VisteGrafico. */
export function TabellaDati({ titolo, intestazioneRiga, colonne = [], righe = [] }) {
  return (
    <table className="w-full border-collapse text-sm tabular-nums">
      <caption className="sr-only">{titolo}</caption>
      <thead>
        <tr className="border-b text-muted-foreground">
          <th scope="col" className="py-1 pr-3 text-left font-medium">
            {intestazioneRiga}
          </th>
          {colonne.map((c) => (
            <th key={c} scope="col" className="px-2 py-1 text-right font-medium">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {righe.map((r) => (
          <tr key={r.label} className="border-b last:border-0">
            <th scope="row" className="py-1 pr-3 text-left font-normal">
              {r.label}
            </th>
            {r.celle.map((c, i) => (
              <td
                key={i}
                className={cn(
                  "px-2 py-1 text-right",
                  r.attenzione && cn("font-semibold", TESTO.danger),
                )}
              >
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
