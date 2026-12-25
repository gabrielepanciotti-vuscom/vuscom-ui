import { useState } from "react";
import { Inbox, Users, Euro, Activity, ArrowRight } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataOra,
  DataTable,
  DenseRow,
  IconButton,
  InlineEditRow,
  StatusDot,
  TopScrollX,
  EmptyState,
  KpiCard,
  Pagination,
  Section,
  SidePanel,
  Skeleton,
  SkeletonCard,
  SkeletonText,
} from "../../src/index.js";

const RIGHE = [
  { id: 1, nome: "Alfa Srl", stato: "Attivo", lead: 1240 },
  { id: 2, nome: "Beta Spa", stato: "In pausa", lead: 310 },
  { id: 3, nome: "Gamma", stato: "Attivo", lead: 87 },
  { id: 4, nome: "Delta", stato: "Errore", lead: 0 },
  { id: 5, nome: "Epsilon", stato: "Attivo", lead: 5120 },
];
const SESSIONI = [
  { nome: "Madre Life", stato: "Attiva", tono: "success", quando: "2 min" },
  { nome: "Fatture energia elettrica, controllo di dicembre", stato: "In attesa", tono: "warning", quando: "18 min" },
  { nome: "Portale Progetti", stato: "Ferma", tono: "danger", quando: "ieri" },
];
const TONO = { Attivo: "success", "In pausa": "warning", Errore: "danger" };
const COLONNE = [
  { key: "nome", header: "Nome", sortable: true },
  {
    key: "stato",
    header: "Stato",
    cell: (r) => (
      <Badge tone={TONO[r.stato]} dot>
        {r.stato}
      </Badge>
    ),
  },
  { key: "lead", header: "Lead", align: "right", sortable: true },
];

const FORNITURE = [
  { id: 1, cliente: "Panificio Marrone Srl", cod: "IT001E48213907", consumo: 18400, ref: "Elisa Marrone" },
  { id: 2, cliente: "Officine Bianchi & Figli", cod: "00881200004521", consumo: 96200, ref: "Paolo Bianchi" },
  { id: 3, cliente: "Hotel Fonte Chiara", cod: "IT001E77120455", consumo: 142000, ref: "Marta Leoni" },
];
const COLONNE_FORNITURE = [
  { key: "cliente", header: "Cliente", editable: true },
  { key: "cod", header: "POD / PDR", className: "font-mono text-xs text-muted-foreground" },
  {
    key: "consumo",
    header: "Consumo annuo",
    align: "right",
    editable: true,
    editType: "number",
    cell: (r) => r.consumo.toLocaleString("it-IT"),
  },
  { key: "ref", header: "Referente", editable: true },
  {
    key: "azioni",
    header: "Azioni",
    srOnly: true,
    align: "right",
    cell: () => (
      <Button variant="ghost" size="sm">
        Apri scheda
      </Button>
    ),
  },
];
const attesa = (ms) => new Promise((ok) => setTimeout(ok, ms));

function DemoModifica() {
  const [righe, setRighe] = useState(FORNITURE);
  const [email, setEmail] = useState("avvisi.forniture@esempio.it");
  const [soglia, setSoglia] = useState("300");
  // The portal validates and saves; a throw keeps the old value and shows the reason.
  const salvaCella = async ({ row, key, value }) => {
    await attesa(450);
    let v = value;
    if (key === "consumo") {
      v = Number(value.replace(/\./g, "").replace(",", "."));
      if (value === "" || Number.isNaN(v) || v < 0) throw new Error("valore non valido");
    } else if (value === "") throw new Error("campo vuoto");
    setRighe((l) => l.map((r) => (r.id === row.id ? { ...r, [key]: v } : r)));
  };
  return (
    <>
      <DataTable
        columns={COLONNE_FORNITURE}
        rows={righe}
        rowKey={(r) => r.id}
        caption="Forniture: Cliente, Consumo annuo e Referente si modificano nella cella"
        onCellSave={salvaCella}
      />
      <div className="max-w-xl divide-y rounded-xl border bg-card px-4">
        <InlineEditRow
          label="Email avvisi"
          type="email"
          value={email}
          onSave={async (v) => {
            await attesa(600);
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) throw new Error();
            setEmail(v);
          }}
        />
        <InlineEditRow
          label="Soglia consumo anomalo"
          value={soglia}
          suffix=" % della media"
          inputMode="numeric"
          onSave={setSoglia}
        />
      </div>
    </>
  );
}

export default function Dati() {
  const [page, setPage] = useState(1);
  return (
    <>
      <Section title="KpiCard">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Lead"
            value={12480}
            segnala={{ tipo: "kpi", id: "kpi_lead", nome: "Lead" }}
            icon={Users}
            delta={{ value: 12, label: "vs ieri" }}
          />
          <KpiCard
            label="Ricavi"
            value="€ 4.2k"
            icon={Euro}
            tone="success"
            hint="Mese corrente"
          />
          <KpiCard
            label="Errori"
            value={3}
            icon={Activity}
            tone="danger"
            delta={{ value: -2 }}
            help="Errori ultime 24h"
          />
          <KpiCard label="Caricamento" value={0} loading />
        </div>
      </Section>
      <Section title="DataTable e Pagination">
        <DataTable
          columns={COLONNE}
          rows={RIGHE}
          rowKey={(r) => r.id}
          caption="Esempio"
        />
        <Pagination
          page={page}
          pageSize={5}
          total={23}
          onPageChange={setPage}
        />
        <DataTable columns={COLONNE} rows={[]} rowKey={(r) => r.id} caption="Vuota" />
        <p className="text-sm text-muted-foreground">
          TopScrollX (barra anche in alto, nella tabella stretta compare solo se deborda) e DataOra:
        </p>
        <TopScrollX>
          <table className="text-sm" style={{ minWidth: 1400 }}>
            <tbody>
              <tr>
                <td className="px-3 py-2.5"><DataOra value="2026-03-05T14:07:00" /></td>
                <td className="px-3 py-2.5"><DataOra value="2026-03-05T14:07:00" soloData /></td>
                <td className="px-3 py-2.5"><DataOra value={null} /></td>
              </tr>
            </tbody>
          </table>
        </TopScrollX>
        <DataTable
          columns={COLONNE}
          rows={[]}
          rowKey={(r) => r.id}
          loading
          caption="In caricamento"
        />
      </Section>
      <Section
        title="Modifica nella tabella e InlineEditRow"
        description="Un solo pulsante «Modifica tabella» sblocca le celle delle colonne dichiarate; «Fine» le richiude. Per le impostazioni, righe etichetta e valore (prova un'email senza @)."
      >
        <DemoModifica />
      </Section>
      <Section title="Card, EmptyState, Skeleton">
        <div className="grid gap-4 md:grid-cols-2">
          <Card interactive>
            <CardHeader title="Card" description="Titolo e descrizione" />
            <CardContent>Contenuto della card.</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Composta</CardTitle>
              <CardDescription>Parti libere</CardDescription>
            </CardHeader>
            <CardContent>
              <SkeletonText lines={3} />
            </CardContent>
          </Card>
          <Card>
            <EmptyState
              icon={Inbox}
              title="Nessun elemento"
              description="Non c'è ancora nulla da mostrare."
              action={<Button size="sm">Crea</Button>}
            />
          </Card>
          <SkeletonCard />
          <Skeleton className="h-10 w-48" />
        </div>
      </Section>
      <Section id="sidepanel" title="SidePanel">
        <div className="flex flex-col gap-4 lg:flex-row">
          <SidePanel id="filtri-demo" title="Filtri" className="lg:w-64">
            <SkeletonText lines={4} />
          </SidePanel>
          <Card id="risultati-demo" className="min-w-0 flex-1">
            <CardHeader title="Risultati" />
            <CardContent>Contenuto accanto al pannello.</CardContent>
          </Card>
          <SidePanel id="dettaglio-demo" title="Dettaglio della pratica" side="right" className="lg:w-64">
            <SkeletonText lines={4} />
          </SidePanel>
        </div>
      </Section>
      <Section id="denso" title="Pannello fisso, striscia a icone, righe dense">
        <div className="flex flex-col gap-4 lg:flex-row">
          <SidePanel
            id="sessioni-demo"
            title="Sessioni"
            className="lg:w-72"
            sticky
            rail={SESSIONI.map((s) => (
              <IconButton key={s.nome} size="sm" label={s.nome} icon={Activity} />
            ))}
          >
            {SESSIONI.map((s, i) => (
              <DenseRow
                key={s.nome}
                selected={i === 0}
                onOpen={() => {}}
                status={<StatusDot tone={s.tono} label={s.stato} />}
                label={s.nome}
                meta={s.quando}
                actions={<IconButton size="xs" label={`Apri ${s.nome}`} icon={ArrowRight} />}
              />
            ))}
          </SidePanel>
          <Card id="coda-demo" className="min-w-0 flex-1">
            <CardHeader title="Coda" />
            <CardContent>
              {SESSIONI.map((s) => (
                <DenseRow
                  key={s.nome}
                  label={s.nome}
                  meta={<Badge size="sm" tone={s.tono}>{s.stato}</Badge>}
                  actions={<Button size="xs" variant="outline">Apri</Button>}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}
