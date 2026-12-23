import { cn } from "../lib/cn.js";

/**
 * One line of a dense list (tree, queue, session list): status first, the
 * label taking the space and wrapping, a short meta, the actions last on the
 * right. With `onOpen` the label is the button that opens the row.
 * `description` = a second line under the label, cut when it does not fit.
 */
export default function DenseRow({
  status,
  label,
  description,
  meta,
  actions,
  selected = false,
  onOpen,
  className,
  ...props
}) {
  const due = description != null;
  const testo = cn("min-w-0 break-words text-left", due ? "block w-full leading-tight" : "flex-1 py-1");
  const principale = onOpen ? (
    <button
      type="button"
      onClick={onOpen}
      aria-current={selected ? "true" : undefined}
      className={cn(
        testo,
        // the button covers both lines, its name stays the label
        due && "after:absolute after:inset-0",
        "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      {label}
    </button>
  ) : (
    <span className={testo}>{label}</span>
  );
  return (
    <div
      {...props}
      data-selected={selected || undefined}
      className={cn(
        "flex min-h-8 max-sm:min-h-11 min-w-0 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent",
        selected && "bg-accent font-semibold text-foreground",
        className,
      )}
    >
      {status && <span className="flex shrink-0 items-center">{status}</span>}
      {due ? (
        <span className="relative min-w-0 flex-1 py-1">
          {principale}
          <span className="block truncate text-xs font-normal leading-tight text-muted-foreground">
            {description}
          </span>
        </span>
      ) : (
        principale
      )}
      {meta && <span className="shrink-0 text-xs text-muted-foreground">{meta}</span>}
      {actions && <span className="flex shrink-0 items-center gap-1">{actions}</span>}
    </div>
  );
}
