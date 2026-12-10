import { useEffect, useState } from "react";
import { cn } from "../lib/cn.js";
import SegmentedControl from "../molecules/SegmentedControl.jsx";
import { Card, CardContent, CardHeader } from "./Card.jsx";
import { segnalaAttr } from "../segnalazioni/segnalaAttr.js";

const leggiHash = (chiave) =>
  typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.hash.slice(1)).get(chiave);

function scriviHash(chiave, valore) {
  const p = new URLSearchParams(window.location.hash.slice(1));
  p.set(chiave, valore);
  window.history.replaceState(null, "", `#${p.toString()}`);
}

/**
 * Views of the same data (life-private#522 #4b): a Card whose header carries a
 * word selector switching between renderings ("Colonne", "Per tipo di
 * cliente", "Tabella"). Not VediCome, which disguises the whole app as a role.
 * `viste` = [{ value, label, render: () => node }]; controlled `vista` +
 * `onVistaChange`, or `chiaveHash`: the view lives in the URL hash as
 * `#<chiave>=<vista>`, so every view has its link. `sotto`: under the chart
 * (e.g. a RigaProblema); `riassunto`: chips while folded.
 */
export default function VisteGrafico({
  titolo,
  descrizione,
  viste = [],
  vista,
  onVistaChange,
  chiaveHash,
  predefinita,
  sotto,
  riassunto,
  collapseId,
  segnala,
  className,
}) {
  const valida = (v) => (v && viste.some((x) => x.value === v) ? v : undefined);
  const [propria, setPropria] = useState(
    () =>
      valida(chiaveHash ? leggiHash(chiaveHash) : null) ??
      valida(predefinita) ??
      viste[0]?.value,
  );
  const corrente = valida(vista) ?? propria;

  useEffect(() => {
    if (!chiaveHash) return undefined;
    const sync = () => {
      const h = leggiHash(chiaveHash);
      if (h && viste.some((x) => x.value === h)) setPropria(h);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [chiaveHash, viste]);

  const cambia = (v) => {
    setPropria(v);
    if (chiaveHash) scriviHash(chiaveHash, v);
    onVistaChange?.(v);
  };

  const scelta = viste.find((v) => v.value === corrente);
  return (
    <Card collapseId={collapseId} className={className} {...segnalaAttr(segnala)}>
      <CardHeader
        title={titolo}
        description={descrizione}
        riassunto={riassunto}
        // The title keeps 10rem: on a phone the selector wraps under it instead of crushing it.
        className="flex-wrap [&>div:first-child]:basis-40"
        actions={
          viste.length > 1 && (
            <SegmentedControl
              aria-label={`Vista: ${titolo}`}
              options={viste.map(({ value, label }) => ({ value, label }))}
              value={corrente}
              onChange={cambia}
              className="max-w-full flex-wrap"
            />
          )
        }
      />
      <CardContent className={cn("space-y-3 pt-3")}>
        <div data-vista={corrente} className="min-w-0">
          {scelta?.render()}
        </div>
        {sotto}
      </CardContent>
    </Card>
  );
}
