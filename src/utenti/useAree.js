import { useEffect, useState } from "react";

/** Active org chart areas and whether the actor may change the org chart (`GET {basePath}/aree`). */
export function useAree({ client, basePath }) {
  const [stato, setStato] = useState({ aree: [], puoModificare: false, errore: null });
  useEffect(() => {
    let vivo = true;
    client
      .get(`${basePath}/aree`)
      .then((d) => vivo && setStato({ aree: d?.aree || [], puoModificare: !!d?.puo_modificare, errore: null }))
      .catch((e) => vivo && setStato({ aree: [], puoModificare: false, errore: e?.message || "Aree non disponibili" }));
    return () => {
      vivo = false;
    };
  }, [client, basePath]);
  return stato;
}
