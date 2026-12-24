import { Bug } from "lucide-react";
import Button from "../atoms/Button.jsx";
import IconButton from "../atoms/IconButton.jsx";
import { cn } from "../lib/cn.js";
import { useSegnalazioni } from "./contesto.js";

const ETICHETTA = "Segnala un problema";

/**
 * «Segnala un problema»: starts the crosshair. Three shapes: `riga` (a full
 * footer row of the sidebar, labelled), `compatto` (icon only) or a ghost
 * button with label. For `AppShell` pass `azioniSegnalazioni`, which picks
 * the row or the icon as the sidebar opens and collapses. Renders nothing
 * when reports are off for this portal (or outside a SegnalazioniProvider),
 * so it never shows a button that fails.
 */
export default function PulsanteSegnala({
  etichetta = ETICHETTA,
  compatto = false,
  riga = false,
  onApri,
  className,
}) {
  const { abilitato, apri, stato } = useSegnalazioni();
  if (!abilitato) return null;
  const avvia = () => {
    onApri?.();
    apri();
  };
  const occupato = stato !== "inattivo";
  if (compatto)
    return (
      <span data-segnala-ignora className="inline-flex">
        <IconButton
          icon={Bug}
          label={etichetta}
          title={etichetta}
          size="sm"
          onClick={avvia}
          disabled={occupato}
          className={className}
        />
      </span>
    );
  if (riga)
    return (
      <button
        type="button"
        data-segnala-ignora
        onClick={avvia}
        disabled={occupato}
        className={cn(
          "flex w-full items-center gap-2 rounded-md bg-muted/60 px-2 py-1.5 text-[11px] text-muted-foreground transition-colors enabled:hover:bg-muted enabled:hover:text-foreground disabled:cursor-not-allowed disabled:bg-transparent disabled:opacity-75",
          className,
        )}
      >
        <Bug className="h-3.5 w-3.5" aria-hidden />
        {etichetta}
      </button>
    );
  return (
    <span data-segnala-ignora className="inline-flex">
      <Button
        variant="ghost"
        size="sm"
        icon={Bug}
        onClick={avvia}
        disabled={occupato}
        className={className}
      >
        {etichetta}
      </Button>
    </span>
  );
}

/** `AppShell` `azioniSidebar`: a labelled row when open, the icon when collapsed. */
export function azioniSegnalazioni({ compressa, chiudiMenu, etichetta }) {
  // On a phone the open menu covers the page: nothing could be picked under it.
  return <PulsanteSegnala etichetta={etichetta} compatto={compressa} riga={!compressa} onApri={chiudiMenu} />;
}
