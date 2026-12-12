import { useState } from "react";
import { Plus, Save, Search, Send, Trash2, Upload, Zap } from "lucide-react";
import {
  Badge,
  Button,
  IconButton,
  Kbd,
  ProgressBar,
  Section,
  Spinner,
  StatusDot,
  VediCome,
} from "../../src/index.js";

const VARIANTI = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
];
const TONI = ["neutral", "primary", "success", "warning", "danger", "info"];

const VISTE = [
  { key: "viewer", label: "Viewer", descrizione: "Sola lettura: elenco offerte, simulatore, tabelle" },
  { key: "manager", label: "Manager", descrizione: "Operativo: crea e modifica offerte, import" },
  { key: "admin", label: "Admin", descrizione: "Completo: anagrafiche, configurazione" },
];

function DemoVediCome() {
  const [attiva, setAttiva] = useState(null);
  return (
    <div className="flex justify-end">
      <VediCome
        viste={VISTE}
        attiva={attiva}
        onSeleziona={setAttiva}
        labelRipristino="Torna alla vista reale (Superadmin)"
        nota="Cambia solo ciò che vedi. I permessi reali sul server restano quelli di superadmin."
      />
    </div>
  );
}

const attesa = (ms) => new Promise((ok) => setTimeout(ok, ms));

function DemoEsito() {
  const [errore, setErrore] = useState("");
  const [pct, setPct] = useState(null);
  // The portal only passes the operation; here a fake import that knows its share.
  const importa = async () => {
    for (let p = 0; p <= 100; p += 5) {
      setPct(p);
      await attesa(150);
    }
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <Button
          icon={Save}
          className="min-w-36"
          onAction={() => attesa(1300)}
          actionLabels={{ pending: "Salvo…", success: "Salvato" }}
        >
          Salva
        </Button>
        <div className="flex flex-col gap-1.5">
          <Button
            variant="outline"
            icon={Send}
            className="min-w-52"
            onClick={() => setErrore("")}
            onAction={() => attesa(1300).then(() => Promise.reject(new Error()))}
            onActionError={() => setErrore("Distributore non raggiungibile.")}
            actionLabels={{ pending: "Invio…" }}
            resetAfter={2600}
          >
            Invia al distributore
          </Button>
          <p role="status" className="text-xs text-red-700 dark:text-red-400">
            {errore}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <Button
          icon={Upload}
          className="min-w-60"
          progress={pct ?? 0}
          onAction={importa}
          actionLabels={{ pending: "Import in corso", success: "1.248 letture importate" }}
          resetAfter={2200}
        >
          Importa letture
        </Button>
        <Button
          variant="outline"
          icon={Zap}
          className="min-w-60"
          progress
          onAction={() => attesa(3000)}
          actionLabels={{ pending: "Ricalcolo in corso", success: "Consumi ricalcolati" }}
          resetAfter={2200}
        >
          Ricalcola consumi
        </Button>
      </div>
    </div>
  );
}

export default function Azioni() {
  return (
    <>
      <Section title="VediCome" description="Selettore «Vedi come» della top bar (topbarRight di AppShell). Senza viste non si vede.">
        <DemoVediCome />
      </Section>
      <Section title="Button" description="Varianti, taglie e stati.">
        <div className="space-y-3">
          {["sm", "md", "lg"].map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-2">
              {VARIANTI.map((v) => (
                <Button key={v} variant={v} size={size}>
                  {v}
                </Button>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Button icon={Plus}>Con icona</Button>
            <Button loading>Caricamento</Button>
            <Button disabled>Disabilitato</Button>
            <IconButton icon={Trash2} label="Elimina" />
            <IconButton icon={Search} label="Cerca" variant="outline" />
          </div>
        </div>
      </Section>
      <Section
        title="Button con esito"
        description="onAction: attesa, poi esito o errore dentro il pulsante, poi torna com'era; niente toast. progress: linea sul bordo basso per le operazioni lunghe, con percentuale o senza."
      >
        <DemoEsito />
      </Section>
      <Section title="Badge, StatusDot, Kbd, Spinner">
        <div className="flex flex-wrap items-center gap-2">
          {TONI.map((t) => (
            <Badge key={t} tone={t} dot>
              {t}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {TONI.map((t) => (
            <StatusDot key={t} tone={t} label={t} pulse={t === "success"} />
          ))}
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </div>
      </Section>
      <Section title="ProgressBar">
        <div className="max-w-md space-y-3">
          <ProgressBar value={35} label="Avanzamento" showValue />
          <ProgressBar value={80} tone="success" aria-label="Pratiche completate" />
          <ProgressBar value={95} tone="danger" aria-label="Budget consumato" />
        </div>
      </Section>
    </>
  );
}
