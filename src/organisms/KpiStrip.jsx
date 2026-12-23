import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";

/**
 * One joined row of figures; a figure with `onClick` filters the page under it.
 * `items` = [{ id, label, value, note?, state?, icon?, chart?, active?, onClick? }]:
 * `value` already formatted, `state` "success"|"warning"|"danger"|"info" only when
 * the number says a state, `chart` a small one, from xl up. Two per row below md.
 * For a figure that stands alone use KpiCard. Same name and props in Life's kit.
 */
export default function KpiStrip({ items = [], className, ...props }) {
  return (
    <div
      role="group"
      {...props}
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:auto-cols-fr md:grid-flow-col md:grid-cols-none",
        className,
      )}
    >
      {items.map(({ id, label, value, note, state, icon: Icon, chart, active, onClick }) => {
        const cella =
          "flex min-h-11 min-w-0 items-center gap-3 bg-card px-3 py-2 text-left text-card-foreground max-md:last:odd:col-span-2";
        const corpo = (
          <>
            {Icon && (
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted",
                  TESTO[state] ?? TESTO.neutral,
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block break-words text-xs font-medium text-muted-foreground">{label}</span>{" "}
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className={cn("text-xl font-semibold tabular-nums", state && TESTO[state])}>{value}</span>{" "}
                {note != null && <span className="text-xs text-muted-foreground">{note}</span>}
              </span>
            </span>
            {chart && <span className="hidden shrink-0 xl:block">{chart}</span>}
          </>
        );
        return onClick ? (
          <button
            key={id}
            type="button"
            aria-pressed={Boolean(active)}
            onClick={onClick}
            className={cn(
              cella,
              "transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              active && "bg-accent shadow-[inset_0_-2px_0_hsl(var(--primary))]",
            )}
          >
            {corpo}
          </button>
        ) : (
          <div key={id} className={cella}>
            {corpo}
          </div>
        );
      })}
    </div>
  );
}
