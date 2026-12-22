/** Issue #15: the button name when a portal also collects improvement requests. The dialog is the released one. */
import { cloneElement, createContext, useContext, useMemo, useState } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Badge, Card, CardContent, CardHeader, DataTable, PageHeader, SegmentedControl, ToastProvider } from "@vuscom/ui";
import { PulsanteSegnala, SegnalazioniProvider } from "@vuscom/ui/segnalazioni";

const NAMES = { today: "Segnala un problema", proposal: "Segnala o proponi" };
const Choice = createContext(null);

// The report service answers here: the whole flow works, nothing leaves the page.
const answer = async (url) =>
  new Response(JSON.stringify(String(url).endsWith("/config") ? { abilitato: true } : { ticket_id: 128 }), {
    headers: { "Content-Type": "application/json" },
  });

/** The live layout: only the name on the report button changes. */
function Frame({ layout: Layout }) {
  const { version } = useContext(Choice);
  const etichetta = NAMES[version];
  return cloneElement(Layout(), {
    azioniSidebar: ({ compressa, chiudiMenu }) => (
      <PulsanteSegnala compatto={compressa} riga={!compressa} etichetta={etichetta} onApri={chiudiMenu} />
    ),
  });
}

function Page() {
  const { version, setVersion } = useContext(Choice);
  const rows = [
    { id: 1, cliente: "Cliente Esempio 1", stato: "Attivo", fornitura: "Energia elettrica" },
    { id: 2, cliente: "Cliente Esempio 2", stato: "Attivo", fornitura: "Gas" },
    { id: 3, cliente: "Cliente Esempio 3", stato: "In attesa", fornitura: "Energia elettrica" },
  ];
  return (
    <div className="space-y-6">
      <div id="version-switch" className="flex flex-wrap items-center gap-3 border-b pb-4">
        <Badge tone="warning">Esempio</Badge>
        <SegmentedControl
          aria-label="Nome del pulsante" value={version} onChange={setVersion}
          options={[{ value: "today", label: "Oggi" }, { value: "proposal", label: "Proposta" }]}
        />
      </div>
      <PageHeader title="Clienti" />
      <Card id="clienti-esempio">
        <CardHeader title="Elenco clienti" />
        <CardContent>
          <DataTable
            rowKey={(r) => r.id} rows={rows}
            columns={[
              { key: "cliente", header: "Cliente" },
              { key: "fornitura", header: "Fornitura" },
              { key: "stato", header: "Stato" },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function Providers({ children }) {
  const [version, setVersion] = useState("proposal");
  const choice = useMemo(() => ({ version, setVersion }), [version]);
  return (
    <Choice.Provider value={choice}>
      <ToastProvider>
        <MemoryRouter>
          <SegnalazioniProvider fetchImpl={answer}>
            <Routes>
              <Route element={<Frame layout={children.type} />}>
                <Route path="*" element={<Page />} />
              </Route>
            </Routes>
          </SegnalazioniProvider>
        </MemoryRouter>
      </ToastProvider>
    </Choice.Provider>
  );
}

// The routes above render the screen; the builder only needs a default export.
export default function SegnalaProponi() {
  return null;
}
