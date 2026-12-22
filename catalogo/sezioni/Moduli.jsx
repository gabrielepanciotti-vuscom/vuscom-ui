import { useState } from "react";
import { Search } from "lucide-react";
import {
  Button,
  Checkbox,
  Field,
  FileDrop,
  InfoTip,
  Input,
  SegmentedControl,
  Section,
  Select,
  SessionComposer,
  Tabs,
  useTabIds,
  Textarea,
  Toggle,
  Tooltip,
} from "../../src/index.js";

const OPZIONI = [
  { value: "a", label: "Prima opzione" },
  { value: "b", label: "Seconda opzione" },
  { value: "c", label: "Disabilitata", disabled: true },
];

export default function Moduli() {
  const [message, setMessage] = useState("");
  const [sel, setSel] = useState("a");
  const [vuota, setVuota] = useState(null);
  const [on, setOn] = useState(true);
  const [chk, setChk] = useState(true);
  const [tab, setTab] = useState("uno");
  const ids = useTabIds();
  const [seg, setSeg] = useState("m");
  return (
    <>
      <Section
        title="Campi"
        description="Field mette l'etichetta dentro il campo: sale con il fuoco, con un valore o con la compilazione automatica. labelPosition=&quot;above&quot; la tiene sopra."
      >
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <Field label="Nome" hint="Come compare nel portale" required>
            <Input placeholder="Mario Rossi" />
          </Field>
          <Field label="Con errore" error="Campo obbligatorio">
            <Input invalid />
          </Field>
          <Field label="Con icona">
            <Input icon={Search} placeholder="Cerca…" />
          </Field>
          <Field label="Note">
            <Textarea placeholder="Scrivi qui" />
          </Field>
          <Field label="Fornitura" hint="Etichetta dentro anche nel menu">
            <Select value={vuota} onChange={setVuota} options={OPZIONI} allowClear />
          </Field>
          <Field label="Etichetta sopra" labelPosition="above">
            <Input placeholder="labelPosition=&quot;above&quot;" />
          </Field>
          <Select
            value={sel}
            onChange={setSel}
            options={OPZIONI}
            aria-label="Select"
            allowClear
          />
          <Select
            value={null}
            onChange={() => {}}
            options={OPZIONI}
            aria-label="Vuota"
          />
          <Select
            value="a"
            onChange={() => {}}
            options={OPZIONI}
            disabled
            aria-label="Disabilitata"
          />
        </div>
      </Section>
      <Section title="Messaggio alla sessione" description="Prova locale. Invio va a capo. La scorciatoia simula la consegna e svuota il campo.">
        <SessionComposer value={message} onChange={setMessage} onSend={() => setMessage("")} />
      </Section>
      <Section title="Caricamento file">
        <div className="grid max-w-3xl gap-4 md:grid-cols-2">
          <FileDrop
            accept=".pdf,image/*"
            maxSize={5 * 1048576}
            multiple
            hint="PDF o immagini, max 5 MB"
            onFiles={() => {}}
          />
          <FileDrop loading onFiles={() => {}} />
          <FileDrop disabled onFiles={() => {}} />
          <FileDrop error="Caricamento non riuscito" onFiles={() => {}} />
        </div>
      </Section>
      <Section title="Controlli">
        <div className="flex flex-wrap items-start gap-8">
          <Toggle
            checked={on}
            onChange={setOn}
            label="Toggle"
            description="Con descrizione"
          />
          <Toggle
            checked={false}
            onChange={() => {}}
            label="Disabilitato"
            disabled
          />
          <Checkbox checked={chk} onChange={setChk} label="Checkbox" />
          <Checkbox indeterminate onChange={() => {}} label="Indeterminata" />
          <SegmentedControl
            value={seg}
            onChange={setSeg}
            aria-label="Densità"
            options={[
              { value: "s", label: "S" },
              { value: "m", label: "M" },
              { value: "l", label: "L" },
            ]}
          />
          <Tooltip content="Suggerimento">
            <Button variant="outline">Passa sopra</Button>
          </Tooltip>
          <InfoTip>Testo di aiuto contestuale.</InfoTip>
        </div>
      </Section>
      <Section title="Tabs">
        <Tabs
          value={tab}
          onChange={setTab}
          aria-label="Esempio"
          idPrefix={ids.prefix}
          items={[
            { id: "uno", label: "Uno" },
            { id: "due", label: "Due" },
            { id: "tre", label: "Tre" },
          ]}
        />
        <div
          role="tabpanel"
          id={ids.panel(tab)}
          aria-labelledby={ids.tab(tab)}
          className="pt-3 text-sm text-muted-foreground"
        >
          Contenuto della scheda «{tab}».
        </div>
      </Section>
    </>
  );
}
