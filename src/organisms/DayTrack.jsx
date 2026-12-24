import { cn } from "../lib/cn.js";
import { useStretto } from "../lib/compatta.js";

/** Words a host app may translate (mutate once at startup). */
export const DAY_TRACK_LABELS = {
  many: (title, n) => `${title}: ${n} giri riusciti oggi`,
};

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21];
const MANY = 20; // more marks than this are one picture: too close to be clicked one by one
const left = (h) => ({ left: `${(Math.min(24, Math.max(0, h)) / 24) * 100}%` });
const clock = (h) => {
  const min = Math.round(h * 60);
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
};
const GRID = "grid grid-cols-1 gap-x-3 lg:grid-cols-[12rem_minmax(0,1fr)]";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// done = full; failed = red; running = striped and moving; still to come = hollow and dashed; the rest = grey
function look(state, color) {
  if (state === "done") return { className: "bg-muted-foreground", style: color ? { backgroundColor: color } : undefined };
  if (state === "failed") return { className: "bg-destructive" };
  if (state === "in_progress")
    return { className: "border border-foreground bg-[repeating-linear-gradient(135deg,hsl(var(--foreground))_0_2px,transparent_2px_4px)] motion-safe:animate-pulse" };
  if (state === "queued" || state === "todo") return { className: "border border-dashed border-muted-foreground bg-card" };
  return { className: "bg-muted-foreground/40" };
}

/** The mark alone, for a legend or a list beside the track. */
export function DayMarkSign({ state, color, className }) {
  const l = look(state, color);
  return <span aria-hidden className={cn("inline-block h-3 w-1.5 shrink-0 rounded-sm", l.className, className)} style={l.style} />;
}

function Track({ row, now, selected, onSelect, narrow }) {
  const done = row.marks.filter((m) => m.state === "done");
  const many = done.length > MANY;
  const single = many ? row.marks.filter((m) => m.state !== "done") : row.marks;
  return (
    <div className="relative h-7 rounded bg-muted">
      {HOURS.slice(1).map((h) => <span key={h} aria-hidden className="absolute inset-y-0 border-l border-border" style={left(h)} />)}
      {now !== undefined && <span aria-hidden data-now="" className="pointer-events-none absolute -inset-y-0.5 border-l-2 border-foreground" style={left(now)} />}
      {many && (
        <span role="img" aria-label={DAY_TRACK_LABELS.many(row.title, done.length)} className="absolute inset-0">
          {done.map((m) => {
            const l = look("done", row.color);
            return <span key={m.id} className={cn("absolute top-1 h-5 w-0.5 rounded-sm", l.className)} style={{ ...l.style, ...left(m.at) }} />;
          })}
        </span>
      )}
      {single.map((m) => {
        const on = selected?.row === row.id && selected.mark === m.id;
        const l = look(m.state, row.color);
        const place = "absolute inset-y-0 grid w-6 -translate-x-1/2 place-items-center";
        const sign = <span className={cn("block h-5 rounded-sm", m.state === "in_progress" ? "w-3" : "w-2", l.className, on && "outline outline-2 outline-offset-2 outline-primary")} style={l.style} />;
        // on a phone the marks are too close for a finger: the row opens the service, its runs are listed there
        return narrow || !onSelect ? (
          <span key={m.id} role="img" aria-label={m.label} className={place} style={left(m.at)}>{sign}</span>
        ) : (
          <button key={m.id} type="button" aria-pressed={on} aria-label={`${row.title}, ${m.label}`} title={m.label} onClick={() => onSelect(row.id, m.id)}
            className={cn(place, "z-10 rounded-sm hover:bg-primary/15", FOCUS)} style={left(m.at)}>{sign}</button>
        );
      })}
      {!row.marks.length && row.emptyText && <span className="absolute inset-0 truncate px-2 text-xs leading-7 text-muted-foreground">{row.emptyText}</span>}
    </div>
  );
}

/** One day hour by hour, a row per service: what ran, how it went, what is still to come. */
export default function DayTrack({ rows, label, now, selected, onSelect, className, ...props }) {
  const narrow = useStretto();
  return (
    <div className={cn("min-w-0 text-sm", className)} {...props}>
      <div aria-hidden className={cn(GRID, "px-3 py-1 text-xs text-muted-foreground")}>
        <span className="max-lg:hidden" />
        <span className="relative block h-4 tabular-nums">
          {HOURS.filter((h) => now === undefined || Math.abs(h - now) > 2.6).map((h) => <span key={h} className="absolute top-0 pl-1" style={left(h)}>{String(h).padStart(2, "0")}</span>)}
          {now !== undefined && <span className={cn("absolute top-0 rounded-sm bg-foreground px-1 font-medium text-background", now > 22 ? "-translate-x-full" : now >= 2 && "-translate-x-1/2")} style={left(now)}>{clock(now)}</span>}
        </span>
      </div>
      <ul aria-label={label} className="m-0 list-none p-0">
        {rows.map((r) => {
          const on = selected?.row === r.id;
          return (
            <li key={r.id} data-selected={on || undefined} className={cn(GRID, "items-center gap-y-1 border-t border-border px-3 py-1.5", on && "bg-primary/5 shadow-[inset_3px_0_0_hsl(var(--primary))]")}>
              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-1.5">
                {onSelect ? (
                  <button type="button" aria-pressed={on} onClick={() => onSelect(r.id)} className={cn("block min-w-0 flex-1 truncate rounded-sm text-left font-medium leading-5 text-foreground hover:underline max-sm:min-h-11", FOCUS)}>{r.title}</button>
                ) : (
                  <span className="block min-w-0 flex-1 truncate font-medium leading-5 text-foreground">{r.title}</span>
                )}
                {r.trailing != null && <span className="shrink-0">{r.trailing}</span>}
                </div>
                {r.description != null && <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">{r.description}</div>}
              </div>
              <Track row={r} now={now} selected={selected} onSelect={onSelect} narrow={narrow} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
