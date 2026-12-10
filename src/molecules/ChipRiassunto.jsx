import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Campione from "../atoms/Campione.jsx";

/**
 * What a folded Card or Section holds, as chips on the right of its header
 * (life-private#522 #8). `voci` = [{ label, attenzione?, tono? }] (tono
 * "gas"|"luce": the commodity square before the label): the accent only on
 * the chip that needs a look. Nothing to show → nothing rendered.
 */
export default function ChipRiassunto({ voci = [], className }) {
  if (!voci.length) return null;
  return (
    <span
      data-riassunto=""
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-end gap-1.5",
        className,
      )}
    >
      {voci.map((v, i) => (
        <span
          key={i}
          className={cn(
            "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            v.attenzione
              ? cn("bg-destructive/15", TESTO.danger)
              : "bg-secondary text-secondary-foreground",
          )}
        >
          <Campione tono={v.tono} />
          {v.label}
        </span>
      ))}
    </span>
  );
}
