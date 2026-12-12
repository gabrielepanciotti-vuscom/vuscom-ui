import { useEffect, useId, useRef, useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Button from "../atoms/Button.jsx";
import IconButton from "../atoms/IconButton.jsx";
import Input from "../atoms/Input.jsx";

/**
 * Label / value row for settings pages, edited in place one row at a time:
 * Enter saves, Esc cancels. `onSave(value)` may return a promise; if it
 * rejects the editor stays open with what was typed.
 */
export default function InlineEditRow({
  label,
  value,
  onSave,
  suffix,
  type = "text",
  inputMode,
  errorText = "Non salvato, riprova.",
  className,
}) {
  const id = useId();
  const [bozza, setBozza] = useState(null);
  const [salvo, setSalvo] = useState(false);
  const [fallito, setFallito] = useState(false);
  const campo = useRef(null);
  const modifica = useRef(null);
  const tornaSu = useRef(false);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
    };
  }, []);
  // Focus follows the mode: into the field when it opens, back to «Modifica» when it closes.
  useEffect(() => {
    if (bozza !== null) campo.current?.focus();
    else if (tornaSu.current) modifica.current?.focus();
  }, [bozza === null]);

  const chiudi = () => {
    tornaSu.current = true;
    setFallito(false);
    setBozza(null);
  };

  const salva = () => {
    if (salvo) return;
    const v = bozza.trim();
    if (v === String(value ?? "")) return chiudi();
    setSalvo(true);
    setFallito(false);
    Promise.resolve()
      .then(() => onSave?.(v))
      .then(
        () => vivo.current && (setSalvo(false), chiudi()),
        () => vivo.current && (setSalvo(false), setFallito(true)),
      );
  };

  if (bozza === null) {
    return (
      <div className={cn("flex items-center justify-between gap-3 py-3", className)}>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs text-muted-foreground">{label}</span>
          <span className="truncate text-sm font-medium">
            {value}
            {suffix}
          </span>
        </div>
        <Button
          ref={modifica}
          variant="ghost"
          size="sm"
          icon={Pencil}
          aria-label={`Modifica ${label}`}
          onClick={() => setBozza(String(value ?? ""))}
          className="shrink-0"
        >
          Modifica
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-between gap-3 py-3", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <label htmlFor={id} className="text-xs text-muted-foreground">
          {label}
        </label>
        <Input
          ref={campo}
          id={id}
          type={type}
          inputMode={inputMode}
          value={bozza}
          disabled={salvo}
          invalid={fallito}
          aria-describedby={fallito ? `${id}-errore` : undefined}
          onChange={(e) => setBozza(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              salva();
            } else if (e.key === "Escape") {
              e.preventDefault();
              chiudi();
            }
          }}
        />
        {fallito && (
          <p id={`${id}-errore`} role="alert" className={cn("text-xs", TESTO.danger)}>
            {errorText}
          </p>
        )}
      </div>
      <div className="mt-5 flex shrink-0 gap-1 self-start">
        <IconButton icon={X} label="Annulla" disabled={salvo} onClick={chiudi} />
        <Button
          variant="primary"
          loading={salvo}
          icon={Check}
          aria-label="Salva"
          onClick={salva}
          className="w-10 gap-0 px-0"
        />
      </div>
    </div>
  );
}
