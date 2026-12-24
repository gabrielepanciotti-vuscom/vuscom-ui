import { Diamond } from "lucide-react";
import Badge from "../atoms/Badge.jsx";
import { TESTO } from "../atoms/tones.js";
import { cn } from "../lib/cn.js";
import { STATE_WORDS } from "../lib/stateWords.js";
import { useStretto } from "../lib/compatta.js";

/** Words a host app may translate (mutate once at startup). */
export const ROADMAP_LABELS = { today: "oggi" };

const DAY = 86_400_000;
const time = (iso) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`); // UTC: no hour lost at the clock change
const DATE = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", timeZone: "UTC" });
const short = (t) => DATE.format(t);
const dates = (b) => `${short(time(b.from))} – ${short(time(b.to))}`;

/** Lane of each bar, so two that overlap in time never cover each other. */
export function barLanes(bars) {
  const ends = [];
  const lanes = [];
  bars
    .map((b, i) => ({ i, from: time(b.from), to: time(b.to) + DAY })) // the last day is taken too
    .sort((a, b) => a.from - b.from)
    .forEach((b) => {
      const free = ends.findIndex((end) => end <= b.from);
      const lane = free < 0 ? ends.length : free;
      ends[lane] = b.to;
      lanes[b.i] = lane;
    });
  return lanes;
}

const GRID = "grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)]";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const TONE = { success: "border-success bg-success/20", info: "border-info bg-info/10", warning: "border-warning bg-warning/20", danger: "border-destructive bg-destructive/20", none: "border-border bg-muted" };
const stateOf = (b) => {
  const w = STATE_WORDS[b.state];
  return { label: b.stateLabel ?? w.label, state: w.state };
};

/** Work laid out in time: weeks across, one row per stage, or per project with several stages in it. */
export default function Roadmap({ from, weeks, today, rows, label, selected, onSelect, className, ...props }) {
  const narrow = useStretto();
  const start = time(from);
  const x = (t) => Math.min(100, Math.max(0, ((t - start) / (weeks * 7 * DAY)) * 100));
  const now = today === undefined ? null : time(today);
  const nowSeen = now !== null && now >= start && now <= start + weeks * 7 * DAY;
  const lines = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: weeks }, (_, i) => <span key={i} className="absolute inset-y-0 border-l border-border" style={{ left: `${(i / weeks) * 100}%` }} />)}
      {nowSeen && <span data-today="" className="absolute inset-y-0 w-0.5 bg-primary" style={{ left: `${x(now)}%` }} />}
    </div>
  );
  // a bar ends at the end of its last day
  const place = (b) => {
    const a = x(time(b.from));
    return { left: `calc(${a}% + 2px)`, width: `max(4px, calc(${x(time(b.to) + DAY) - a}% - 4px))` };
  };
  const fill = (b) =>
    b.state === "in_progress" && b.progress ? <span aria-hidden className="absolute inset-y-0 left-0 bg-info/30" style={{ width: `${Math.min(100, b.progress)}%` }} /> : null;
  const seen = (b) => time(b.to) + DAY > start && time(b.from) < start + weeks * 7 * DAY;

  const line = (b) => {
    const s = stateOf(b);
    const on = b.id === selected;
    const text = (
      <>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">{b.title}</span>
          <span className="block text-xs tabular-nums text-muted-foreground">{dates(b)}{b.note && ` · ${b.note}`}</span>
        </span>
        <Badge size="sm" tone={s.state}>{s.label}</Badge>
      </>
    );
    const cell = "flex min-h-12 w-full min-w-0 items-center gap-2 px-3 py-1.5 text-left";
    return (
      <div key={b.id} data-bar={b.id} className={cn(GRID, "relative border-t border-border", on && "bg-primary/5 shadow-[inset_3px_0_0_hsl(var(--primary))]")}>
        {/* the button covers the track too: the whole row answers */}
        {onSelect ? <button type="button" aria-pressed={on} onClick={() => onSelect(b.id)} className={cn(cell, "after:absolute after:inset-0 after:z-10", FOCUS)}>{text}</button> : <div className={cell}>{text}</div>}
        <div aria-hidden className="relative h-8 lg:h-auto">
          {lines}
          {seen(b) && <span className={cn("absolute inset-y-2 overflow-hidden rounded border", TONE[s.state ?? "none"], on && "border-primary")} style={place(b)}>{fill(b)}</span>}
        </div>
      </div>
    );
  };

  const milestone = (m) => {
    const at = x(time(m.date));
    return (
      <div className="relative h-7">
        <span className={cn("absolute top-1.5 z-10 flex max-w-full items-center gap-1 whitespace-nowrap rounded bg-card px-0.5 text-xs", at > 55 ? "-translate-x-full flex-row-reverse" : "-translate-x-1.5")} style={{ left: `${at}%` }}>
          <Diamond aria-hidden className={cn("size-3 shrink-0 fill-current", m.late ? TESTO.danger : "text-foreground")} />
          <span className={cn(m.late ? ["font-semibold", TESTO.danger] : "text-muted-foreground")}>{m.label}</span>
        </span>
      </div>
    );
  };

  return (
    <div role="group" aria-label={label} className={cn("min-w-0", className)} {...props}>
      <div aria-hidden className={GRID}>
        <span className="max-lg:hidden" />
        <div className="relative h-11 text-xs text-muted-foreground">
          {nowSeen && <span className={cn("absolute top-0.5 whitespace-nowrap px-1.5 font-semibold text-primary", x(now) > 70 && "-translate-x-full")} style={{ left: `${x(now)}%` }}>{ROADMAP_LABELS.today}, {short(now)}</span>}
          {Array.from({ length: weeks }, (_, i) => <span key={i} className={cn("absolute bottom-1 whitespace-nowrap pl-1.5 tabular-nums", i % 2 === 1 && "max-lg:hidden")} style={{ left: `${(i / weeks) * 100}%` }}>{short(start + i * 7 * DAY)}</span>)}
        </div>
      </div>
      {rows.map((r) => {
        const one = r.bars.length === 1 && r.description == null && !r.color;
        const head = <div className="min-w-0 px-3 py-2"><div className="flex items-start gap-2 text-sm font-semibold text-foreground">{r.color && <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />}<span className="min-w-0 break-words">{r.title}</span></div>{r.description != null && <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{r.description}</div>}</div>;
        // one stage, or a phone: every stage is a line of its own, so nothing scrolls sideways
        if (one || narrow)
          return (
            <div key={r.id} className="contents">
              {!one && <div className="border-t border-border">{head}</div>}
              {r.bars.map(line)}
              {r.milestone && <div className={cn(GRID, "border-t border-border")}><span className="max-lg:hidden" /><div className="relative">{lines}{milestone(r.milestone)}</div></div>}
            </div>
          );
        const lanes = barLanes(r.bars);
        return (
          <div key={r.id} className={cn(GRID, "border-t border-border")}>
            {head}
            <div className="relative">
              {lines}
              <div className="relative" style={{ height: `${Math.max(1, ...lanes.map((l) => l + 1)) * 2.75 + 0.25}rem` }}>
                {r.bars.map((b, i) => {
                  if (!seen(b)) return null;
                  const s = stateOf(b);
                  const on = b.id === selected;
                  const name = `${b.title}, ${dates(b)}, ${s.label}`;
                  const cls = cn("absolute h-10 overflow-hidden rounded-md border px-1.5 text-left text-xs font-medium leading-4 text-foreground", TONE[s.state ?? "none"], on && "border-primary ring-1 ring-primary");
                  const style = { ...place(b), top: `${lanes[i] * 2.75 + 0.25}rem` };
                  const inside = <>{fill(b)}<span className="relative line-clamp-2">{b.title}</span></>;
                  return onSelect ? (
                    <button key={b.id} type="button" data-bar={b.id} aria-pressed={on} aria-label={name} title={name} onClick={() => onSelect(b.id)} className={cn(cls, FOCUS)} style={style}>{inside}</button>
                  ) : (
                    <span key={b.id} data-bar={b.id} title={name} className={cls} style={style}>{inside}</span>
                  );
                })}
              </div>
              {r.milestone && milestone(r.milestone)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
