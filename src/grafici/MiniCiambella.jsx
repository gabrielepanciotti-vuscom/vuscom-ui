import { cn } from "../lib/cn.js";

const R = 18;
const C = 2 * Math.PI * R;

/**
 * A two-part ring for a tile's chart slot (life-private#522 #2): `quota` 0..1
 * drawn as the arc, the rest as the track. Pattern from 21st.dev 9377 (donut),
 * reduced to one share; `attenzione` puts the arc in the alert colour.
 * `titolo` is required: it says the share in words ("78% gas, 22% luce").
 */
export default function MiniCiambella({ quota, titolo, attenzione, className }) {
  const v = Math.min(1, Math.max(0, Number.isFinite(quota) ? quota : 0));
  return (
    <svg
      role="img"
      aria-label={titolo}
      viewBox="0 0 48 48"
      className={cn(
        "h-12 w-12 shrink-0",
        attenzione ? "text-destructive" : "text-primary",
        className,
      )}
    >
      <circle cx="24" cy="24" r={R} fill="none" strokeWidth="7" className="stroke-muted" />
      <circle
        cx="24"
        cy="24"
        r={R}
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeDasharray={`${(v * C).toFixed(2)} ${C.toFixed(2)}`}
        transform="rotate(-90 24 24)"
        data-arco=""
      />
    </svg>
  );
}
