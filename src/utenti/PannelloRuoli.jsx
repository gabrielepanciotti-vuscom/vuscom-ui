import { X } from "lucide-react";
import SidePanel from "../organisms/SidePanel.jsx";
import CardOrganigramma from "./CardOrganigramma.jsx";
import CardPortali from "./CardPortali.jsx";
import { ICONA_AZIONE } from "./stili.js";
import { nomeCompleto } from "./formato.js";
import { useAree } from "./useAree.js";

/**
 * «Ruoli e accessi» of one person, next to the users table: org chart (general role + role per
 * area, valid everywhere) and the resulting role on each portal with its source.
 */
export default function PannelloRuoli({ utente, onChiudi, ...comuni }) {
  const { aree, puoModificare, errore } = useAree(comuni);
  return (
    <SidePanel
      collapseId="utenti-pannello-ruoli"
      title={`Ruoli e accessi — ${nomeCompleto(utente)}`}
      className="w-full lg:w-[440px]"
      actions={
        <button type="button" aria-label="Chiudi il pannello" title="Chiudi" className={ICONA_AZIONE} onClick={onChiudi}>
          <X className="h-4 w-4" />
        </button>
      }
    >
      <div className="space-y-4">
        {errore && <p role="alert" className="text-[12px] text-red-600 dark:text-red-400">{errore}</p>}
        <CardOrganigramma
          key={`${utente.id}-${JSON.stringify(utente.organigramma)}`}
          utente={utente}
          aree={aree}
          puoModificare={puoModificare}
          {...comuni}
        />
        <CardPortali utente={utente} {...comuni} />
      </div>
    </SidePanel>
  );
}
