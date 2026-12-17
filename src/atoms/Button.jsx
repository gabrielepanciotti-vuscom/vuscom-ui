import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/cn.js";

const VARIANTI = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline:
    "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-xs",
  link: "text-primary underline-offset-4 hover:underline",
};
const TAGLIE = {
  sm: "h-8 max-sm:min-h-11 px-3 text-xs gap-1.5",
  md: "h-10 max-sm:min-h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export const buttonClasses = (variant = "primary", size = "md") =>
  cn(
    "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150",
    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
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

/**
 * `risultato`: what pressing it gets you; the label rolls to it on hover and
 * keyboard focus (both texts stay in the DOM, so the name carries both).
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
    ...props
  },
  ref,
) {
  const rotola = risultato !== undefined && risultato !== null;
  return (
    <button
      ref={ref}
      type={type}
      {...props}
      // After the spread on purpose: a caller's disabled={false} must never re-enable a loading button.
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        buttonClasses(variant, size),
        fullWidth && "w-full",
        rotola && "group/risultato",
        className,
      )}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden />
      )}
      {rotola ? <Rotolo risultato={risultato}>{children}</Rotolo> : children}
      {!loading && IconRight && <IconRight className="h-4 w-4" aria-hidden />}
    </button>
  );
});

export default Button;
