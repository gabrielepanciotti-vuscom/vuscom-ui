import { ArrowLeftRight, Plug, TriangleAlert } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  KpiCard,
  MetricaPrincipale,
  RigaProblema,
  Section,
  TabellaDati,
  VisteGrafico,
  useToast,
} from "../../src/index.js";
import {
  GraficoPeriodo,
  Imbuto,
  MiniBarre,
  MiniCiambella,
  RighePerVoce,
  Sparkline,
} from "../../src/grafici/index.js";

// Kit dashboard (life-private#522) with the invented numbers of the Cruscotto
// «Panoramica» mockup: nothing here is real data.
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const USCITE = [370, 350, 365, 368, 360, 355, 372, 368, 371, 410, 452, 470];
const MEDIA = { valore: 375, label: "media 12 mesi" };
const PERIODI = MESI.map((label, i) => ({ label, valore: USCITE[i], stima: i > 10 }));
const OGGI = { dopo: "nov", label: "oggi" };
const ANOMALIA = { da: "ott", testo: "da ottobre sopra la media" };
const PER_TIPO = [
  { label: "Domestico", valori: [250, 240, 248, 255, 245, 240, 250, 248, 262, 270, 280, 285] },
  { label: "Business", valori: [80, 75, 80, 85, 78, 77, 80, 82, 88, 100, 128, 140], attenzione: true },
  { label: "Condomini e PA", valori: [40, 35, 37, 40, 37, 38, 42, 38, 40, 40, 44, 45] },
];
const CLIENTI = [22900, 23010, 23080, 23150, 23260, 23390, 23480, 23600, 23720, 23860, 23990, 24180];

export default function Cruscotto() {
  const { toast } = useToast();
  return (
    <Section title="Kit dashboard (Cruscotto, numeri inventati)" collapseId="catalogo-kit">
      <div className="space-y-5">
        <MetricaPrincipale
          label="Clienti attivi"
          valore="24.180"
          variazione={{ valore: "+0,8%", confronto: "vs fine ottobre", tono: "buono" }}
          resta="Saldo del mese +190: entrati 640, usciti 450"
          misure={[
            { label: "Gas", valore: "21.950" },
            { label: "Luce", valore: "5.870" },
            { label: "Forniture", valore: "30.140" },
          ]}
          titoloGrafico="Andamento, ultimi 12 mesi"
          grafico={<Sparkline valori={CLIENTI} adatta altezza={112} titolo="Clienti attivi da 22.900 a 24.180 negli ultimi 12 mesi" />}
          provenienza={{
            aggiornato: "oggi 08:30",
            fonte: "vista clienti attivi, fine periodo",
            inclusi: "clienti con almeno una fornitura attiva al 30/11",
            interrogazione: "select count(distinct cliente_id)\nfrom forniture where attiva_al('2026-11-30')",
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <KpiCard
            label="Forniture attive"
            value="30.140"
            icon={Plug}
            hint="gas 23.510 · luce 6.630"
            grafico={<MiniCiambella quota={0.78} titolo="78% gas, 22% luce" />}
          />
          <KpiCard
            label="Saldo clienti"
            value="+190"
            icon={ArrowLeftRight}
            hint="vs ottobre +105"
            grafico={<MiniBarre valori={[60, 95, 40, 120, 85, 190]} titolo="Saldo mensile, ultimi 6 mesi" />}
          />
          <KpiCard
            label="Abbandono luce"
            value="4,1%"
            icon={TriangleAlert}
            attenzione
            hint="+2,8 punti vs ottobre · gas 1,9%"
            grafico={<MiniBarre valori={[1.2, 1.4, 1.1, 1.3, 1.3, 4.1]} evidenzia={5} titolo="Abbandono luce, ultimi 6 mesi, in salita" />}
          />
        </div>

        <VisteGrafico
          titolo="Uscite per mese"
          chiaveHash="uscite"
          riassunto={[{ label: "novembre 452" }, { label: "sopra la media", attenzione: true }]}
          viste={[
            {
              value: "colonne",
              label: "Colonne",
              render: () => (
                <GraficoPeriodo
                  periodi={PERIODI}
                  riferimento={MEDIA}
                  oggi={OGGI}
                  anomalia={ANOMALIA}
                  titolo="Uscite per mese, stima di dicembre; ottobre e novembre sopra la media di 375"
                />
              ),
            },
            {
              value: "tipo",
              label: "Per tipo di cliente",
              render: () => (
                <RighePerVoce voci={PER_TIPO} periodi={MESI} oggiIndice={10} titolo="Uscite per tipo di cliente; Business in salita da ottobre" />
              ),
            },
            {
              value: "tabella",
              label: "Tabella",
              render: () => (
                <div className="overflow-x-auto">
                  <TabellaDati
                    titolo="Uscite per mese"
                    intestazioneRiga="Mese"
                    colonne={["Uscite", "Media 12 mesi"]}
                    righe={PERIODI.map((p) => ({
                      label: p.stima ? `${p.label} (stima)` : p.label,
                      attenzione: !p.stima && p.valore > MEDIA.valore,
                      celle: [p.valore, MEDIA.valore],
                    }))}
                  />
                </div>
              ),
            },
          ]}
          sotto={
            <RigaProblema
              messaggio="Le uscite luce sono sopra la media da ottobre:"
              dettaglio="310 a novembre, 180 da un solo canale di vendita."
              azione={{
                label: "Apri le uscite di novembre",
                risultato: "310 forniture, per canale",
                onClick: () => toast({ title: "Demo: apre le uscite" }),
              }}
              onTraccia={() => toast({ title: "Demo: traccia la causa" })}
            />
          }
        />

        <Card defaultCollapsed>
          <CardHeader
            title="Andamento forniture"
            riassunto={[{ label: "gas 23.510" }, { label: "luce 6.630" }, { label: "+0,6% nel mese" }]}
          />
          <CardContent>Il grafico dell'andamento forniture.</CardContent>
        </Card>

        <Card>
          <CardHeader title="Dalla proposta all'attivazione" />
          <CardContent>
            <Imbuto
              titolo="Dalla proposta all'attivazione, novembre"
              passi={[
                { label: "Proposte inviate", valore: 1240 },
                { label: "Firmate", valore: 610, attenzione: true },
                { label: "Attivate", valore: 540 },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
