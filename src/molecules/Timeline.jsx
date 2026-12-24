import { cn } from "../lib/cn.js";
import { PIENI } from "../atoms/tones.js";

/** What happened and when, newest first (`items`: `{id,when,title,note,state}`): time, a line with dots, the fact. */
export default function Timeline({ items, className, ...props }) {
  return (
    <ol className={cn("flex flex-col", className)} {...props}>
      {items.map((t) => (
        <li key={t.id} className="grid grid-cols-[4.5rem_0.5rem_minmax(0,1fr)] gap-x-3 text-sm">
          <span className="py-1.5 text-right text-xs leading-5 tabular-nums text-muted-foreground">{t.when}</span>
          <span aria-hidden="true" className="relative flex justify-center">
            <span className="absolute inset-y-0 w-px bg-border" />
            <span className={cn("relative mt-3 size-2 rounded-full ring-2 ring-card", t.state ? PIENI[t.state] : "bg-muted-foreground")} />
          </span>
          <span className="min-w-0 break-words py-1.5 leading-5 text-foreground">
            {t.title}
            {t.note != null && <span className="block text-xs text-muted-foreground">{t.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
