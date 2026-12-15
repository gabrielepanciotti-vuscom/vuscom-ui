import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";

// Text that does not need to be read first: folded under one short line (owner's rule, 14/12/2026).
export default function Dettagli({ titolo = "Dettagli", aperto, defaultAperto = false, onApertoChange, children, className = "" }) {
  const [interno, setInterno] = useState(defaultAperto);
  const open = aperto ?? interno;
  const id = useId();
  const cambia = () => {
    if (aperto === undefined) setInterno(!open);
    onApertoChange?.(!open);
  };
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={cambia}
        className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} aria-hidden />
        {titolo}
      </button>
      {open && (
        <div id={id} className="mt-2 text-sm text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  );
}
