import { cn } from "../lib/cn.js";

/**
 * One line of a dense list (tree, queue, session list): status first, the
 * label taking the space and wrapping, a short meta, the actions last on the
 * right. With `onOpen` the label is the button that opens the row.
 */
export default function DenseRow({
  status,
  label,
  meta,
  actions,
  selected = false,
  onOpen,
  className,
  ...props
}) {
  const testo = "min-w-0 flex-1 break-words py-1 text-left";
  return (
    <div
      {...props}
      data-selected={selected || undefined}
      className={cn(
        "flex min-h-8 min-w-0 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent",
        selected && "bg-accent font-semibold text-foreground",
        className,
      )}
    >
      {status && <span className="flex shrink-0 items-center">{status}</span>}
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          aria-current={selected ? "true" : undefined}
          className={cn(
            testo,
            "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {label}
        </button>
      ) : (
        <span className={testo}>{label}</span>
      )}
      {meta && <span className="shrink-0 text-xs text-muted-foreground">{meta}</span>}
      {actions && <span className="flex shrink-0 items-center gap-1">{actions}</span>}
    </div>
  );
}
