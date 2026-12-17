import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { etichettaPortale, etichettaRuolo } from "./ruoli.js";

const RUOLO_COLORE = {
  superadmin: "bg-purple-50 text-purple-700 ring-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:ring-purple-500/30",
  admin: "bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30",
  manager: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  operator: "bg-cyan-50 text-cyan-700 ring-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/30",
  billing: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  viewer: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10",
};

export const pillola = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset";

/** Role badge on the current portal. */
export function BadgeRuolo({ ruolo }) {
  if (!ruolo) return <span className="text-slate-400 dark:text-slate-500">—</span>;
  return <span className={`${pillola} capitalize ${RUOLO_COLORE[ruolo] || RUOLO_COLORE.viewer}`}>{etichettaRuolo(ruolo)}</span>;
}

/** "Hub Offerte · manager": access the person has on another portal. */
export default function BadgePortale({ portale, ruolo }) {
  return (
    <span className={`${pillola} ${RUOLO_COLORE[ruolo] || RUOLO_COLORE.viewer}`}>
      {etichettaPortale(portale)}
      {ruolo && <span className="opacity-70">· {etichettaRuolo(ruolo)}</span>}
    </span>
  );
}

/** Row of portal badges, or a dash when there are none. */
export function ElencoPortali({ portali }) {
  if (!portali?.length) return <span className="text-slate-400 dark:text-slate-500">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {portali.map((p) => (
        <BadgePortale key={p.portale} portale={p.portale} ruolo={p.ruolo} />
      ))}
    </div>
  );
}

/** Compact summary ("2 portali") that expands, on click, to the portal → role badges. */
export function AltriPortali({ portali }) {
  const [aperto, setAperto] = useState(false);
  if (!portali?.length) return <span className="text-slate-400 dark:text-slate-500">—</span>;
  const Freccia = aperto ? ChevronDown : ChevronRight;
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        aria-expanded={aperto}
        onClick={() => setAperto((a) => !a)}
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-200/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/10"
      >
        <Freccia className="h-3 w-3" aria-hidden="true" />
        {portali.length === 1 ? "1 portale" : `${portali.length} portali`}
      </button>
      {aperto && <ElencoPortali portali={portali} />}
    </div>
  );
}
