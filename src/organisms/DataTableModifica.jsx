import { useEffect, useRef, useState } from "react";
import { Check, Pencil } from "lucide-react";
import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Button from "../atoms/Button.jsx";

/** The one switch of the table: locked by default, «Modifica tabella» unlocks the cells. */
export function BarraModifica({ attiva, onToggle, esito }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b px-3 py-2">
      <p
        role="status"
        aria-live="polite"
        className={cn("min-h-4 text-xs", esito?.errore ? TESTO.danger : "text-muted-foreground")}
      >
        {esito?.testo ?? (attiva ? "Clic o Invio modifica, Tab e frecce spostano, Esc annulla." : "")}
      </p>
      <Button
        size="sm"
        variant={attiva ? "primary" : "outline"}
        icon={attiva ? Check : Pencil}
        aria-pressed={attiva}
        onClick={onToggle}
        className="shrink-0"
      >
        {attiva ? "Fine" : "Modifica tabella"}
      </Button>
    </div>
  );
}

/**
 * Spreadsheet-style cell (behaviour of the Life kit EditableCell): click, Enter
 * or F2 edit, typing replaces, Enter saves and goes down, Tab saves and goes
 * sideways, Esc cancels, arrows move between editable cells. Inert until
 * `attiva`. `onSave(value)` may return a promise; a rejection keeps the old value.
 */
export function CellaModificabile({
  attiva,
  riga,
  col,
  valore,
  etichetta,
  numerico,
  className,
  onSave,
  onEsito,
  children,
  ...resto
}) {
  const [bozza, setBozza] = useState(null);
  const [fase, setFase] = useState(null); // { nome: "salvo" | "salvato", testo }
  const td = useRef(null);
  // Enter and Tab unmount the input, which also fires blur: commit once.
  const chiuso = useRef(true);
  const vivo = useRef(true);
  const timer = useRef(null);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const attuale = String(valore ?? "");

  const muovi = (dr, dc) => {
    const corpo = td.current.closest("tbody");
    let prossima;
    if (dc) {
      // Sideways moves skip the columns that are not editable.
      const celle = [...corpo.querySelectorAll(`[data-riga="${riga}"][data-col]`)];
      prossima = celle[celle.indexOf(td.current) + dc];
    } else {
      prossima = corpo.querySelector(`[data-riga="${riga + dr}"][data-col="${col}"]`);
    }
    (prossima ?? td.current).focus();
  };

  const apri = (testo) => {
    if (!attiva || fase?.nome === "salvo" || bozza !== null) return;
    chiuso.current = false;
    setBozza(testo ?? attuale);
  };

  const salva = (v) => {
    setFase({ nome: "salvo", testo: v });
    onEsito?.("Salvo…");
    Promise.resolve()
      .then(() => onSave(v))
      .then(
        () => {
          if (!vivo.current) return;
          setFase({ nome: "salvato" });
          onEsito?.(`Salvato: ${etichetta}.`);
          timer.current = setTimeout(() => setFase(null), 1200);
        },
        (err) => {
          if (!vivo.current) return;
          setFase(null);
          onEsito?.(err?.message ? `Non salvato: ${err.message}` : "Non salvato, riprova.", true);
        },
      );
  };

  const conferma = (dr, dc, sposta) => {
    if (chiuso.current) return;
    chiuso.current = true;
    const v = bozza.trim();
    setBozza(null);
    if (v !== attuale) salva(v);
    if (sposta) muovi(dr, dc);
  };

  const tastoCella = (e) => {
    if (!attiva || bozza !== null || e.target !== e.currentTarget) return;
    const freccia = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (freccia) {
      e.preventDefault();
      muovi(freccia[0], freccia[1]);
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      e.stopPropagation(); // not a row click
      apri();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      apri(e.key);
    }
  };

  const tastoCampo = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      conferma(1, 0, true);
    } else if (e.key === "Tab") {
      e.preventDefault();
      conferma(0, e.shiftKey ? -1 : 1, true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      chiuso.current = true;
      setBozza(null);
      td.current.focus();
      onEsito?.("Modifica annullata.");
    }
  };

  return (
    <td
      {...resto}
      ref={td}
      tabIndex={attiva ? 0 : undefined}
      data-riga={riga}
      data-col={col}
      data-no-row-click={attiva ? "" : undefined}
      aria-busy={fase?.nome === "salvo" || undefined}
      onClick={() => apri()}
      onKeyDown={tastoCella}
      className={cn(
        className,
        "transition-colors duration-500",
        attiva &&
          "cursor-cell focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-inset focus:ring-ring",
        bozza !== null && "!p-0 ring-2 ring-inset ring-ring",
        fase?.nome === "salvo" && "opacity-60",
        fase?.nome === "salvato" && "bg-success/20",
      )}
    >
      {bozza !== null ? (
        <input
          autoFocus
          aria-label={etichetta}
          value={bozza}
          inputMode={numerico ? "numeric" : undefined}
          onChange={(e) => setBozza(e.target.value)}
          onBlur={() => conferma(0, 0, false)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={tastoCampo}
          className={cn(
            "h-full w-full min-w-24 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:outline-none",
            numerico && "text-right tabular-nums",
          )}
        />
      ) : fase?.nome === "salvo" ? (
        fase.testo
      ) : (
        children
      )}
    </td>
  );
}
