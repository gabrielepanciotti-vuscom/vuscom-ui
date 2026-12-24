import { useRef } from "react";
import { cn } from "../lib/cn.js";
import { STATE_WORDS } from "../lib/stateWords.js";
import { useLarghezza } from "../lib/useLarghezza.js";
import { useStretto } from "../lib/compatta.js";

/** Words a host app may translate (mutate once at startup). */
export const DAY_TRACK_LABELS = {
  many: (title, n, from, to, states) => `${title}, ${n} giri dalle ${from} alle ${to}: ${states}`,
  chosen: "scelto:",
};

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21];
const NARROW = 640; // px of the card: under this the names go above their track
const TARGET = 24; // px a mark needs to be clicked; closer ones become one
const left = (h) => ({ left: `${(within(h) / 24) * 100}%` });
const clock = (h) => {
  const min = Math.round(h * 60);
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
};
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// done = full; failed = red; running = striped and moving; still to come = hollow and dashed; the rest = grey
function look(state, color) {
  if (state === "done") return { className: "bg-muted-foreground", style: color ? { backgroundColor: color } : undefined };
  if (state === "failed") return { className: "bg-destructive" };
  if (state === "in_progress")
    return { className: "border border-foreground bg-[repeating-linear-gradient(135deg,hsl(var(--foreground))_0_2px,transparent_2px_4px)] motion-safe:animate-pulse" };
  if (state === "queued" || state === "todo") return { className: "border border-dashed border-muted-foreground bg-card" };
  return { className: "bg-muted-foreground/80" };
}

/** The mark alone, for a legend or a list beside the track. */
export function DayMarkSign({ state, color, className }) {
  const l = look(state, color);
  return <span aria-hidden className={cn("inline-block h-3 w-1.5 shrink-0 rounded-sm", l.className, className)} style={l.style} />;
}

const within = (h) => Math.min(24, Math.max(0, h));

/** Marks within one target of the first of them, in time order: a group is never wider than its button. */
export function markGroups(marks, track) {
  const near = (TARGET / track) * 24;
  const groups = [];
  for (const m of [...marks].sort((a, b) => a.at - b.at)) {
    const g = groups[groups.length - 1];
    if (g && within(m.at) - within(g[0].at) < near) g.push(m);
    else groups.push([m]);
  }
  return groups;
}

/** Left edge of each button in px. None overlap, every mark is inside its own; a lone one in the middle when there is room. */
export function targets(groups, track) {
  let end = -TARGET;
  return groups.map((g) => {
    const at = (within(g[0].at) / 24) * track;
    const from = g.length > 1 ? at : Math.max(at - TARGET / 2, end);
    end = from + TARGET;
    return from;
  });
}

const counts = (g) => {
  const n = new Map();
  g.forEach((m) => n.set(m.state, (n.get(m.state) ?? 0) + 1));
  return [...n].map(([s, k]) => `${(STATE_WORDS[s]?.label ?? s).toLowerCase()} ${k}`).join(", ");
};
/** What a group opens: its last failure, else the last run that started. */
const chief = (g) =>
  g.filter((m) => m.state === "failed").pop() ?? g.filter((m) => m.state !== "queued" && m.state !== "todo").pop() ?? g[g.length - 1];

function Track({ row, now, selected, onSelect, narrow, track }) {
  const groups = markGroups(row.marks, track);
  const edge = targets(groups, track);
  const all = groups.flat();
  const touching = (10 / track) * 24; // hours: nearer than this two full marks would melt into one
  const crowded = new Set(all.flatMap((m, i) => (i && m.at - all[i - 1].at < touching ? [all[i - 1].id, m.id] : [])));
  const chosen = (m) => selected?.row === row.id && selected.mark === m.id;
  return (
    <div className="relative h-7 rounded bg-muted">
      {HOURS.slice(1).map((h) => <span key={h} aria-hidden className="absolute inset-y-0 border-l border-border" style={left(h)} />)}
      {now !== undefined && <span aria-hidden data-now="" className="pointer-events-none absolute -inset-y-0.5 border-l-2 border-foreground" style={left(now)} />}
      {/* the marks are drawn apart from what is clicked; failures last, so nothing covers them */}
      <span aria-hidden className="absolute inset-0">
        {[...all].sort((a, b) => Number(a.state === "failed") - Number(b.state === "failed")).map((m) => {
          const l = look(m.state, row.color);
          const thin = crowded.has(m.id) && m.state !== "in_progress";
          return <span key={m.id} className={cn("absolute top-1 h-5 -translate-x-1/2 rounded-sm", thin ? (m.state === "done" ? "w-0.5" : "w-1") : m.state === "in_progress" ? "w-3" : "w-2", l.className, chosen(m) && "outline outline-2 outline-offset-2 outline-primary")} style={{ ...l.style, ...left(m.at) }} />;
        })}
      </span>
      {groups.map((g, i) => {
        const first = g[0];
        const last = g[g.length - 1];
        const picked = g.find(chosen);
        const name = g.length === 1 ? `${row.title}, ${first.label}` : DAY_TRACK_LABELS.many(row.title, g.length, clock(within(first.at)), clock(within(last.at)), counts(g)) + (picked ? ` (${DAY_TRACK_LABELS.chosen} ${picked.label})` : "");
        const place = { left: `${(edge[i] / track) * 100}%`, width: `${Math.min(TARGET, track + TARGET / 2 - edge[i])}px` };
        // below lg, and in a small card, the marks are too small for a finger: the row opens the service, its runs are listed there
        return narrow || !onSelect ? (
          <span key={first.id} role="img" aria-label={name} title={g.length === 1 ? first.label : name} className="absolute inset-y-0" style={place} />
        ) : (
          <button key={first.id} type="button" aria-pressed={!!picked} aria-label={name} title={g.length === 1 ? first.label : name} onClick={() => onSelect(row.id, chief(g).id)}
            className={cn("absolute inset-y-0 z-10 rounded-sm hover:bg-primary/15", FOCUS)} style={place} />
        );
      })}
      {!row.marks.length && row.emptyText && <span className="absolute inset-0 truncate px-2 text-xs leading-7 text-muted-foreground">{row.emptyText}</span>}
    </div>
  );
}

/** One day hour by hour, a row per service: what ran, how it went, what is still to come. */
export default function DayTrack({ rows, label, now, selected, onSelect, className, ...props }) {
  const box = useRef(null);
  const width = useLarghezza(box, 0); // 0 until measured
  const narrow = width > 0 && width < NARROW;
  const GRID = narrow ? "grid grid-cols-1 gap-x-3" : "grid grid-cols-[12rem_minmax(0,1fr)] gap-x-3";
  const touch = useStretto();
  const track = Math.max(1, (width || 900) - (narrow ? 24 : 228)); // less the names and the padding
  const px = (h) => (within(h) / 24) * track;
  // left edge of the 40px label of the current time: an hour (20px) under it is not written
  const nowAt = now === undefined ? undefined : px(now) - (now > 22 ? 40 : now >= 2 ? 20 : 0);
  return (
    <div ref={box} className={cn("min-w-0 text-sm", className)} {...props}>
      <div aria-hidden className={cn(GRID, "px-3 py-1 text-xs text-muted-foreground")}>
        {!narrow && <span />}
        <span className="relative block h-4 tabular-nums">
          {HOURS.filter((h) => nowAt === undefined || px(h) + 24 < nowAt || px(h) > nowAt + 44).map((h) => <span key={h} className="absolute top-0 pl-1" style={left(h)}>{String(h).padStart(2, "0")}</span>)}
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
                  <button type="button" aria-pressed={on} onClick={() => onSelect(r.id)} className={cn("block min-w-0 flex-1 truncate rounded-sm text-left font-medium leading-5 text-foreground hover:underline max-lg:min-h-11", FOCUS)}>{r.title}</button>
                ) : (
                  <span className="block min-w-0 flex-1 truncate font-medium leading-5 text-foreground">{r.title}</span>
                )}
                {r.trailing != null && <span className="shrink-0">{r.trailing}</span>}
                </div>
                {r.description != null && <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">{r.description}</div>}
              </div>
              <Track row={r} now={now} selected={selected} onSelect={onSelect} narrow={narrow || touch} track={track} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
