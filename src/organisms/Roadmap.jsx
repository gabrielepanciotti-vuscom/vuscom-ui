import { useId, useRef } from "react";
import { ChevronLeft, ChevronRight, Diamond } from "lucide-react";
import Badge from "../atoms/Badge.jsx";
import { TESTO } from "../atoms/tones.js";
import { cn } from "../lib/cn.js";
import { STATE_WORDS } from "../lib/stateWords.js";
import { useLarghezza } from "../lib/useLarghezza.js";

/** Words a host app may translate (mutate once at startup). */
export const ROADMAP_LABELS = {
  today: "oggi",
  noDates: "senza date",
  since: "dal",
  until: "entro",
  before: "prima di questo periodo",
  after: "dopo questo periodo",
};

const DAY = 86_400_000;
const NARROW = 720; // px of the card: under this the names go above their track
const LABEL = 56; // px a week label needs
/** UTC, so no hour is lost at the clock change; null when missing or not a date. */
const time = (iso) => {
  const t = Date.parse(`${String(iso ?? "").slice(0, 10)}T00:00:00Z`);
  // a day that does not exist (30 February) would silently become another one
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== String(iso).slice(0, 10) ? null : t;
};
const DATE = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", timeZone: "UTC" });
const short = (t) => DATE.format(t);
/** First day and the end of the last one, or null when the stage cannot be drawn. */
const span = (b) => {
  const from = time(b.from);
  const to = time(b.to);
  return from === null || to === null || to < from ? null : { from, to: to + DAY };
};

/** Lane of each bar, so two that overlap in time never cover each other. */
export function barLanes(bars) {
  const ends = [];
  const lanes = bars.map(() => 0);
  bars
    .flatMap((b, i) => { const s = span(b); return s ? [{ i, ...s }] : []; })
    .sort((a, b) => a.from - b.from)
    .forEach((b) => {
      const free = ends.findIndex((end) => end <= b.from);
      const lane = free < 0 ? ends.length : free;
      ends[lane] = b.to;
      lanes[b.i] = lane;
    });
  return lanes;
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const TONE = { success: "border-success bg-success/20", info: "border-info bg-info/10", warning: "border-warning bg-warning/20", danger: "border-destructive bg-destructive/20", none: "border-border bg-muted" };
const stateOf = (b) => {
  const w = STATE_WORDS[b.state] ?? { label: b.state };
  return { label: b.stateLabel ?? w.label, state: w.state };
};

/** Work laid out in time: weeks across, one row per stage, or per project with several stages in it. */
export default function Roadmap({ from, weeks, today, rows, label, selected, onSelect, className, ...props }) {
  const uid = useId();
  const box = useRef(null);
  const width = useLarghezza(box, 0); // 0 until measured
  const narrow = width > 0 && width < NARROW;
  const GRID = narrow ? "grid grid-cols-1" : "grid grid-cols-[17rem_minmax(0,1fr)]";
  const track = (width || 972) - (narrow ? 0 : 272);
  const every = Math.max(1, Math.ceil((weeks * LABEL) / track)); // one week label out of so many
  const start = time(from) ?? time(today) ?? 0;
  const end = start + weeks * 7 * DAY;
  const x = (t) => Math.min(100, Math.max(0, ((t - start) / (end - start)) * 100));
  // no year for a day of the period or of the year it starts in
  const day = (t) => { const y = new Date(t).getUTCFullYear(); return (t >= start && t < end) || y === new Date(start).getUTCFullYear() ? short(t) : `${short(t)} ${y}`; };
  const dates = (b) => {
    const from = time(b.from);
    const to = time(b.to);
    if (from !== null && to !== null) return `${day(from)} – ${day(to)}`;
    if (from !== null) return `${ROADMAP_LABELS.since} ${day(from)}`;
    return to !== null ? `${ROADMAP_LABELS.until} ${day(to)}` : ROADMAP_LABELS.noDates;
  };
  const now = time(today);
  const nowSeen = now !== null && now >= start && now < end;
  const lines = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: weeks }, (_, i) => <span key={i} className="absolute inset-y-0 border-l border-border" style={{ left: `${(i / weeks) * 100}%` }} />)}
      {nowSeen && <span data-today="" className="absolute inset-y-0 w-0.5 bg-primary" style={{ left: `${x(now)}%` }} />}
    </div>
  );
  const place = (b) => {
    const s = span(b);
    if (!s) return undefined;
    const a = x(s.from);
    return { left: `calc(${a}% + 2px)`, width: `max(4px, calc(${x(s.to) - a}% - 4px))` };
  };
  const done = (b) => (b.state === "in_progress" && b.progress ? Math.min(100, Math.round(b.progress)) : 0);
  const fill = (b) => (done(b) ? <span aria-hidden className="absolute inset-y-0 left-0 bg-info/30" style={{ width: `${done(b)}%` }} /> : null);
  const seen = (b) => { const s = span(b); return !!s && s.to > start && s.from < end; };

  /** The days, and for a stage outside the period on which side it is. */
  const where = (b) => {
    const s = span(b);
    return !s || seen(b) ? dates(b) : `${dates(b)}, ${s.to <= start ? ROADMAP_LABELS.before : ROADMAP_LABELS.after}`;
  };

  const line = (b, project) => {
    const s = stateOf(b);
    const on = b.id === selected;
    const text = (
      <>
        <span className="min-w-0 flex-1">
          {project && <span className="block truncate text-xs text-muted-foreground">{project}</span>}
          <span className="block truncate text-sm font-medium text-foreground">{b.title}</span>
          <span className="block text-xs tabular-nums text-muted-foreground">{where(b)}{b.note && ` · ${b.note}`}{done(b) > 0 && <span className="sr-only">, {done(b)}%</span>}</span>
        </span>
        <Badge size="sm" tone={s.state}>{s.label}</Badge>
      </>
    );
    const cell = "flex min-h-12 w-full min-w-0 items-center gap-2 px-3 py-1.5 text-left";
    return (
      <div key={b.id} data-bar={b.id} className={cn(GRID, "relative border-t border-border", on && "bg-primary/5 shadow-[inset_3px_0_0_hsl(var(--primary))]")}>
        {/* the button covers the track too: the whole row answers */}
        {onSelect ? <button type="button" aria-pressed={on} onClick={() => onSelect(b.id)} className={cn(cell, "after:absolute after:inset-0 after:z-10", FOCUS)}>{text}</button> : <div className={cell}>{text}</div>}
        <div aria-hidden className={cn("relative", narrow && "h-8")}>
          {lines}
          {seen(b) && <span className={cn("absolute inset-y-2 overflow-hidden rounded border", TONE[s.state ?? "none"], on && "border-primary")} style={place(b)}>{fill(b)}</span>}
        </div>
      </div>
    );
  };

  const milestone = (m) => {
    const t = time(m.date);
    const out = t === null ? null : t < start ? "before" : t >= end ? "after" : null;
    const at = t === null ? 0 : x(t);
    const flip = at > 50; // the label stays on the side with more room, and wraps there
    const Sign = out === "before" ? ChevronLeft : out === "after" ? ChevronRight : Diamond;
    return (
      <div className={cn("relative flex py-1", flip && "justify-end")} style={flip ? { paddingRight: `${100 - at}%` } : { paddingLeft: `${at}%` }}>
        <span data-milestone={out ?? "in"} className={cn("flex min-w-0 items-start gap-1 rounded bg-card px-0.5 text-xs leading-5", flip && "flex-row-reverse", !out && t !== null && (flip ? at < 99 && "translate-x-1.5" : at > 1 && "-translate-x-1.5"))}>
          {t !== null && <Sign aria-hidden className={cn("mt-1 size-3 shrink-0", !out && "fill-current", m.late ? TESTO.danger : "text-foreground")} />}
          <span className={cn("min-w-0 break-words", m.late ? ["font-semibold", TESTO.danger] : "text-muted-foreground")}>{m.label}{out && <span className="sr-only">, {ROADMAP_LABELS[out]}</span>}</span>
        </span>
      </div>
    );
  };

  return (
    <div ref={box} role="group" aria-label={label} className={cn("min-w-0", className)} {...props}>
      <div aria-hidden className={GRID}>
        {!narrow && <span />}
        <div className="relative h-11 text-xs text-muted-foreground">
          {nowSeen && <span className={cn("absolute top-0.5 whitespace-nowrap px-1.5 font-semibold text-primary", x(now) > 70 && "-translate-x-full")} style={{ left: `${x(now)}%` }}>{ROADMAP_LABELS.today}, {short(now)}</span>}
          {Array.from({ length: weeks }, (_, i) => i % every === 0 && ((weeks - i) / weeks) * track >= LABEL && <span key={i} data-week="" className="absolute bottom-1 whitespace-nowrap pl-1.5 tabular-nums" style={{ left: `${(i / weeks) * 100}%` }}>{short(start + i * 7 * DAY)}</span>)}
        </div>
      </div>
      {rows.map((r, row) => {
        const one = r.bars.length === 1 && r.description == null && !r.color;
        const head = <div id={`${uid}-${row}`} className="min-w-0 px-3 py-2"><div className="flex items-start gap-2 text-sm font-semibold text-foreground">{r.color && <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />}<span className="min-w-0 break-words">{r.title}</span></div>{r.description != null && <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{r.description}</div>}</div>;
        // one stage, or a phone: every stage is a line of its own, so nothing scrolls sideways
        if (one || narrow)
          return (
            <div key={r.id} role={one ? undefined : "group"} aria-labelledby={one ? undefined : `${uid}-${row}`}>
              {!one && <div className="border-t border-border">{head}</div>}
              {r.bars.map((b) => line(b, one && r.title !== b.title ? r.title : undefined))}
              {r.milestone && <div className={cn(GRID, "border-t border-border")}>{!narrow && <span />}<div className="relative">{lines}{milestone(r.milestone)}</div></div>}
            </div>
          );
        const drawn = r.bars.filter(seen);
        const rest = r.bars.filter((b) => !seen(b)); // no dates, or outside the period: named under the track
        const lanes = barLanes(drawn);
        const nameOf = (b) => [b.title, where(b), b.note, done(b) ? `${done(b)}%` : null, stateOf(b).label].filter(Boolean).join(", ");
        return (
          <div key={r.id} role="group" aria-labelledby={`${uid}-${row}`} className={cn(GRID, "border-t border-border")}>
            {head}
            <div className="relative">
              {lines}
              {drawn.length > 0 && <div className="relative" style={{ height: `${Math.max(1, ...lanes.map((l) => l + 1)) * 2.75 + 0.25}rem` }}>
                {drawn.map((b, i) => {
                  const s = stateOf(b);
                  const on = b.id === selected;
                  const name = nameOf(b);
                  const cls = cn("absolute h-10 overflow-hidden rounded-md border px-1.5 text-left text-xs font-medium leading-4 text-foreground", TONE[s.state ?? "none"], on && "border-primary ring-1 ring-primary");
                  const style = { ...place(b), top: `${lanes[i] * 2.75 + 0.25}rem` };
                  const inside = <>{fill(b)}<span className="relative line-clamp-2">{b.title}</span></>;
                  return onSelect ? (
                    <button key={b.id} type="button" data-bar={b.id} aria-pressed={on} aria-label={name} title={name} onClick={() => onSelect(b.id)} className={cn(cls, FOCUS)} style={style}>{inside}</button>
                  ) : (
                    <span key={b.id} data-bar={b.id} role="img" aria-label={name} title={name} className={cls} style={style}>{inside}</span>
                  );
                })}
              </div>}
              {rest.length > 0 && (
                <div className="relative flex flex-wrap gap-1 px-1 py-1.5">
                  {rest.map((b) => {
                    const cls = cn("rounded border border-dashed border-border bg-card px-1.5 py-0.5 text-left text-xs text-foreground", b.id === selected && "border-primary ring-1 ring-primary");
                    const inside = <>{b.title} <span className="text-muted-foreground">{where(b)} · {stateOf(b).label}</span></>;
                    return onSelect ? <button key={b.id} type="button" data-bar={b.id} aria-pressed={b.id === selected} aria-label={nameOf(b)} onClick={() => onSelect(b.id)} className={cn(cls, "min-h-7 hover:bg-muted max-lg:min-h-11", FOCUS)}>{inside}</button> : <span key={b.id} data-bar={b.id} className={cls}>{inside}</span>;
                  })}
                </div>
              )}
              {r.milestone && milestone(r.milestone)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
