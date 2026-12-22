import { KeyRound, Network, Pencil, Send, RotateCcw, Trash2, UserMinus, UserX } from "lucide-react";
import { AltriPortali, BadgeRuolo, pillola } from "./BadgePortale.jsx";
import { testoOrigine } from "./origine.js";
import { ICONA_AZIONE } from "./stili.js";
import { LIVELLO, livello } from "./ruoli.js";
import { nomeCompleto } from "./formato.js";
import DataOra from "../atoms/DataOra.jsx";
import TopScrollX from "../molecules/TopScrollX.jsx";

const COLONNE = ["Nome", "Email", "Ruolo", "Aree", "Altri portali", "Ultimo accesso", "Stato", ""];
const AREA = `${pillola} bg-white text-slate-600 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-300 dark:ring-white/10`;

/** General role and roles per area (org chart), as small pills. */
function Aree({ organigramma }) {
  const voci = [
    ...(organigramma?.generale ? [["generale", `Generale · ${organigramma.generale}`]] : []),
    ...(organigramma?.aree || []).map((a) => [a.area, `${a.nome} · ${a.ruolo}`]),
  ];
  if (!voci.length) return <span className="text-slate-500 dark:text-slate-400">—</span>;
  return <div className="flex max-w-[260px] flex-wrap gap-1">{voci.map(([k, t]) => <span key={k} title={t} className={`${AREA} block max-w-[200px] truncate`}>{t}</span>)}</div>;
}
const CELLA = "px-3 py-2.5 align-middle";

function Azione({ titolo, icona: Icona, onClick, pericolo }) {
  return (
    <button
      type="button"
      title={titolo}
      aria-label={titolo}
      onClick={onClick}
      className={`${ICONA_AZIONE} ${pericolo ? "hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-500/10 dark:hover:!text-red-400" : ""}`}
    >
      <Icona className="h-4 w-4" />
    </button>
  );
}

const STATI = {
  creato: ["Creato", "bg-slate-400"],
  invito_inviato: ["Invito inviato", "bg-amber-500"],
  invito_scaduto: ["Invito scaduto", "bg-red-500"],
  registrato: ["Registrato", "bg-emerald-500"],
  disattivato: ["Disattivato", "bg-slate-300 dark:bg-slate-600"],
};
const CON_INVITO = ["creato", "invito_inviato", "invito_scaduto"];

// Falls back to is_active when the backend does not send `stato` yet.
function statoDi(u) {
  return u.stato || (u.is_active ? "registrato" : "disattivato");
}

function Stato({ utente }) {
  const stato = statoDi(utente);
  const [etichetta, colore] = STATI[stato] || [stato, "bg-slate-300"];
  return (
    <span className="inline-flex flex-col text-[12px] text-slate-600 dark:text-slate-300">
      <span className="inline-flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${colore}`} />
        {etichetta}
      </span>
      {stato === "invito_inviato" && utente.invito_scade_il && (
        <span className="pl-3 text-[11px] text-slate-500 dark:text-slate-400">
          {`scade il ${new Date(utente.invito_scade_il).toLocaleDateString("it-IT")}`}
        </span>
      )}
    </span>
  );
}

function RigaScheletro() {
  return (
    <tr className="animate-pulse">
      {COLONNE.map((c, i) => (
        <td key={i} className={CELLA}>
          <div className="h-3.5 rounded bg-slate-100 dark:bg-white/[0.06]" style={{ width: `${50 + ((i * 17) % 40)}%` }} />
        </td>
      ))}
    </tr>
  );
}

/**
 * Users table. Row actions depend on the actor: admin-only actions (disable,
 * enable, delete) are hidden below admin, and nobody gets "revoke / disable /
 * delete" on their own row. The backend enforces the same rules anyway.
 */
export default function TabellaUtenti({ utenti, caricando, attore, apertoId, onAzione }) {
  const adminPlus = livello(attore?.ruolo) >= LIVELLO.admin;

  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
      <TopScrollX ariaLabel="Tabella utenti scorrevole">
      <table className="min-w-full text-left text-[13px]">
        <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
          <tr>
            {COLONNE.map((c, i) => (
              <th key={i} scope="col" className={`${CELLA} ${i === COLONNE.length - 1 ? "text-right" : ""}`}>
                {c || <span className="sr-only">Azioni</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {caricando && utenti.length === 0 && [0, 1, 2, 3].map((i) => <RigaScheletro key={i} />)}
          {utenti.map((u) => {
            const io = u.id === attore?.id;
            return (
              <tr
                key={u.id}
                className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02] ${u.is_active ? "" : "bg-slate-50 dark:bg-white/[0.03]"} ${u.id === apertoId ? "bg-brand-50/60 dark:bg-brand-500/5" : ""}`}
              >
                <td className={`${CELLA} font-medium text-slate-800 dark:text-slate-100`}>
                  {nomeCompleto(u)}
                  {io && <span className="ml-1.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">(tu)</span>}
                </td>
                <td className={`${CELLA} text-slate-600 dark:text-slate-300`}>{u.email || "—"}</td>
                <td className={CELLA}>
                  <BadgeRuolo ruolo={u.ruolo} />
                  {u.origine && (
                    <div className="mt-0.5 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">{testoOrigine(u.origine)}</div>
                  )}
                </td>
                <td className={CELLA}><Aree organigramma={u.organigramma} /></td>
                <td className={CELLA}><AltriPortali portali={u.altri_portali?.filter((p) => p.ruolo)} /></td>
                <td className={`${CELLA} text-slate-500 dark:text-slate-400`}>{u.last_login ? <DataOra value={u.last_login} /> : "mai"}</td>
                <td className={CELLA}><Stato utente={u} /></td>
                <td className={`${CELLA} whitespace-nowrap text-right`}>
                  <div className="inline-flex gap-0.5">
                    <Azione titolo="Ruoli e accessi" icona={Network} onClick={() => onAzione("ruoli", u)} />
                    <Azione titolo="Modifica" icona={Pencil} onClick={() => onAzione("modifica", u)} />
                    {CON_INVITO.includes(statoDi(u)) && (
                      <Azione titolo="Rimanda invito" icona={Send} onClick={() => onAzione("rimanda", u)} />
                    )}
                    <Azione titolo="Reimposta password" icona={KeyRound} onClick={() => onAzione("password", u)} />
                    {!io && <Azione titolo="Togli accesso" icona={UserMinus} onClick={() => onAzione("togli", u)} />}
                    {!io && adminPlus && u.is_active && (
                      <Azione titolo="Disattiva" icona={UserX} onClick={() => onAzione("disattiva", u)} />
                    )}
                    {!io && adminPlus && !u.is_active && (
                      <Azione titolo="Riattiva" icona={RotateCcw} onClick={() => onAzione("riattiva", u)} />
                    )}
                    {!io && adminPlus && (
                      <Azione titolo="Elimina" icona={Trash2} pericolo onClick={() => onAzione("elimina", u)} />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </TopScrollX>
    </div>
  );
}
