import { useState } from "react";
import { useRicerca } from "./useRicerca.js";
import { useUtenti } from "./useUtenti.js";
import FinestraConferma from "./FinestraConferma.jsx";
import SelettoreRuolo from "./SelettoreRuolo.jsx";
import { BOTTONE, INPUT } from "./stili.js";

function People({ client, basePath = "/api/utenti", attore, nomePortale }) {
  const [testo, search] = useState("");
  const [pending, confirm] = useState(null);
  const list = useUtenti({ client, basePath });
  const result = useRicerca({ client, basePath, testo });
  const elevated = attore.ruolo === "superadmin";
  const roles = ["viewer", "operator", "manager", ...(elevated ? ["admin"] : [])];
  const query = testo.trim().toLowerCase();
  const members = list.utenti.filter(u => [u.nome, u.cognome, u.username].join(" ").toLowerCase().includes(query));
  const candidates = result.cercando || result.errore ? [] : result.risultati || [];
  return (
    <section className="space-y-3 text-slate-800 dark:text-slate-100">
      <h2 className="font-semibold">Accessi a {nomePortale}</h2>
      <input className={INPUT} aria-label="Cerca persona" placeholder="Cerca per nome o username"
        value={testo} onChange={event => search(event.target.value)} />
      {(list.errore || result.errore) && <p role="alert">{list.errore || result.errore}</p>}
      {(list.caricando || result.cercando) && <p>Caricamento…</p>}
      {[...members, ...candidates].map(u => {
        const editable = u.id !== attore.id && u.ruolo !== "superadmin" && (elevated || u.ruolo !== "admin");
        const name = [u.nome, u.cognome, "(" + u.username + ")"].filter(Boolean).join(" ");
        return (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3 dark:border-slate-700">
            <span>{name} · {u.ruolo || "Senza accesso"}</span>
            {editable && u.is_active && <SelettoreRuolo ruoli={roles} valore={u.ruolo}
              etichetta={"Ruolo di " + name} onCambia={role => role !== u.ruolo && confirm({u, role, name})} />}
            {editable && u.ruolo && <button type="button" className={BOTTONE.secondario}
              onClick={() => confirm({u, name})}>Togli accesso</button>}
          </div>
        );
      })}
      {pending && <FinestraConferma titolo={pending.role ? "Assegna ruolo" : "Togli accesso"}
        messaggio={pending.name + " · " + nomePortale + " · " + (pending.role || "Revoca accesso")}
        pericolo={!pending.role} etichettaConferma="Conferma" onChiudi={() => confirm(null)}
        azione={() => {
          const url = basePath + "/" + pending.u.id + "/accesso";
          return pending.role ? client.post(url, { ruolo: pending.role }) : client.del(url);
        }}
        onFatto={() => { search(""); list.ricarica(); }} />}
    </section>
  );
}

export default function AccessOnly(props) {
  return ["admin", "superadmin"].includes(props.attore?.ruolo)
    ? <People {...props} /> : <p>Accesso non consentito</p>;
}
