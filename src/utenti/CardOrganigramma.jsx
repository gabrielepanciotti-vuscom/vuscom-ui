import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Card, CardContent, CardHeader } from "../organisms/Card.jsx";
import SegmentedControl from "../molecules/SegmentedControl.jsx";
import Select from "../molecules/Select.jsx";
import { BadgeRuolo } from "./BadgePortale.jsx";
import { BOTTONE, ICONA_AZIONE } from "./stili.js";
import { LIVELLO, SCALA_INTERNA, etichettaPortale, livello } from "./ruoli.js";
import { useAzione } from "./useAzione.js";

const maiuscola = (r) => r.charAt(0).toUpperCase() + r.slice(1);

// admin and superadmin in the org chart: only a superadmin hands them out (vuscom-auth regole).
function opzioniRuolo(attore, attuale) {
  const ammessi = SCALA_INTERNA.filter((r) => livello(r) < LIVELLO.admin || attore?.ruolo === "superadmin");
  if (attuale && !ammessi.includes(attuale)) ammessi.push(attuale);
  return ammessi.map((r) => ({ value: r, label: maiuscola(r) }));
}

function daUtente(u) {
  return {
    generale: u.organigramma?.generale || "",
    aree: Object.fromEntries((u.organigramma?.aree || []).map((a) => [a.area, a.ruolo])),
  };
}

/**
 * General role and roles per area of one person: valid on every portal, each portal translates
 * them with its own rules. Editable only by admin/superadmin (owner decision 05/12); everyone else
 * reads it. Saving first asks the backend which portals change and shows them.
 */
export default function CardOrganigramma({ utente, aree, puoModificare, attore, client, basePath, onFatto }) {
  const [bozza, setBozza] = useState(() => daUtente(utente));
  const [cambi, setCambi] = useState(null); // preview: [{portale, prima, dopo}]
  const { inCorso, errore, esegui } = useAzione();
  const nomi = useMemo(() => Object.fromEntries(aree.map((a) => [a.area, a.nome])), [aree]);
  const iniziale = daUtente(utente);
  const modificato = JSON.stringify(iniziale) !== JSON.stringify(bozza);
  const libere = aree.filter((a) => !(a.area in bozza.aree));
  const cambia = (f) => {
    setCambi(null);
    setBozza((b) => f(b));
  };
  const corpo = (anteprima) => ({
    generale: bozza.generale || null,
    aree: Object.entries(bozza.aree).map(([area, ruolo]) => ({ area, ruolo })),
    anteprima,
  });
  const url = `${basePath}/${utente.id}/organigramma`;
  const rivedi = async () => {
    const r = await esegui(() => client.put(url, corpo(true)));
    if (r.ok) setCambi(r.valore?.cambi || []);
  };
  const salva = async () => {
    const r = await esegui(() => client.put(url, corpo(false)));
    if (r.ok) {
      setCambi(null);
      onFatto?.();
    }
  };

  return (
    <Card collapseId="utenti-organigramma">
      <CardHeader title="Organigramma · vale su tutti i portali" />
      <CardContent className="space-y-4 text-[13px]">
        {!puoModificare && (
          <p className="text-[12px] text-slate-500 dark:text-slate-400">Solo admin e superadmin cambiano l'organigramma.</p>
        )}
        <div>
          <span className="mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300">Ruolo generale</span>
          {puoModificare ? (
            <SegmentedControl
              aria-label="Ruolo generale"
              value={bozza.generale}
              onChange={(v) => cambia((b) => ({ ...b, generale: v }))}
              options={[{ value: "", label: "Nessuno" }, ...opzioniRuolo(attore, iniziale.generale)]}
              className="flex-wrap"
            />
          ) : (
            <BadgeRuolo ruolo={iniziale.generale} />
          )}
        </div>
        <div>
          <span className="mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300">Ruoli per area</span>
          <ul className="space-y-2">
            {Object.entries(bozza.aree).map(([area, ruolo]) => (
              <li key={area} className="rounded-lg border border-slate-200 p-2 dark:border-white/10">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800 dark:text-slate-100">{nomi[area] || area}</span>
                  {puoModificare ? (
                    <button
                      type="button"
                      aria-label={`Togli l'area ${nomi[area] || area}`}
                      title="Togli l'area"
                      className={ICONA_AZIONE}
                      onClick={() => cambia((b) => ({ ...b, aree: Object.fromEntries(Object.entries(b.aree).filter(([a]) => a !== area)) }))}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <BadgeRuolo ruolo={ruolo} />
                  )}
                </div>
                {puoModificare && (
                  <SegmentedControl
                    aria-label={`Ruolo in ${nomi[area] || area}`}
                    value={ruolo}
                    onChange={(v) => cambia((b) => ({ ...b, aree: { ...b.aree, [area]: v } }))}
                    options={opzioniRuolo(attore, iniziale.aree[area])}
                    className="flex-wrap"
                  />
                )}
              </li>
            ))}
            {Object.keys(bozza.aree).length === 0 && <li className="text-[12px] text-slate-500">Nessuna area.</li>}
          </ul>
          {puoModificare && libere.length > 0 && (
            <Select
              aria-label="Aggiungi un'area"
              placeholder="Aggiungi un'area…"
              value={null}
              onChange={(v) => v && cambia((b) => ({ ...b, aree: { ...b.aree, [v]: "viewer" } }))}
              options={libere.map((a) => ({ value: a.area, label: a.nome }))}
              className="mt-2"
            />
          )}
        </div>
        {errore && <p role="alert" className="text-[12px] text-red-600 dark:text-red-400">{errore}</p>}
        {puoModificare && modificato && !cambi && (
          <div className="flex gap-2">
            <button type="button" className={BOTTONE.primario} disabled={inCorso} onClick={rivedi}>Rivedi e salva</button>
            <button type="button" className={BOTTONE.secondario} onClick={() => cambia(() => iniziale)}>Annulla</button>
          </div>
        )}
        {cambi && (
          <div role="status" className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <p className="font-medium">
              {cambi.length ? "Cambia l'accesso su questi portali:" : "Nessun portale cambia accesso."}
            </p>
            {cambi.length > 0 && (
              <ul className="list-inside list-disc">
                {cambi.map((c) => (
                  <li key={c.portale}>{`${etichettaPortale(c.portale)}: ${c.prima || "nessuno"} → ${c.dopo || "nessuno"}`}</li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <button type="button" className={BOTTONE.primario} disabled={inCorso} onClick={salva}>Conferma</button>
              <button type="button" className={BOTTONE.secondario} onClick={() => setCambi(null)}>Indietro</button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
