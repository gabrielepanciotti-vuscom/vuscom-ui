import Button from "../atoms/Button.jsx";
import { Avviso } from "./AlertStack.jsx";

/** A new version is published and the page may hold unsaved work: the person decides. */
export default function AvvisoVersione({ onReload, onLater }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex justify-center">
      <div className="pointer-events-auto w-full max-w-md rounded-xl bg-background shadow-lg">
        <Avviso tone="warning" title="È disponibile una nuova versione">
          <p>Salva le modifiche in corso, poi ricarica la pagina.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={onReload}>
              Ricarica ora
            </Button>
            <Button size="sm" variant="outline" onClick={onLater}>
              Più tardi
            </Button>
          </div>
        </Avviso>
      </div>
    </div>
  );
}
