import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "../lib/cn.js";
import IconButton from "../atoms/IconButton.jsx";

// Pastel surface per tone: info stays neutral grey, red only for anomalies.
const TONI = {
  info: { box: "border-border bg-muted", icon: "text-muted-foreground", Icona: Info },
  success: {
    box: "border-success/35 bg-success/10",
    icon: "text-green-700 dark:text-success",
    Icona: CheckCircle2,
  },
  warning: {
    box: "border-warning/40 bg-warning/[0.12]",
    icon: "text-amber-600 dark:text-warning",
    Icona: AlertTriangle,
  },
  danger: {
    box: "border-destructive/35 bg-destructive/[0.08]",
    icon: "text-red-600 dark:text-red-400",
    Icona: XCircle,
  },
};

/** One message of the stack; `Alert` renders through it too. */
export function Avviso({ tone = "info", title, children, onClose, className }) {
  const t = TONI[tone] ?? TONI.info;
  const urgente = tone === "danger" || tone === "warning";
  return (
    <div
      role={urgente ? "alert" : "status"}
      data-avviso={tone}
      className={cn(
        "flex animate-fade-in items-start gap-3 rounded-xl border p-4 text-sm text-foreground",
        t.box,
        className,
      )}
    >
      <t.Icona className={cn("mt-0.5 h-5 w-5 shrink-0", t.icon)} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && (
          // Under a title the body is secondary; alone it is the message.
          <div className={cn(title && "text-xs text-muted-foreground")}>
            {children}
          </div>
        )}
      </div>
      {onClose && (
        <IconButton
          icon={X}
          label={typeof title === "string" ? `Chiudi: ${title}` : "Chiudi"}
          size="sm"
          onClick={onClose}
          className="-my-1 -mr-1 shrink-0"
        />
      )}
    </div>
  );
}

/**
 * Dismissible list of page messages. `items`: `{ id, tone, title, body,
 * dismissible }`. With `onDismiss(id)` the caller owns the list; without it
 * the stack hides what gets closed.
 */
export default function AlertStack({ items = [], onDismiss, className }) {
  const [chiusi, setChiusi] = useState([]);
  const visibili = onDismiss ? items : items.filter((a) => !chiusi.includes(a.id));
  if (visibili.length === 0) return null;

  const chiudi = (id, e) => {
    // Focus moves to the neighbour's close button, so the keyboard keeps its place.
    const riga = e.currentTarget.closest("[data-avviso]");
    const vicino = riga?.nextElementSibling ?? riga?.previousElementSibling;
    vicino?.querySelector("button")?.focus();
    if (onDismiss) onDismiss(id);
    else setChiusi((c) => [...c, id]);
  };

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      {visibili.map((a) => (
        <Avviso
          key={a.id}
          tone={a.tone}
          title={a.title}
          onClose={a.dismissible === false ? undefined : (e) => chiudi(a.id, e)}
        >
          {a.body}
        </Avviso>
      ))}
    </div>
  );
}
