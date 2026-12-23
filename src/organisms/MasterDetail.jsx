import { useLayoutEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "../lib/cn.js";
import Button from "../atoms/Button.jsx";

/**
 * List and detail side by side; below lg the detail takes the place of the list
 * when `open`, with `onBack` as the way back. The list is hidden, not removed:
 * scroll and filters survive. `columns` = grid columns from lg up, any CSS value.
 * Same name and props in Life's kit.
 */
export default function MasterDetail({
  list,
  detail,
  open,
  onBack,
  backLabel = "Torna alla lista",
  columns = "minmax(0,5fr) minmax(0,7fr)",
  className,
  style,
  ...props
}) {
  const indietro = useRef(null);
  const elenco = useRef(null);
  const origine = useRef(null);
  const eraAperto = useRef(open);
  // Opening hides the row that has focus: move it to «back», and return it on close.
  // From lg up «back» is not displayed, so focus() does nothing.
  useLayoutEffect(() => {
    if (eraAperto.current === open) return;
    eraAperto.current = open;
    if (open) {
      const da = document.activeElement;
      indietro.current?.focus();
      origine.current = document.activeElement === indietro.current ? da : null;
    } else if (origine.current instanceof HTMLElement) {
      origine.current.focus();
      origine.current = null;
    } else if (document.activeElement === indietro.current) {
      // it started open (a direct link): there is no row to go back to
      elenco.current?.focus();
    }
  }, [open]);
  return (
    <div
      {...props}
      className={cn(
        "grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[var(--master-detail-columns)]",
        className,
      )}
      style={{ "--master-detail-columns": columns, ...style }}
    >
      <div ref={elenco} tabIndex={-1} className={cn("min-h-0 min-w-0 focus:outline-none", open && "max-lg:hidden")}>{list}</div>
      <div className={cn("flex min-h-0 min-w-0 flex-col gap-2", !open && "max-lg:hidden")}>
        <Button
          ref={indietro}
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          className="self-start lg:hidden"
          onClick={onBack}
        >
          {backLabel}
        </Button>
        <div className="min-h-0 min-w-0 flex-1">{detail}</div>
      </div>
    </div>
  );
}
