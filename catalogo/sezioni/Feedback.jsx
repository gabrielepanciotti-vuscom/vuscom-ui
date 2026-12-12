import { useState } from "react";
import { Send } from "lucide-react";
import {
  Alert,
  AlertStack,
  Button,
  ConfirmDialog,
  Dialog,
  PageHeader,
  Section,
  useToast,
} from "../../src/index.js";

const TONI = ["info", "success", "warning", "danger"];
const AVVISI = [
  { id: 1, tone: "info", title: "Flussi di novembre in arrivo", body: "Le letture gas arrivano entro le 14:00." },
  { id: 2, tone: "success", title: "Import completato", body: "1.248 letture luce caricate." },
  { id: 3, tone: "warning", title: "12 POD senza lettura", body: "Mancano le letture di novembre." },
  { id: 4, tone: "danger", title: "Consumo anomalo", body: "PDR 00881200004521: quattro volte la media." },
];

export default function Feedback() {
  const { toast } = useToast();
  const [avvisi, setAvvisi] = useState(AVVISI);
  const [dlg, setDlg] = useState(false);
  const [conf, setConf] = useState(false);
  const [dng, setDng] = useState(false);
  return (
    <>
      <Section
        title="AlertStack"
        description="I messaggi della pagina, uno sotto l'altro, sfondo pastello per tono; ognuno si chiude."
      >
        <div className="max-w-2xl space-y-3">
          <AlertStack
            items={avvisi}
            onDismiss={(id) => setAvvisi((l) => l.filter((a) => a.id !== id))}
          />
          {avvisi.length < AVVISI.length && (
            <Button variant="ghost" size="sm" onClick={() => setAvvisi(AVVISI)}>
              Rimetti gli avvisi
            </Button>
          )}
        </div>
      </Section>
      <Section
        title="Alert (deprecato)"
        description="Stessa API di prima, stessa grafica della pila: per i messaggi nuovi si usa AlertStack."
      >
        <div className="space-y-3">
          {TONI.map((t) => (
            <Alert
              key={t}
              tone={t}
              title={`Alert ${t}`}
              onClose={t === "info" ? () => {} : undefined}
            >
              Messaggio di esempio per il tono {t}.
            </Alert>
          ))}
        </div>
      </Section>
      <Section title="Dialog, ConfirmDialog, Toast">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setDlg(true)}>
            Apri Dialog
          </Button>
          <Button variant="outline" onClick={() => setConf(true)}>
            ConfirmDialog
          </Button>
          <Button variant="destructive" onClick={() => setDng(true)}>
            Conferma con testo
          </Button>
          {TONI.map((t) => (
            <Button
              key={t}
              variant="secondary"
              onClick={() =>
                toast({ title: `Toast ${t}`, description: "Esempio", tone: t })
              }
            >
              Toast {t}
            </Button>
          ))}
        </div>
        <Dialog
          open={dlg}
          onClose={() => setDlg(false)}
          title="Dialog"
          description="Descrizione"
          icon={Send}
          footer={<Button onClick={() => setDlg(false)}>Chiudi</Button>}
        >
          Contenuto della finestra.
        </Dialog>
        <ConfirmDialog
          open={conf}
          onClose={() => setConf(false)}
          onConfirm={async () => {}}
          title="Confermi?"
        >
          L'azione parte solo dopo la conferma.
        </ConfirmDialog>
        <ConfirmDialog
          open={dng}
          onClose={() => setDng(false)}
          onConfirm={async () => {}}
          tone="danger"
          title="Eliminare?"
          confirmLabel="Elimina"
          requireText="ELIMINA"
        >
          Scrivi ELIMINA per proseguire.
        </ConfirmDialog>
      </Section>
      <Section title="PageHeader">
        <PageHeader
          title="Titolo pagina"
          description="Descrizione"
          help="Aiuto"
          actions={<Button size="sm">Azione</Button>}
        />
      </Section>
    </>
  );
}
