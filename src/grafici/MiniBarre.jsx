import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { TESTO } from "../atoms/tones.js";
import { useSuggerimentoDato } from "../molecules/SuggerimentoDato.jsx";

/**
 * A monthly flow under a tile's number (exits, churn, in/out), owner
 * 08/12/2026: one bar per period, the period name under each bar, the value of
 * the last one written above it, a dashed average with its value. Grey bars,
 * the alert colour only on `anomale` (indexes). Every bar shows its data on
 * hover, focus and tap. Plain HTML, so the width follows the card.
 * - `valori`, `etichette` (same length); `format` (default formatNumero);
 * - `media` { valore, label: "media 12 mesi", testo? }: the dashed line
 *   (`testo` = the value already written, e.g. "1,25%");
 * - `base`: bottom of the scale (default 0);
 * - `suggerimento(v, i)`: tooltip rows (default: period and value);
 * `titolo` is required: it says the values in words.
 */
export default function MiniBarre({
  valori = [],
  etichette = [],
  format = formatNumero,
  media,
  anomale = [],
  base = 0,
  suggerimento,
  titolo,
  className,
}) {
  const { segna, suggerimento: tip } = useSuggerimentoDato();
  const vs = valori.map((v) => Number(v) || 0);
  const max = Math.max(...vs, media?.valore ?? base, base + 1) * 1.05;
  const quota = (v) => Math.max(2, ((Math.max(v, base) - base) / (max - base)) * 100);
  const n = vs.length;
  const righe = suggerimento ?? ((v, i) => [etichette[i] ?? "", ["Valore", format(v)]]);
  return (
    <div role="group" aria-label={titolo} className={cn("w-full", className)}>
      <div className="relative mt-4 flex h-16 items-end gap-0.5">
        {vs.map((v, i) => {
          const fine = i === n - 1;
          const acceso = anomale.includes(i);
          const h = quota(v);
          return (
            <div key={i} className="relative flex h-full flex-1 items-end justify-center">
              <div
                {...segna(righe(v, i))}
                data-barra=""
                data-anomala={acceso ? "" : undefined}
                className={cn(
                  "w-3/5 cursor-pointer rounded-t-[4px] outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  acceso ? "bg-destructive" : "bg-muted-foreground opacity-75",
                )}
                style={{ height: `${h}%` }}
              />
              {fine && (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-x-0 whitespace-nowrap text-center text-xs font-semibold tabular-nums",
                    acceso ? TESTO.danger : "text-foreground",
                  )}
                  style={{ bottom: `calc(${h}% + 2px)` }}
                >
                  {format(v)}
                </span>
              )}
            </div>
          );
        })}
        {media && (
          <>
            <div
              aria-hidden
              data-media=""
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground opacity-60"
              style={{ bottom: `${quota(media.valore)}%` }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute left-0.5 whitespace-nowrap text-[10px] text-foreground"
              style={{ bottom: `calc(${quota(media.valore)}% + 2px)` }}
            >
              {media.label} {media.testo ?? format(media.valore)}
            </span>
          </>
        )}
      </div>
      {etichette.length > 0 && (
        <div className="mt-1 flex gap-0.5 text-[11px] text-muted-foreground" aria-hidden>
          {vs.map((_, i) => (
            <span key={i} className="flex-1 truncate text-center">
              {etichette[i]}
            </span>
          ))}
        </div>
      )}
      {tip}
    </div>
  );
}
