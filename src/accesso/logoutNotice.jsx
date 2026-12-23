import { createRoot } from "react-dom/client";
import Button from "../atoms/Button.jsx";

// Some portals redirect immediately after local logout. The notice must also
// work outside the authenticated React tree and on the next login screen.
let notice;

export function showLogoutNotice(retry, pending = false) {
  if (typeof document === "undefined") return;
  if (!notice) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    notice = { host, root: createRoot(host) };
  }
  notice.root.render(
    <div
      role="alert"
      className="fixed inset-x-3 top-3 z-[10000] mx-auto flex max-w-lg flex-wrap items-center gap-3 rounded-lg border border-destructive bg-background p-4 text-sm text-foreground shadow-lg"
    >
      <p className="min-w-48 flex-1">
        Uscita da VUS COM non confermata. La sessione potrebbe essere ancora attiva su altri portali.
      </p>
      <Button disabled={pending} onClick={retry}>
        {pending ? "Uscita in corso…" : "Riprova l’uscita"}
      </Button>
    </div>,
  );
}

export function clearLogoutNotice() {
  if (!notice) return;
  notice.root.unmount();
  notice.host.remove();
  notice = undefined;
}
