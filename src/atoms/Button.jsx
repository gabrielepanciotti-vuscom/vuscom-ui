import { forwardRef } from "react";
import { Check, Loader2, XCircle } from "lucide-react";
import { cn } from "../lib/cn.js";
import useAsyncAction from "../lib/useAsyncAction.js";

const VARIANTI = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline:
    "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground disabled:bg-transparent disabled:opacity-75",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
  link: "text-primary underline-offset-4 hover:underline disabled:bg-transparent disabled:opacity-75",
};
const TAGLIE = {
  // dense rows only (24px, the WCAG 2.2 target minimum), phones included
  xs: "h-6 px-2 text-xs gap-1",
  sm: "h-8 max-sm:min-h-11 px-3 text-xs gap-1.5",
  md: "h-10 max-sm:min-h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export const buttonClasses = (variant = "primary", size = "md") =>
  cn(
    "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "active:scale-[0.98] disabled:pointer-events-none disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
    VARIANTI[variant],
    TAGLIE[size],
  );

// Text roll, pattern from 21st.dev 10416 (Text Roll) and Life's Button `result`:
// the label slides up and what pressing it gets you slides in, on hover and on
// keyboard focus; with reduced motion the swap happens without movement.
const ROTOLO =
  "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none";

function Rotolo({ risultato, children }) {
  return (
    <span className="relative inline-grid overflow-hidden">
      <span
        className={cn(
          ROTOLO,
          "group-hover/risultato:-translate-y-full group-hover/risultato:opacity-0 group-focus-visible/risultato:-translate-y-full group-focus-visible/risultato:opacity-0",
        )}
      >
        {children}
      </span>
      <span
        data-risultato=""
        className={cn(
          ROTOLO,
          "translate-y-full opacity-0 group-hover/risultato:translate-y-0 group-hover/risultato:opacity-100 group-focus-visible/risultato:translate-y-0 group-focus-visible/risultato:opacity-100",
        )}
      >
        {risultato}
      </span>
    </span>
  );
}

const ETICHETTE = { success: "Fatto", error: "Riprova" };
// The outcome takes over any variant for a moment, then the button is itself again.
const ESITO = {
  success: "!border-transparent !bg-success !text-success-foreground",
  error: "!border-transparent !bg-destructive !text-destructive-foreground",
};
const ICONA_ESITO = { success: Check, error: XCircle };
const niente = () => {};

// Line on the bottom edge for long operations: a share when known, a sweep when not.
function Avanzamento({ valore }) {
  const noto = typeof valore === "number";
  const pct = noto ? Math.round(Math.min(100, Math.max(0, valore))) : undefined;
  return (
    <>
      {noto && (
        <span className="min-w-8 font-mono text-xs tabular-nums opacity-70">
          {pct}%
        </span>
      )}
      <span
        role="progressbar"
        aria-label="Avanzamento"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="absolute inset-x-0 bottom-0 h-[3px] overflow-hidden"
      >
        {noto ? (
          <span
            className="absolute inset-0 origin-left bg-current transition-transform duration-150 ease-linear"
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        ) : (
          <span className="absolute inset-y-0 w-1/3 animate-indet bg-current" />
        )}
      </span>
    </>
  );
}

/**
 * `risultato`: what pressing it gets you; the label rolls to it on hover and
 * keyboard focus (both texts stay in the DOM, so the name carries both).
 *
 * `onAction`: the operation; if it returns a promise the button waits, then
 * shows the outcome in itself (`actionLabels` `{ pending, success, error }`,
 * `resetAfter` ms) and goes back to idle. No toast needed. A rejection also
 * reaches `onActionError`.
 *
 * `progress`: a number 0–100 or `true` (unknown) draws a line on the bottom
 * edge; with `onAction` only while it runs, alone for as long as it is set.
 */
const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    icon: Icon,
    iconRight: IconRight,
    fullWidth,
    className,
    children,
    type = "button",
    disabled,
    risultato,
    onAction,
    actionLabels,
    resetAfter,
    onActionError,
    progress,
    onClick,
    ...props
  },
  ref,
) {
  const ciclo = useAsyncAction({
    action: onAction ?? niente,
    resetAfter,
    onError: onActionError,
  });
  const stato = onAction ? ciclo.status : "idle";
  const etichette = { ...ETICHETTE, ...actionLabels };
  const haProgress = progress !== undefined && progress !== null && progress !== false;
  const barra = haProgress && (onAction ? stato === "pending" : true);
  const occupato = loading || stato === "pending" || barra;
  const rotola = risultato !== undefined && risultato !== null && stato === "idle" && !occupato;
  const IconaEsito = ICONA_ESITO[stato];
  const testo =
    stato === "pending" ? (etichette.pending ?? children) : (etichette[stato] ?? children);
  return (
    <button
      ref={ref}
      type={type}
      {...props}
      // After the spread on purpose: a caller's disabled={false} must never re-enable a loading button.
      disabled={disabled || occupato}
      aria-busy={occupato || undefined}
      data-state={onAction ? stato : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (onAction && !e.defaultPrevented) ciclo.run();
      }}
      className={cn(
        buttonClasses(variant, size),
        fullWidth && "w-full",
        rotola && "group/risultato",
        barra && "relative overflow-hidden",
        ESITO[stato],
        className,
      )}
    >
      {barra ? null : occupato ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : IconaEsito ? (
        <IconaEsito className="h-4 w-4 animate-fade-in" aria-hidden />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden />
      )}
      {rotola ? (
        <Rotolo risultato={risultato}>{children}</Rotolo>
      ) : onAction ? (
        // Live region present from the start, so the outcome is announced.
        <span aria-live="polite">{testo}</span>
      ) : (
        children
      )}
      {barra && <Avanzamento valore={progress} />}
      {!occupato && stato === "idle" && IconRight && (
        <IconRight className="h-4 w-4" aria-hidden />
      )}
    </button>
  );
});

export default Button;
