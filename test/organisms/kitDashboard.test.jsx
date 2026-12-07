import { fireEvent, render, screen } from "@testing-library/react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  KpiCard,
  MetricaPrincipale,
  Provenienza,
  RigaProblema,
  Section,
  VisteGrafico,
} from "../../src/index.js";

const NESSUNO = null; // store: nothing remembered between tests

test("Button risultato keeps both texts, rolls by classes (no JS)", () => {
  render(<Button risultato="310 forniture">Apri le uscite</Button>);
  const b = screen.getByRole("button", { name: /Apri le uscite.*310 forniture/ });
  expect(b).toHaveClass("group/risultato");
  expect(b.querySelector("[data-risultato]")).toHaveClass("motion-reduce:transition-none");
});

test("MetricaPrincipale: number, change with its comparison, measures, ⓘ", () => {
  render(
    <MetricaPrincipale
      label="Clienti attivi"
      valore="24.180"
      variazione={{ valore: "+0,8%", confronto: "vs fine ottobre", tono: "buono" }}
      resta="Saldo del mese +190"
      misure={[
        { label: "Gas", valore: "21.950" },
        { label: "Luce", valore: "5.870" },
        { label: "Forniture", valore: "30.140" },
      ]}
      provenienza={{ aggiornato: "oggi 08:30", fonte: "vista clienti attivi" }}
    />,
  );
  expect(screen.getByText("24.180")).toBeInTheDocument();
  expect(screen.getByText("+0,8% vs fine ottobre")).toBeInTheDocument();
  expect(screen.getAllByRole("definition")).toHaveLength(3);
  expect(screen.getByRole("button", { name: "Da dove viene il dato" })).toBeInTheDocument();
});

test("Provenienza opens on click, closes on Esc with focus back", () => {
  render(<Provenienza aggiornato="oggi 08:30" fonte="vista" interrogazione="select 1" />);
  const b = screen.getByRole("button", { name: "Da dove viene il dato" });
  fireEvent.click(b);
  expect(b).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("dialog")).toHaveTextContent("select 1");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(b).toHaveFocus();
});

test("RigaProblema: sentence, ready action with result, trace the cause", () => {
  const traccia = vi.fn();
  render(
    <RigaProblema
      messaggio="Le uscite luce sono sopra la media da ottobre."
      azione={{ label: "Apri le uscite", risultato: "310 forniture" }}
      onTraccia={traccia}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Traccia la causa" }));
  expect(traccia).toHaveBeenCalled();
  expect(screen.getByRole("group", { name: "Problema" })).toBeInTheDocument();
});

test("summary chips show only while folded, on Card and Section", () => {
  render(
    <>
      <Card store={NESSUNO}>
        <CardHeader title="Andamento forniture" actions={<span>selettore</span>} riassunto={[{ label: "gas 23.510" }]} />
        <CardContent>corpo</CardContent>
      </Card>
      <Section title="Entrate e uscite" store={NESSUNO} riassunto={[{ label: "entrati 640", attenzione: true }]}>
        sezione
      </Section>
    </>,
  );
  expect(screen.queryByText("gas 23.510")).toBeNull();
  expect(screen.getByText("selettore")).toBeInTheDocument();
  expect(screen.queryByText("entrati 640")).toBeNull();
  screen.getAllByRole("button", { name: /Comprimi/ }).forEach((b) => fireEvent.click(b));
  expect(screen.getByText("gas 23.510")).toBeInTheDocument();
  expect(screen.queryByText("selettore")).toBeNull();
  expect(screen.getByText("entrati 640")).toHaveClass("bg-destructive/15");
});

test("KpiCard with a chart: icon in the corner, chart beside the value, alert", () => {
  const Icona = (p) => <svg data-testid="icona" {...p} />;
  const { container } = render(
    <KpiCard label="Abbandono luce" value="4,1%" icon={Icona} attenzione grafico={<span data-testid="mini" />} store={NESSUNO} />,
  );
  expect(screen.getByTestId("mini")).toBeInTheDocument();
  expect(screen.getByTestId("icona")).toHaveClass("h-4");
  expect(container.firstChild).toHaveClass("border-destructive/40");
});

test("VisteGrafico switches views and keeps the choice in the hash", () => {
  window.location.hash = "";
  render(
    <VisteGrafico
      titolo="Uscite per mese"
      chiaveHash="uscite"
      viste={[
        { value: "colonne", label: "Colonne", render: () => <p>vista colonne</p> },
        { value: "tabella", label: "Tabella", render: () => <p>vista tabella</p> },
      ]}
    />,
  );
  expect(screen.getByText("vista colonne")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Tabella" }));
  expect(screen.getByText("vista tabella")).toBeInTheDocument();
  expect(window.location.hash).toBe("#uscite=tabella");
});
