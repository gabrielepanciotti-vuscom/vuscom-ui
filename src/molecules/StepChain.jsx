import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import Badge from "../atoms/Badge.jsx";
import { cn } from "../lib/cn.js";
import { STATE_WORDS } from "../lib/stateWords.js";

/** The steps a service is made of, in order, with how each one went; one opens in place. A flow to fill in is a Stepper. */
export default function StepChain({ steps, label, openId, onOpenChange, className, ...props }) {
  const uid = useId();
  const [inner, setInner] = useState(null); // the page may leave it to the chain
  const current = openId === undefined ? inner : openId;
  return (
    <ol aria-label={label} className={cn("m-0 list-none overflow-hidden rounded-md border border-border p-0", className)} {...props}>
      {steps.map((s, i) => {
        const word = STATE_WORDS[s.state] ?? { label: s.state };
        const canOpen = s.detail != null;
        const open = canOpen && s.id === current;
        const row = "flex min-h-10 max-sm:min-h-11 w-full items-center gap-2.5 px-3 py-1.5 text-left";
        const line = (
          <>
            <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-muted text-xs tabular-nums text-muted-foreground">{i + 1}</span>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="min-w-0 break-words text-sm font-semibold leading-5 text-foreground max-sm:w-full">{s.title}</span>
              {s.executor}
              <Badge size="sm" tone={word.state}>{s.stateLabel ?? word.label}</Badge>
              {s.trailing}
            </span>
            {s.duration && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{s.duration}</span>}
          </>
        );
        return (
          <li key={s.id} data-state={s.state} className={cn("border-t border-border first:border-t-0", s.state === "failed" && "shadow-[inset_3px_0_0_hsl(var(--destructive))]")}>
            {canOpen ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? `${uid}-${s.id}` : undefined}
                onClick={() => {
                  setInner(open ? null : s.id);
                  onOpenChange?.(open ? null : s.id);
                }}
                className={cn(row, "transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring")}
              >
                {line}
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180")} />
              </button>
            ) : (
              <div className={row}>{line}</div>
            )}
            {open && <div id={`${uid}-${s.id}`} className="border-t border-border bg-muted px-3 py-2.5 text-sm text-muted-foreground sm:pl-10">{s.detail}</div>}
          </li>
        );
      })}
    </ol>
  );
}
