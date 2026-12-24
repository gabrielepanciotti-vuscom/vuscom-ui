import { cn } from "../lib/cn.js";
import { PIENI } from "./tones.js";

/**
 * How much of something, on one line: a thin bar with its number.
 * `value` 0-100, `label` what is measured (read out), `state` (success, warning, danger, info) only when the number says a state,
 * `showValue={false}` when the number is already beside it. For work in progress use ProgressBar.
 */
export default function Meter({ value, label, state, showValue = true, className, ...props }) {
  const pct = Math.round(Math.min(100, Math.max(0, Number(value) || 0)));
  return (
    <span className={cn("inline-flex w-28 items-center gap-2", className)} {...props}>
      <span
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}%`}
        className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <span className={cn("block h-full rounded-full", PIENI[state ?? "primary"])} style={{ width: `${pct}%` }} />
      </span>
      {showValue && (
        <span aria-hidden="true" className="w-9 shrink-0 text-right text-xs tabular-nums text-foreground">
          {pct}%
        </span>
      )}
    </span>
  );
}
