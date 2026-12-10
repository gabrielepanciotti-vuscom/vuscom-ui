import { useState } from "react";
import { Card, CardContent, CardHeader } from "../organisms/Card.jsx";
import SegmentedControl from "../molecules/SegmentedControl.jsx";
import { BadgeRuolo } from "./BadgePortale.jsx";
import { etichettaPortale, etichettaRuolo, ruoliAssegnabili } from "./ruoli.js";
import { testoOrigine, testoRegola } from "./origine.js";
import { useAzione } from "./useAzione.js";

const LINK = "inline-flex min-h-[32px] items-center rounded-md px-2 py-1 text-[12px] font-medium";

function Riga({ nome, ruolo, origine, children }) {
  const aMano = origine?.fonte === "manual";
  return (
    <li className="py-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-medium text-slate-800 dark:text-slate-100">{nome}</div>
          {testoRegola(origine, ruolo, nome) && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{testoRegola(origine, ruolo, nome)}</div>
          )}
        </div>
        <div className="text-right">
          <BadgeRuolo ruolo={ruolo} />
          <div className={`mt-0.5 text-[11px] ${aMano ? "font-medium text-brand-700 dark:text-brand-300" : "text-slate-500 dark:text-slate-400"}`}>
            {testoOrigine(origine, true)}
          </div>
        </div>
      </div>
      {children}
    </li>
  );
}

/**
 * Effective role of one person on every portal and where it comes from. On this portal the
 * actor can set a role by hand, set «no access here» by hand (`onNega`, it beats the area) or
 * go back to what the org chart gives; the other portals are read-only (their own admins).
 */
export default function CardPortali({ utente, portale, nomePortale, attore, client, basePath, onNega, onFatto }) {
  const [aperto, setAperto] = useState(false);
  const { inCorso, errore, esegui } = useAzione();
  const io = utente.id === attore?.id;
  const aMano = utente.origine?.a_mano;
  const fatto = (r) => {
    if (r.ok) {
      setAperto(false);
      onFatto?.();
    }
  };
  const imposta = async (ruolo) => fatto(await esegui(() => client.put(`${basePath}/${utente.id}`, { ruolo })));
  const calcolo = async () => fatto(await esegui(() => client.del(`${basePath}/${utente.id}/a-mano`)));
  const altri = utente.altri_portali || [];

  return (
    <Card collapseId="utenti-ruoli-portali">
      <CardHeader title="Ruolo effettivo per portale" />
      <CardContent className="text-[13px]">
        <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          <Riga nome={nomePortale || etichettaPortale(portale)} ruolo={utente.ruolo} origine={utente.origine}>
            {!io && aperto && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <SegmentedControl
                  aria-label={`Ruolo a mano su ${nomePortale}`}
                  value={aMano && aMano !== "none" ? aMano : null}
                  onChange={imposta}
                  options={ruoliAssegnabili(attore?.ruolo).map((r) => ({ value: r, label: etichettaRuolo(r) }))}
                  className="flex-wrap capitalize"
                />
                <button type="button" className={`${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`} onClick={() => setAperto(false)}>
                  Fatto
                </button>
              </div>
            )}
            {!io && !aperto && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                <button type="button" disabled={inCorso} className={`${LINK} text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-500/10`} onClick={() => setAperto(true)}>
                  {aMano && aMano !== "none" ? "Cambia a mano" : "Imposta a mano"}
                </button>
                {aMano !== "none" && (
                  <button type="button" disabled={inCorso} className={`${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`} onClick={onNega}>
                    Nessun accesso qui
                  </button>
                )}
                {aMano && (
                  <button type="button" disabled={inCorso} className={`${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`} onClick={calcolo}>
                    Torna al calcolo
                  </button>
                )}
              </div>
            )}
            {errore && <p role="alert" className="mt-1 text-[12px] text-red-600 dark:text-red-400">{errore}</p>}
          </Riga>
          {altri.map((p) => (
            <Riga key={p.portale} nome={etichettaPortale(p.portale)} ruolo={p.ruolo} origine={p.origine} />
          ))}
        </ul>
        <p className="mt-2 text-[11.5px] text-slate-500 dark:text-slate-400">
          A mano vince sempre, anche «nessun accesso»; altrimenti la regola del portale sul ruolo generale o d'area, la più alta;
          altrimenti nessun accesso. Gli accessi a mano degli altri portali li cambia il loro admin.
        </p>
      </CardContent>
    </Card>
  );
}
