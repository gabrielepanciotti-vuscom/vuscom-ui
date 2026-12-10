import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import Campione from "../atoms/Campione.jsx";
import { useSuggerimentoDato } from "../molecules/SuggerimentoDato.jsx";

const R = 46;
const FILL = { gas: "fill-gas", luce: "fill-luce" };
const percento = (q) => `${Math.round(q * 100)}%`;
const punto = (a) => `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;

/**
 * Shares side by side (gas/luce on supplies), owner 08/12/2026: the legend
 * first, the pie on its right (charts never sit left of the numbers). The
 * count is the big number, the share small under it («23.510» / «gas · 78%»);
 * `compatta` puts each part on one line with a small pie (hero metric). Gas
 * orange and luce yellow by `tono`, a part without it grey. Every slice shows
 * its data on hover, focus and tap.
 * `parti` [{ label, valore, tono? }], `unita` («forniture», tooltip row),
 * `titolo` required.
 */
export default function TortaQuote({ parti = [], unita, compatta = false, titolo, className }) {
  const { segna, suggerimento } = useSuggerimentoDato();
  const totale = parti.reduce((s, p) => s + Math.max(0, Number(p.valore) || 0), 0) || 1;
  let a0 = -Math.PI / 2;
  const fette = parti.map((p) => {
    const q = Math.max(0, Number(p.valore) || 0) / totale;
    const a1 = a0 + q * 2 * Math.PI;
    const d =
      q >= 0.9999
        ? `M50 ${50 - R} A${R} ${R} 0 1 1 49.99 ${50 - R} Z`
        : `M50 50 L${punto(a0)} A${R} ${R} 0 ${q > 0.5 ? 1 : 0} 1 ${punto(a1)} Z`;
    a0 = a1;
    return { ...p, q, d };
  });
  const titoloRiga = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <div className={cn("flex items-center", compatta ? "gap-2" : "justify-between gap-5", className)}>
      <ul className={cn("whitespace-nowrap text-sm", compatta ? "space-y-1" : "space-y-3")} aria-hidden>
        {fette.map((f) =>
          compatta ? (
            <li key={f.label}>
              <Campione tono={f.tono} />
              <b className="tabular-nums">{formatNumero(f.valore)}</b> {f.label}{" "}
              <span className="text-muted-foreground">· {percento(f.q)}</span>
            </li>
          ) : (
            <li key={f.label}>
              <b className="block text-2xl tabular-nums">{formatNumero(f.valore)}</b>
              <span className="text-muted-foreground">
                <Campione tono={f.tono} />
                {f.label} · {percento(f.q)}
              </span>
            </li>
          ),
        )}
      </ul>
      <svg
        role="group"
        aria-label={titolo}
        viewBox="0 0 100 100"
        className={cn("shrink-0 overflow-visible", compatta ? "h-12 w-12" : "h-28 w-28")}
      >
        {fette.map((f) => (
          <path
            key={f.label}
            {...segna([
              titoloRiga(f.label),
              [unita ? titoloRiga(unita) : "Valore", formatNumero(f.valore)],
              ["Quota", percento(f.q)],
            ])}
            d={f.d}
            strokeWidth="2"
            data-fetta={f.tono ?? ""}
            className={cn(
              "cursor-pointer stroke-card outline-hidden focus-visible:stroke-foreground",
              FILL[f.tono] ?? "fill-muted-foreground",
            )}
          />
        ))}
      </svg>
      {suggerimento}
    </div>
  );
}
