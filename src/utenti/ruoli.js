// Role ladder shared with vuscom_auth.ruoli: unknown roles rank 0.
export const RUOLI = ["viewer", "operator", "manager", "admin", "superadmin", "supplier"];

export const LIVELLO = { viewer: 1, operator: 2, manager: 3, admin: 4, superadmin: 5, supplier: 1 };

// The org chart (general role, role per area) holds only the internal ladder.
export const SCALA_INTERNA = ["viewer", "operator", "manager", "admin", "superadmin"];

// Lateral roles sit beside the ladder (level 1 for comparisons), neither above nor below manager.
// Unranked external roles (Bi external scale, vuscom-auth 2.9.0): level 1 for user management
// only, never on the internal ladder. billing is an area, not a role (owner decision 2026-12-02).
const RUOLI_LATERALI = ["supplier"];

export const ETICHETTE_RUOLO = { supplier: "Fornitore" };

export function eLaterale(ruolo) {
  return RUOLI_LATERALI.includes(ruolo);
}

export function etichettaRuolo(ruolo) {
  return ETICHETTE_RUOLO[ruolo] || ruolo;
}

export const ETICHETTE_PORTALE = {
  offerte: "Hub Offerte",
  cruscotto: "Cruscotto",
  outbound: "Campagne",
};

export function livello(ruolo) {
  return LIVELLO[ruolo] || 0;
}

// Only a superadmin hands out superadmin; an admin goes up to admin; below
// admin nobody assigns a role higher than their own. Lateral roles: admin+ only.
export function ruoliAssegnabili(ruoloAttore) {
  const lv = livello(ruoloAttore);
  if (lv >= LIVELLO.superadmin) return [...RUOLI];
  const tetto = Math.min(lv, LIVELLO.admin);
  return RUOLI.filter((r) => livello(r) <= tetto && (!eLaterale(r) || lv >= LIVELLO.admin));
}

export function etichettaPortale(portale) {
  return ETICHETTE_PORTALE[portale] || portale;
}
