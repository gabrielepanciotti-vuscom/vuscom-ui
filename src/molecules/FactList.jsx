import { cn } from "../lib/cn.js";

/** Label and value (`items`: `{id,label,value}`), one fact per line; the label column takes up to 40%. */
export default function FactList({ items, className, ...props }) {
  return (
    <dl className={cn("grid grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm", className)} {...props}>
      {items.map((f) => (
        <div key={f.id} className="contents">
          <dt className="break-words text-muted-foreground">{f.label}</dt>
          <dd className="min-w-0 break-words text-foreground">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
