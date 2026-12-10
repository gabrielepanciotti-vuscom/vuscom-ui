// Where a role comes from, in the words of the users page (backend `origine`, vuscom-auth 2.4.0):
// {fonte: manual|mapped|none, a_mano, da, area, area_nome, regola_area}.

const nomeArea = (o) => o.area_nome || o.area;

/** Short in the list («a mano», «da Contact center»), long in the panel («da manager in …»). */
export function testoOrigine(o, esteso = false) {
  if (!o) return "";
  if (o.fonte === "manual") return o.a_mano === "none" ? "nessun accesso, a mano" : "a mano";
  if (o.fonte === "mapped") {
    if (!o.area) return esteso ? `da ruolo generale ${o.da}` : "da ruolo generale";
    return esteso ? `da ${o.da} in ${nomeArea(o)}` : `da ${nomeArea(o)}`;
  }
  return "nessuna regola";
}

/** «regola di Campagne: manager · Contact center → admin», only for a role from the org chart. */
export function testoRegola(o, ruolo, nomePortale) {
  if (o?.fonte !== "mapped") return "";
  const area = o.regola_area ? (o.regola_area === o.area ? nomeArea(o) : o.regola_area) : "qualunque area";
  return `regola di ${nomePortale}: ${o.da} · ${area} → ${ruolo}`;
}
