import {
  Campione,
  Card,
  CardContent,
  CardHeader,
  EntrateUscite,
  KpiCard,
  MetricaPrincipale,
  RigaProblema,
  Section,
  TabellaDati,
  VisteGrafico,
  formatNumero,
  useToast,
} from "../../src/index.js";
import {
  BandeAndamento,
  GraficoPeriodo,
  Imbuto,
  MiniBarre,
  MiniLinea,
  RighePerVoce,
  TortaQuote,
} from "../../src/grafici/index.js";

// Kit dashboard (life-private#522) with the invented numbers of the Cruscotto
// «Panoramica» mockup v9: nothing here is real data.
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const USCITE = [370, 350, 365, 368, 360, 355, 372, 368, 371, 410, 452, 470];
const MEDIA = { valore: 375, label: "media 12 mesi" };
const PERIODI = MESI.map((label, i) => ({ label, valore: USCITE[i], stima: i > 10 }));
const OGGI = { dopo: "nov", label: "oggi" };
const ANOMALIA = { da: "ott", testo: "da ottobre sopra la media" };
const PAROLE = { reale: "reale", stima: "stima", valore: "Uscite", scarto: "Rispetto alla media" };
const DI_CUI_LUCE = (p, i) => [["di cui energia elettrica", formatNumero(Math.round(p.valore * (i > 8 ? 0.686 : 0.3)))]];
const PER_TIPO = [
  { label: "Domestico", valori: [250, 240, 248, 255, 245, 240, 250, 248, 262, 270, 280, 285] },
  { label: "Business", valori: [80, 75, 80, 85, 78, 77, 80, 82, 88, 100, 128, 140], attenzione: true },
  { label: "Condomini e PA", valori: [40, 35, 37, 40, 37, 38, 42, 38, 40, 40, 44, 45] },
];
const TOTALE = [29020, 29110, 29180, 29260, 29350, 29440, 29530, 29640, 29750, 29860, 29960, 30140];
const GAS = [22700, 22760, 22810, 22870, 22930, 23000, 23060, 23140, 23220, 23300, 23380, 23510];
const BANDE = [
  { nome: "Totale", valori: TOTALE, tono: "primario" },
  { nome: "Gas", valori: GAS, tono: "gas" },
  { nome: "Energia elettrica", valori: TOTALE.map((n, k) => n - GAS[k]), tono: "luce" },
];
const DODICI_MESI = ["dic 2025", "gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov"];
const SEI_MESI = ["giu", "lug", "ago", "set", "ott", "nov"];
const BASE = [29440, 29530, 29640, 29750, 29860, 30140];
const pct = (n, d = 1) => `${n.toFixed(d).replace(".", ",")}%`;
const it = (n) => formatNumero(Math.round(n));

// Monthly rate (entries or exits over active supplies) with the tooltip split
// by commodity and by process, as in the mockup.
function tasso(nome, totali, luce, processi) {
  const valori = totali.map((n, i) => (n / BASE[i]) * 100);
  const righe = (v, i) => [
    `${nome}, ${SEI_MESI[i]}: ${pct(v)}`,
    ["Totale", it(totali[i])],
    ["Energia elettrica", it(luce[i])],
    ["Gas", it(totali[i] - luce[i])],
    "Per processo",
    ...processi.map(([k, q]) => [k, `${it(totali[i] * q)} · ${Math.round(q * 100)}%`]),
  ];
  return { valori, righe };
}
const ENTRATE = tasso("Entrate", [560, 590, 575, 600, 610, 642], [150, 160, 155, 165, 170, 180], [
  ["Cambio fornitore", 0.67],
  ["Nuova attivazione", 0.2],
  ["Voltura", 0.13],
]);
const ABBANDONO = tasso("Abbandono", [355, 372, 368, 371, 410, 452], [107, 112, 110, 111, 281, 310], [
  ["Cambio fornitore", 0.66],
  ["Disdetta", 0.17],
  ["Disattivazione su richiesta", 0.1],
  ["Risoluzione contrattuale", 0.07],
]);

export default function Cruscotto() {
  const { toast } = useToast();
  return (
    <Section title="Kit dashboard (Cruscotto, numeri inventati)" collapseId="catalogo-kit">
      <div className="space-y-5">
        <MetricaPrincipale
          label="Forniture attive"
          valore="30.140"
          variazione={{ valore: "+0,6%", confronto: "vs fine ottobre", tono: "buono" }}
          resta={
            <TortaQuote
              compatta
              parti={[
                { label: "gas", valore: 23510, tono: "gas" },
                { label: "EE", valore: 6630, tono: "luce" },
              ]}
              unita="forniture"
              titolo="Forniture: gas 23.510 (78%), energia elettrica 6.630 (22%)"
            />
          }
          secondo={{
            label: "Saldo del mese",
            valore: "+190",
            variazione: { valore: "+85", confronto: "vs ottobre", tono: "buono" },
            resta: (
              <EntrateUscite
                entrate={{
                  totale: 642,
                  voci: [
                    { label: "Cambio fornitore", valore: 430 },
                    { label: "Nuova attivazione", valore: 128 },
                    { label: "Voltura", valore: 84 },
                  ],
                }}
                uscite={{
                  totale: 452,
                  voci: [
                    { label: "Cambio fornitore", valore: 298 },
                    { label: "Disdetta", valore: 77 },
                    { label: "Disattivazione", valore: 45 },
                    { label: "Risoluzione contratto", valore: 32 },
                  ],
                }}
              />
            ),
          }}
          titoloGrafico="Forniture attive, ultimi 12 mesi: totale, gas ed energia elettrica"
          grafico={
            <BandeAndamento
              serie={BANDE}
              etichette={DODICI_MESI}
              prefisso="Forniture"
              titolo="Forniture attive negli ultimi 12 mesi: totale da 29.020 a 30.140, gas da 22.700 a 23.510, energia elettrica da 6.320 a 6.630"
            />
          }
          provenienza={{
            aggiornato: "oggi 08:30",
            fonte: "vista forniture attive, fine periodo",
            inclusi: "punti di fornitura gas ed energia elettrica attivi al 30/11; saldo = entrate − uscite del mese",
            interrogazione: "select count(*) from forniture\nwhere attiva_al('2026-11-30')",
          }}
        />

        <BandeAndamento
          serie={[{ nome: "Scaduto", valori: Array.from({ length: 30 }, (_, k) => (k > 11 && k < 15 ? null : 4200 + k * 35 - (k % 7) * 60)) }]}
          etichette={Array.from({ length: 30 }, (_, k) => `${String(k + 1).padStart(2, "0")}/11`)}
          vuoti={[{ da: 12, a: 14, nome: "nessun export" }]}
          altezza={120}
          titolo="Scaduto giorno per giorno a novembre; dal 13 al 15 manca l’export"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <KpiCard
            label="Clienti attivi"
            value="24.180"
            hint="+190 nel mese"
            dettaglio={
              <>
                <Campione tono="gas" />
                gas 21.950 · <Campione tono="luce" />
                energia elettrica 5.870
              </>
            }
            grafico={
              <MiniLinea
                valori={[23390, 23480, 23600, 23720, 23990, 24180]}
                etichette={SEI_MESI}
                nome="Clienti attivi"
                altezza={112}
                titolo="Clienti attivi da giugno a novembre: 23.390, 23.480, 23.600, 23.720, 23.990, 24.180"
              />
            }
          />
          <KpiCard
            label="Tasso di entrate"
            value="2,1%"
            hint="642 entrate a novembre"
            dettaglio={
              <>
                <Campione tono="luce" />
                energia elettrica 2,7% · <Campione tono="gas" />
                gas 2,0%
              </>
            }
            grafico={
              <MiniBarre
                valori={ENTRATE.valori}
                etichette={SEI_MESI}
                format={pct}
                media={{ valore: 1.95, label: "media 12 mesi", testo: "1,95%" }}
                suggerimento={ENTRATE.righe}
                titolo="Tasso di entrate da giugno a novembre: 1,9%, 2,0%, 1,9%, 2,0%, 2,0%, 2,1%; media 12 mesi 1,95%"
              />
            }
          />
          <KpiCard
            label="Abbandono"
            value="1,5%"
            attenzione
            hint="452 uscite a novembre"
            dettaglio={
              <>
                <Campione tono="luce" />
                energia elettrica <b className="text-red-700 dark:text-red-400">4,7%</b> · <Campione tono="gas" />
                gas 0,6%
              </>
            }
            grafico={
              <MiniBarre
                valori={ABBANDONO.valori}
                etichette={SEI_MESI}
                format={pct}
                media={{ valore: 1.25, label: "media 12 mesi", testo: "1,25%" }}
                anomale={ABBANDONO.valori.flatMap((v, i) => (v > 1.25 * 1.15 ? [i] : []))}
                suggerimento={ABBANDONO.righe}
                titolo="Abbandono da giugno a novembre: 1,2%, 1,3%, 1,2%, 1,2%, 1,4%, 1,5%; media 12 mesi 1,25%"
              />
            }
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
                  parole={PAROLE}
                  dettaglio={DI_CUI_LUCE}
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
              messaggio="Le uscite di energia elettrica sono sopra la media da ottobre:"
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
            riassunto={[{ label: "gas 23.510", tono: "gas" }, { label: "EE 6.630", tono: "luce" }, { label: "+0,6% nel mese" }]}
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
