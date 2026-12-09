import { AlertTriangle, ArrowRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Button from "../atoms/Button.jsx";

/**
 * A problem in one sentence with its fix ready (life-private#522 #5), meant to
 * sit under the chart that proves it. `azione` { label, risultato?, onClick }:
 * the button rolls to `risultato` on hover/focus (#7); `onTraccia` adds
 * «Traccia la causa», leading to the documents behind the problem.
 */
export default function RigaProblema({
  messaggio,
  dettaglio,
  azione,
  onTraccia,
  etichettaTraccia = "Traccia la causa",
  className,
}) {
  return (
    <div
      role="group"
      aria-label="Problema"
      className={cn(
        "flex items-center gap-3 rounded-md bg-muted px-3 py-2 text-sm",
        className,
      )}
    >
      <AlertTriangle aria-hidden className={cn("h-4 w-4 shrink-0", TESTO.danger)} />
      {/* owner's rule (08/12/2026): actions stay on the right, phones too; the text wraps in its column */}
      <p className="min-w-0 flex-1">
        {messaggio}
        {dettaglio && <span className="text-muted-foreground"> {dettaglio}</span>}
      </p>
      <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        {azione && (
          <Button size="sm" risultato={azione.risultato} onClick={azione.onClick}>
            {azione.label}
          </Button>
        )}
        {onTraccia && (
          <Button size="sm" variant="outline" iconRight={ArrowRight} onClick={onTraccia}>
            {etichettaTraccia}
          </Button>
        )}
      </div>
    </div>
  );
}
