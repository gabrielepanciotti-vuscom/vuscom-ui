import { useState } from "react";
import { Badge, Card, CardContent, CardGrid, CardHeader, DayMarkSign, DayTrack, DenseRow, FactList, Meter, Roadmap, STATE_WORDS, Section, SplitBar, StepChain, Timeline } from "../../src/index.js";

// Pieces the Plancia pages share, invented data. Also its own page: ?plancia (test/browser/plancia.mjs).
const DAY_ROWS = [
  { id: "import", title: "Import fatture", description: "ETL", color: "hsl(var(--info))", marks: [{ id: "a", at: 6.5, state: "failed", label: "06:30, non riuscito" }, { id: "b", at: 11.4, state: "in_progress", label: "11:24, in corso" }] },
  { id: "coda", title: "Coda di invio", description: "Posta", marks: [...Array.from({ length: 46 }, (_, i) => ({ id: `c${i}`, at: i / 4, state: "done", label: "riuscito" })), { id: "next", at: 11.75, state: "queued", label: "11:45, in programma" }] },
  { id: "posta", title: "Risposte alle richieste del portale clienti", description: "Posta", trailing: <Badge size="sm">Nuovo</Badge>, marks: [{ id: "p1", at: 8.1, state: "done", label: "08:06, riuscito" }, { id: "p2", at: 9.2, state: "done", label: "09:12, riuscito" }] },
  { id: "listino", title: "Listino del mese", description: "Offerte", marks: [], emptyText: "Parte solo a mano" },
];
const STEPS = [
  { id: "1", title: "Scarica i file", state: "done", executor: <Badge size="sm">Codice</Badge>, duration: "9 s", detail: "Riceve l’elenco del giorno, produce 12 file CSV." },
  { id: "2", title: "Scrive le righe nuove nella tabella delle fatture", state: "failed", executor: <Badge size="sm">Codice</Badge>, duration: "14 s", detail: "Il database non risponde dopo 3 tentativi. I passi dopo non sono partiti." },
  { id: "3", title: "Riassume il giro", state: "todo", stateLabel: "Non partito", trailing: <Badge size="sm">In arrivo</Badge>, executor: <Badge size="sm">LLM</Badge> },
];
const bar = (id, title, from, to, state, progress) => ({ id, title, from, to, state, progress });
const STAGES = [
  { id: "s1", title: "Analisi", bars: [{ ...bar("t1", "Analisi", "2026-11-30", "2026-12-08", "done"), note: "3 di 3 fatte" }] },
  { id: "s2", title: "Import", bars: [{ ...bar("t2", "Import dei file di tutti i fornitori", "2026-12-09", "2026-12-22", "in_progress", 60), note: "3 di 5 fatte" }] },
  { id: "s3", title: "Controlli", bars: [{ ...bar("t3", "Controlli", "2026-12-23", "2027-01-12", "todo"), note: "0 di 4 fatte" }], milestone: { date: "2027-01-10", label: "promesso 10 gen · previsto 12 gen", late: true } },
];
const PROJECTS = [
  { id: "p1", title: "ETL", color: "hsl(var(--info))", description: <Badge size="sm" tone="info">In corso</Badge>, bars: STAGES.map((s) => s.bars[0]).map((b) => ({ ...b, id: `p1-${b.id}` })), milestone: STAGES[2].milestone },
  { id: "p2", title: "Offerte", color: "hsl(var(--success))", description: <Badge size="sm">Da fare</Badge>, bars: [bar("p2-a", "Modello", "2026-12-14", "2026-12-28", "in_progress", 20), bar("p2-b", "Listini", "2026-12-21", "2027-01-08", "todo")] },
];
const WORK = [["Legge il formato CSV", "t2", "done"], ["Scarta i doppi", "t2", "in_progress"], ["Conta le righe", "t3", "todo"], ["Intervista", "t1", "done"]];

export default function Plancia() {
  const [day, setDay] = useState({ row: "import", mark: "a" });
  const [step, setStep] = useState("2");
  const [stage, setStage] = useState(null);
  const [project, setProject] = useState(null);
  const work = WORK.filter((w) => !stage || w[1] === stage);
  const pick = (id) => setStage(id === stage ? null : id);
  return (
    <Section id="plancia" title="Passi, ore del giorno, roadmap e card con dimensione">
      <CardGrid>
        <Card collapseId="day" defaultSize="wide" sizes={["large", "wide", "full"]} data-testid="day">
          <CardHeader title="Oggi, ora per ora" />
          <CardContent className="px-0">
            <DayTrack label="Servizi, ora per ora" rows={DAY_ROWS} now={11.5} selected={day} onSelect={(row, mark) => setDay({ row, mark })} />
            <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 border-t border-border px-3 pt-2 text-xs text-muted-foreground">
              {["done", "failed", "in_progress", "queued"].map((s) => <span key={s} className="inline-flex items-center gap-1.5"><DayMarkSign state={s} />{STATE_WORDS[s].label}</span>)}
            </p>
          </CardContent>
        </Card>
        <Card collapseId="steps" defaultSize="medium" data-testid="steps">
          <CardHeader title="Import fatture" />
          <CardContent><StepChain label="Passi di Import fatture" steps={STEPS} openId={step} onOpenChange={setStep} /></CardContent>
        </Card>
        <Card collapseId="time" defaultSize="wide" data-testid="stages">
          <CardHeader title="Nel tempo" />
          <CardContent className="px-0"><Roadmap label="Tappe di ETL" from="2026-11-30" weeks={8} today="2026-12-16" rows={STAGES} selected={stage} onSelect={pick} /></CardContent>
        </Card>
        <Card collapseId="work" defaultSize="medium" data-testid="work">
          <CardHeader title="Elenco" />
          <CardContent><ul className="m-0 list-none p-0">{work.map(([w, , s]) => <li key={w}><DenseRow label={w} meta={STATE_WORDS[s].label} /></li>)}</ul></CardContent>
        </Card>
        <Card collapseId="all" defaultSize="full" data-testid="projects">
          <CardHeader title="Tutti i progetti" />
          <CardContent className="px-0"><Roadmap label="Progetti" from="2026-11-30" weeks={8} today="2026-12-16" rows={PROJECTS} selected={project} onSelect={setProject} /></CardContent>
        </Card>
        <Card collapseId="facts" defaultSize="medium" data-testid="facts">
          <CardHeader title="Servizio" />
          <CardContent><FactList items={[{ id: "o", label: "Orario", value: "ogni 15 minuti" }, { id: "f", label: "File", value: "importazione-fatture-fornitori-dicembre-2026-definitivo.csv" }]} /></CardContent>
        </Card>
        <Card collapseId="meters" defaultSize="medium">
          <CardHeader title="Memoria libera" />
          <CardContent className="flex flex-col gap-3"><Meter label="Memoria libera di Server A" value={64} className="w-full" /><Meter label="Memoria libera di Server B" value={9} state="danger" className="w-full" /></CardContent>
        </Card>
        <Card collapseId="split" defaultSize="medium">
          <CardHeader title="Segnalazioni per stato" />
          <CardContent><SplitBar label="Segnalazioni per stato" size="lg" parts={[{ label: "In attesa", value: 12, tone: "warning" }, { label: "In lavorazione", value: 7, tone: "info" }, { label: "Concluse", value: 41, tone: "success" }]} /></CardContent>
        </Card>
        <Card collapseId="history" defaultSize="medium">
          <CardHeader title="Storico" />
          <CardContent><Timeline items={[{ id: "1", when: "oggi 07:00", title: "3 di 5 in regola", note: "Automatico", state: "warning" }, { id: "2", when: "ieri 16:40", title: "Persona B: nuovo ruolo", note: "Prima: nessun ruolo", state: "info" }]} /></CardContent>
        </Card>
      </CardGrid>
    </Section>
  );
}
