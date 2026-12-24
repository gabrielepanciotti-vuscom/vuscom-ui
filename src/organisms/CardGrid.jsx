import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, MoveDiagonal } from "lucide-react";
import IconButton from "../atoms/IconButton.jsx";
import { cn } from "../lib/cn.js";
import useFloatingList from "../molecules/useFloatingList.js";

const SPAN = {
  small: "lg:col-span-3",
  medium: "lg:col-span-4",
  large: "lg:col-span-6",
  wide: "lg:col-span-8",
  full: "lg:col-span-12",
};
export const CARD_SIZES = Object.keys(SPAN);

/** Labels a portal may translate (mutate once at startup). */
export const CARD_SIZE_LABELS = {
  title: "Dimensione",
  small: "Piccola",
  medium: "Media",
  large: "Grande",
  wide: "Larga",
  full: "Intera",
  share: { small: "un quarto", medium: "un terzo", large: "metà", wide: "due terzi", full: "tutta la riga" },
};

export const CardSizeContext = createContext(null);

const PREFISSO = "vuscom.card-size:";
const LARGHEZZA = 224; // px of the open menu

/** Size of a card: the `size` given, else the one remembered per page under `id`, else `initial`. Null without a size. */
export function useCardSize({ size, initial, sizes = CARD_SIZES, id, onChange }) {
  const [interno, setInterno] = useState(initial);
  const idTitolo = useId();
  const chiave = id ? `${PREFISSO}${typeof window === "undefined" ? "" : window.location.pathname}#${id}` : null;
  useEffect(() => {
    if (!initial || !chiave) return;
    try {
      const salvata = localStorage.getItem(chiave);
      // a size the card no longer allows falls back to its own
      setInterno(salvata && sizes.includes(salvata) ? salvata : initial);
    } catch {
      /* storage unavailable: just not remembered */
    }
    // `sizes` is usually written inline: only the key decides when to read again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiave, initial]);
  const ora = size ?? interno;
  if (!ora) return null;
  return {
    size: ora,
    sizes,
    idTitolo,
    className: SPAN[ora],
    choose: (next) => {
      if (size === undefined) {
        setInterno(next);
        try {
          if (chiave) localStorage.setItem(chiave, next);
        } catch {
          /* storage unavailable: just not remembered */
        }
      }
      onChange?.(next);
    },
  };
}

/** «Dimensione» in the header of a sized card. Not below lg: there every card takes the whole row. */
export function CardSizeMenu({ idTitolo }) {
  const s = useContext(CardSizeContext);
  const [open, setOpen] = useState(false);
  const bottone = useRef(null);
  const menu = useRef(null);
  const idVerbo = useId();
  const posto = useFloatingList(bottone, open);
  const aperto = open && posto !== null;
  const chiudi = () => {
    setOpen(false);
    bottone.current?.focus();
  };
  useEffect(() => {
    if (!aperto) return undefined;
    (menu.current?.querySelector('[aria-checked="true"]') ?? menu.current?.querySelector("button"))?.focus();
    const fuori = (e) => {
      if (!menu.current?.contains(e.target) && !bottone.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fuori);
    return () => document.removeEventListener("mousedown", fuori);
  }, [aperto]);
  if (!s || s.sizes.length < 2) return null;
  const onKeyDown = (e) => {
    const voci = [...menu.current.querySelectorAll("button")];
    const i = voci.indexOf(document.activeElement);
    const vai = { ArrowDown: i + 1, ArrowUp: i - 1 + voci.length, Home: 0, End: voci.length - 1 }[e.key];
    if (vai !== undefined) {
      e.preventDefault();
      voci[vai % voci.length].focus();
    } else if (e.key === "Escape") {
      // preventDefault tells an enclosing Dialog this Esc is already handled.
      e.preventDefault();
      chiudi();
    } else if (e.key === "Tab") chiudi();
  };
  return (
    <>
      <IconButton
        ref={bottone}
        icon={MoveDiagonal}
        size="sm"
        label={CARD_SIZE_LABELS.title}
        className="shrink-0 max-lg:hidden"
        data-card-size={s.size}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-labelledby={`${idVerbo} ${idTitolo ?? s.idTitolo}`}
        onClick={() => setOpen(!open)}
      />
      <span id={idVerbo} className="sr-only">{`${CARD_SIZE_LABELS.title} (${CARD_SIZE_LABELS[s.size]})`}</span>
      {aperto &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            tabIndex={-1}
            aria-label={CARD_SIZE_LABELS.title}
            onKeyDown={onKeyDown}
            onClick={(e) => e.stopPropagation()} // React bubbles it through the portal to the card
            style={{ ...posto, width: LARGHEZZA, left: Math.max(8, posto.left + posto.width - LARGHEZZA) }}
            className="z-[70] overflow-y-auto rounded-lg border bg-card py-1 text-sm text-foreground shadow-lg"
          >
            {s.sizes.map((k) => (
              <button
                key={k}
                type="button"
                role="menuitemradio"
                aria-checked={k === s.size}
                tabIndex={-1}
                onClick={() => {
                  s.choose(k);
                  chiudi();
                }}
                className="flex min-h-9 w-full items-center gap-2 px-3 text-left hover:bg-muted focus:bg-muted focus:outline-none"
              >
                <Check aria-hidden className={cn("h-4 w-4 shrink-0", k !== s.size && "invisible")} />
                {CARD_SIZE_LABELS[k]}
                <span className="ml-auto text-xs text-muted-foreground">{CARD_SIZE_LABELS.share[k]}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

/** Twelve columns from lg up for cards with a `size`; below, one card per row. */
export function CardGrid({ className, ...props }) {
  return <div {...props} className={cn("grid grid-cols-1 gap-4 lg:grid-cols-12", className)} />;
}
