import { useState } from "react";
import { CheckCircle2, Clock, Mail, TriangleAlert } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DenseRow,
  KpiStrip,
  MasterDetail,
  STATE_WORDS,
  Section,
} from "../../src/index.js";

// Common pieces of a tool page, invented data. Also its own page: ?struttura (test/browser/structure.mjs).
const STATI = ["to_approve", "sent", "failed"];
const RIGHE = Array.from({ length: 30 }, (_, i) => ({
  id: `r${i}`,
  label: i === 2 ? "Conferma del formato del file delle letture mensili" : `Bozza ${i + 1}`,
  description: `ETL · oggi 11:${10 + i} · aspetta una risposta dalla persona che segue le letture`,
  state: STATI[i % 3],
}));
const ICONE = { to_approve: Clock, sent: CheckCircle2, failed: TriangleAlert };
const Tag = ({ s }) => (
  <Badge size="sm" tone={STATE_WORDS[s].state}>{STATE_WORDS[s].label}</Badge>
);

export default function Struttura() {
  const [filtro, setFiltro] = useState(null);
  const [scelta, setScelta] = useState(null);
  const righe = RIGHE.filter((r) => !filtro || r.state === filtro);
  const riga = RIGHE.find((r) => r.id === scelta) ?? RIGHE[0];
  return (
    <Section id="struttura" title="Struttura comune: numeri che filtrano, lista con dettaglio">
      <div className="space-y-4">
        <KpiStrip
          aria-label="Riepilogo bozze"
          items={[
            ...STATI.map((s) => ({
              id: s,
              label: STATE_WORDS[s].label,
              value: RIGHE.filter((r) => r.state === s).length,
              state: STATE_WORDS[s].state,
              icon: ICONE[s],
              active: filtro === s,
              onClick: () => setFiltro(filtro === s ? null : s),
            })),
            { id: "mese", label: "Ricevute nel mese", value: "1.204", icon: Mail },
            { id: "tempo", label: "Tempo medio", value: "4 min", note: "nel mese" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {["primary", "secondary", "outline", "ghost", "destructive"].map((v) => (
            <span key={v} className="flex gap-1">
              <Button size="sm" variant={v}>Salva</Button>
              <Button size="sm" variant={v} disabled data-testid={`off-${v}`}>Salva</Button>
            </span>
          ))}
        </div>
        <MasterDetail
          className="lg:h-[30rem]"
          open={scelta !== null}
          onBack={() => setScelta(null)}
          list={
            <Card fill store={null} data-testid="lista">
              <CardHeader title="Bozze" actions={<Button size="xs" variant="outline">Nuova bozza</Button>} />
              <CardContent>
                {righe.map((r) => (
                  <DenseRow
                    key={r.id}
                    status={<Tag s={r.state} />}
                    label={r.label}
                    description={r.description}
                    selected={r.id === riga.id}
                    onOpen={() => setScelta(r.id)}
                    actions={<Button size="xs" variant="ghost" aria-label={`Approva ${r.label}`}>Approva</Button>}
                  />
                ))}
              </CardContent>
            </Card>
          }
          detail={
            <Card fill store={null} data-testid="dettaglio">
              <CardHeader title={riga.label} />
              <CardContent>{riga.description}</CardContent>
            </Card>
          }
        />
        <div className="flex flex-wrap gap-1">
          {Object.keys(STATE_WORDS).map((s) => <Tag key={s} s={s} />)}
        </div>
        <Card store={null} className="w-56" data-testid="stretta">
          <CardHeader
            title="Riconciliazione amministrativa"
            actions={<><Button size="sm" variant="outline">Esporta</Button><Button size="sm">Aggiungi</Button></>}
          />
          <CardContent>Card stretta</CardContent>
        </Card>
      </div>
    </Section>
  );
}
