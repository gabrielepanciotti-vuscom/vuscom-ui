import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  Fragment,
  isValidElement,
  useContext,
  useId,
} from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import ChipRiassunto from "../molecules/ChipRiassunto.jsx";
import {
  CARD_COLLAPSE_LABELS,
  localCollapseStore,
  useCompatta,
  useStretto,
} from "../lib/compatta.js";

// Collapse state a Card shares with its header and title.
const CompattaContext = createContext(null);

/**
 * The fold button of a Card or Section: «Comprimi <titolo>» / «Espandi <titolo>»
 * (a sr-only verb + the title id), aria-expanded.
 */
export function CollapseToggle({ compatta, toggle, orientamento = "vertical", idTitolo }) {
  const idVerbo = useId();
  const Icona =
    orientamento === "vertical"
      ? ChevronDown
      : compatta
        ? ChevronRight
        : ChevronLeft;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!compatta}
      aria-labelledby={`${idVerbo} ${idTitolo}`}
      data-card-toggle=""
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span id={idVerbo} className="sr-only">
        {compatta ? CARD_COLLAPSE_LABELS.expand : CARD_COLLAPSE_LABELS.collapse}
      </span>
      <Icona
        aria-hidden
        className={cn(
          "h-4 w-4 transition-transform duration-150",
          orientamento === "vertical" && compatta && "-rotate-90",
        )}
      />
    </button>
  );
}

function contieneHeader(children) {
  return Children.toArray(children).some((c) => {
    if (!isValidElement(c)) return false;
    if (c.type === CardHeader) return true;
    return c.type === Fragment && contieneHeader(c.props.children);
  });
}

// Folded: only the headers stay. The same mapping runs open and folded, so the
// header keeps its key and the toggle keeps keyboard focus across a toggle.
function piega(children, compatta) {
  return Children.map(children, (c) => {
    if (isValidElement(c) && c.type === CardHeader) return c;
    if (isValidElement(c) && c.type === Fragment)
      return cloneElement(c, undefined, piega(c.props.children, compatta));
    return compatta ? null : c;
  });
}

/**
 * A card. Every card with a CardHeader folds (the header is what stays):
 * - `collapse`: "vertical" (default, the header row stays) | "horizontal"
 *   (a narrow strip with the title, for side panels);
 * - `notCollapsible`: the reason it must never fold (the only opt-out);
 * - `collapseId` (falls back to `id`): remembers the state per page;
 * - `defaultCollapsed`; controlled `collapsed` + `onCollapsedChange`;
 * - `store` {get,set}: where the state is remembered (null = nowhere).
 * Below lg a horizontal card starts folded, to its header row.
 */
export const Card = forwardRef(function Card(
  {
    className,
    interactive = false,
    collapse = "vertical",
    notCollapsible,
    collapseId,
    defaultCollapsed = false,
    collapsed,
    onCollapsedChange,
    store = localCollapseStore,
    children,
    ...props
  },
  ref,
) {
  const stretto = useStretto();
  const laterale = collapse === "horizontal";
  const orientamento = laterale && stretto ? "vertical" : collapse;
  const attiva = !notCollapsible && contieneHeader(children);
  const { compatta, toggle } = useCompatta({
    tipo: "card",
    id: collapseId ?? props.id,
    attiva,
    defaultCollapsed,
    collapsed,
    onCollapsedChange,
    store,
    forzaChiusa: laterale && stretto,
  });
  const idTitolo = useId();
  const ctx = attiva ? { compatta, toggle, orientamento, idTitolo } : null;
  return (
    <CompattaContext.Provider value={ctx}>
      <div
        ref={ref}
        {...props}
        data-collapsed={ctx ? String(compatta) : undefined}
        className={cn(
          "rounded-xl border bg-card text-card-foreground shadow-sm",
          interactive &&
            "transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40",
          className,
          // Important: a folded strip wins over a caller's width, responsive
          // ones (`lg:w-64`) included, which twMerge cannot drop.
          compatta && orientamento === "horizontal" && "!w-12 !flex-none",
        )}
      >
        {ctx ? piega(children, compatta) : children}
      </div>
    </CompattaContext.Provider>
  );
});

/**
 * `riassunto` = [{ label, attenzione? }]: chips shown only while folded, in place of `actions`.
 * `rail`: shown under the toggle of a horizontal strip, in place of the sideways title.
 */
export function CardHeader({
  title,
  description,
  actions,
  riassunto,
  rail,
  className,
  children,
}) {
  const c = useContext(CompattaContext);
  // A strip: the toggle on top, the title read sideways below it. Same tree as
  // open (only classes change), so the toggle keeps focus.
  const striscia = c?.compatta && c.orientamento === "horizontal";
  const chip = c?.compatta && !striscia && riassunto?.length > 0;
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 p-5 pb-0",
        c?.compatta && "pb-5",
        className,
        striscia && "flex-col-reverse items-center gap-2 px-1 py-3",
      )}
    >
      <div
        className={cn(
          "min-w-0 space-y-1",
          c && "flex-1",
          striscia && (rail ? "sr-only" : "[writing-mode:vertical-rl]"),
        )}
      >
        {title && <CardTitle>{title}</CardTitle>}
        {description && (
          <CardDescription className={cn(striscia && "hidden")}>
            {description}
          </CardDescription>
        )}
        {children}
      </div>
      {(actions || c || chip) && (
        <div className="flex shrink-0 items-center gap-2">
          {/* Folded with a summary: the chips take the place of the actions. */}
          {actions && !chip && (
            <div className={cn("flex items-center gap-2", striscia && "hidden")}>
              {actions}
            </div>
          )}
          {chip && <ChipRiassunto voci={riassunto} className="max-sm:hidden" />}
          {c && (
            <CollapseToggle
              compatta={c.compatta}
              toggle={c.toggle}
              orientamento={c.orientamento}
              idTitolo={c.idTitolo}
            />
          )}
        </div>
      )}
      {/* Last in the tree, so Tab reaches it after the toggle; the strip is column-reverse. */}
      {striscia && rail && (
        <div data-side-rail="" className="order-first flex flex-col items-center gap-1">
          {rail}
        </div>
      )}
    </div>
  );
}

export function CardTitle({ className, children, id, ...props }) {
  const c = useContext(CompattaContext);
  return (
    <h3
      {...props}
      id={id ?? c?.idTitolo}
      className={cn("text-base font-semibold leading-tight", className)}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p {...props} className={cn("text-sm text-muted-foreground", className)}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...props }) {
  return (
    <div {...props} className={cn("p-5", className)}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div
      {...props}
      className={cn("flex items-center gap-2 border-t p-4", className)}
    >
      {children}
    </div>
  );
}
