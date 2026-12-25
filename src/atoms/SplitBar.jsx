import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { PIENI } from "./tones.js";

// Chart tokens without the violet (5) and the red (4): red only says something is wrong.
// shortcut: six colours (five beside a warning part), then they repeat; past that group the small ones into «Altro».
const PARTI = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-7", "bg-chart-6", "bg-chart-8"];

/**
 * One total split into its parts: a single bar and the legend with the numbers.
 * `parts` [{ id?, label, value, tone? }]: `tone` (success, warning, danger, info, neutral) only when the part is a state;
 * `label` what is split (read out), `size` "sm" | "lg", `format` of the numbers. The numbers are always written:
 * the bar alone says nothing to whoever cannot tell the colours apart.
 */
export default function SplitBar({ parts = [], label, size = "sm", format = formatNumero, className, ...props }) {
  // chart-2 and the warning tone are the same amber: never both in one bar.
  const colors = parts.some((p) => p.tone === "warning") ? PARTI.filter((c) => c !== "bg-chart-2") : PARTI;
  const rows = parts.map((p, i) => ({ ...p, n: Math.max(0, Number(p.value) || 0), color: PIENI[p.tone] ?? colors[i % colors.length] }));
  const total = rows.reduce((s, p) => s + p.n, 0);
  return (
    <div className={cn("space-y-2", className)} {...props}>
      <div aria-hidden="true" className={cn("flex w-full gap-0.5 overflow-hidden rounded-full bg-muted", size === "lg" ? "h-4" : "h-2")}>
        {rows.map((p, i) => p.n > 0 && <span key={p.id ?? i} data-part className={cn("min-w-1", p.color)} style={{ flex: `${(p.n / total) * 100} 1 0%` }} />)}
      </div>
      <ul aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {rows.map((p, i) => (
          <li key={p.id ?? i} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-sm", p.color)} />
            {p.label} <b className="tabular-nums text-foreground">{p.value == null ? "—" : format(p.value)}</b>
            {total > 0 && p.value != null && <span className="tabular-nums">{Math.round((p.n / total) * 100)}%</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
