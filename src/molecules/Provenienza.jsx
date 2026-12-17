import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "../lib/cn.js";

export const ETICHETTE_PROVENIENZA = {
  pulsante: "Da dove viene il dato",
  fonte: "Fonte",
  aggiornato: "Aggiornato",
  inclusi: "Include",
  interrogazione: "Interrogazione",
};

/**
 * Where a number comes from (life-private#522 #12): an ⓘ in the card corner
 * that opens time, source, data included and the query. Click or Enter opens,
 * Esc and a click outside close (focus back on the ⓘ). Popover pattern from
 * 21st.dev 34774, on our tokens. `interrogazione`: a string (shown as code) or
 * a node (e.g. a link to the query).
 */
export default function Provenienza({
  aggiornato,
  fonte,
  inclusi,
  interrogazione,
  etichette,
  className,
}) {
  const L = { ...ETICHETTE_PROVENIENZA, ...etichette };
  const [aperto, setAperto] = useState(false);
  const box = useRef(null);
  const pulsante = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!aperto) return undefined;
    const fuori = (e) => {
      if (box.current && !box.current.contains(e.target)) setAperto(false);
    };
    const esc = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setAperto(false);
      pulsante.current?.focus();
    };
    document.addEventListener("mousedown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);

  const riga = "grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-2";
  return (
    <div ref={box} className={cn("relative", className)}>
      <button
        ref={pulsante}
        type="button"
        aria-label={L.pulsante}
        aria-expanded={aperto}
        aria-controls={aperto ? id : undefined}
        onClick={() => setAperto((v) => !v)}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          aperto && "bg-accent text-foreground",
        )}
      >
        <Info className="h-4 w-4" aria-hidden />
      </button>
      {aperto && (
        <div
          id={id}
          role="dialog"
          aria-label={L.pulsante}
          className="absolute right-0 top-full z-40 mt-1 w-80 max-w-[calc(100vw-2rem)] rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-lg"
        >
          <dl className="flex flex-col gap-1.5">
            <div className={riga}>
              <dt className="text-muted-foreground">{L.fonte}</dt>
              <dd className="font-semibold">{fonte}</dd>
            </div>
            <div className={riga}>
              <dt className="text-muted-foreground">{L.aggiornato}</dt>
              <dd className="tabular-nums">{aggiornato}</dd>
            </div>
            {inclusi && (
              <div className={riga}>
                <dt className="text-muted-foreground">{L.inclusi}</dt>
                <dd>{inclusi}</dd>
              </div>
            )}
            {interrogazione && typeof interrogazione !== "string" && (
              <div className={riga}>
                <dt className="text-muted-foreground">{L.interrogazione}</dt>
                <dd>{interrogazione}</dd>
              </div>
            )}
          </dl>
          {typeof interrogazione === "string" && (
            <figure className="mt-2 flex flex-col gap-1">
              <figcaption className="text-muted-foreground">
                {L.interrogazione}
              </figcaption>
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-sm bg-muted px-2 py-1.5 font-mono text-[11px] leading-relaxed">
                {interrogazione}
              </pre>
            </figure>
          )}
        </div>
      )}
    </div>
  );
}
