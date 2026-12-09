import { useMemo } from "react";
import { formatNumero } from "../lib/format.js";
import VisteGrafico from "../organisms/VisteGrafico.jsx";
import GraficoPeriodo from "./GraficoPeriodo.jsx";

/** Signed number: a balance always says which way it went. */
export const conSegno = (v) => `${v > 0 ? "+" : ""}${formatNumero(v)}`;

/**
 * Periods of one view with their balance (entrate − uscite) and the average of
 * the last `mediaSu` actual periods, as GraficoPeriodo wants them.
 */
export function saldoPeriodi(periodi, mediaSu = 12) {
  const conSaldo = periodi.map((p) => ({ ...p, valore: p.entrate - p.uscite }));
  const chiusi = conSaldo.filter((p) => !p.stima).slice(-mediaSu);
  const media = chiusi.length
    ? Math.round(chiusi.reduce((s, p) => s + p.valore, 0) / chiusi.length)
    : null;
  return {
    periodi: conSaldo,
    riferimento:
      media == null ? undefined : { valore: media, label: `media ${chiusi.length} mesi`, allarme: false },
  };
}

const PAROLE = { reale: "saldo", stima: "stima", valore: "Saldo", scarto: "Rispetto alla media" };

/**
 * Balance per period (life-private#522): entries minus exits, bars above and
 * below zero, the average of the last `mediaSu` periods dashed, with a word
 * selector between views of the same balance (Completo / Luce / Gas).
 * - `viste` [{ value, label, tono?: "luce"|"gas", periodi: [{ label, entrate,
 *   uscite, stima?, attenzione? }], anomalia?: { da, testo } }]: luce yellow,
 *   gas orange, grey without `tono`; red only on periods with `attenzione`;
 * - `chiaveHash` (view in the URL), `vista`/`onVistaChange`, `predefinita`,
 *   `sotto` (e.g. a RigaProblema), `riassunto`, `oggi`: as VisteGrafico and
 *   GraficoPeriodo; `format` defaults to a signed number.
 * The tooltip carries entrate and uscite of the period.
 */
export default function SaldoPerPeriodo({
  titolo = "Saldo per mese",
  descrizione,
  viste = [],
  mediaSu = 12,
  oggi,
  format = conSegno,
  altezza,
  ...resto
}) {
  const calcolate = useMemo(
    () => viste.map((v) => ({ ...v, ...saldoPeriodi(v.periodi ?? [], mediaSu) })),
    [viste, mediaSu],
  );
  return (
    <VisteGrafico
      titolo={titolo}
      descrizione={descrizione}
      {...resto}
      viste={calcolate.map((v) => ({
        value: v.value,
        label: v.label,
        render: () => (
          <GraficoPeriodo
            periodi={v.periodi}
            riferimento={v.riferimento}
            oggi={oggi}
            anomalia={v.anomalia}
            tono={v.tono}
            format={format}
            parole={PAROLE}
            altezza={altezza}
            dettaglio={(p) => [
              ["Entrate", formatNumero(p.entrate)],
              ["Uscite", formatNumero(p.uscite)],
            ]}
            titolo={`${titolo}: ${v.label}`}
          />
        ),
      }))}
    />
  );
}
