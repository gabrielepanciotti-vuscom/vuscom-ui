// Word on the page and colour (`tone` of Badge, `state` of KpiStrip) of each API state:
// Life docs/contracts/tool-standard.md §4, same table in Life's kit. No colour = neutral.
export const STATE_WORDS = {
  todo: { label: "Da fare" },
  in_progress: { label: "In corso", state: "info" },
  waiting: { label: "In attesa", state: "warning" },
  blocked: { label: "Bloccato", state: "danger" },
  done: { label: "Fatto", state: "success" },
  cancelled: { label: "Annullato" },
  draft: { label: "Bozza" },
  to_approve: { label: "Da approvare", state: "warning" },
  approved: { label: "Approvato", state: "success" },
  rejected: { label: "Rifiutato", state: "danger" },
  queued: { label: "In coda", state: "info" },
  sent: { label: "Inviato", state: "success" },
  failed: { label: "Non riuscito", state: "danger" },
  held: { label: "Trattenuto", state: "warning" },
  active: { label: "Attivo", state: "success" },
  paused: { label: "In pausa", state: "warning" },
  off: { label: "Spento" },
};
