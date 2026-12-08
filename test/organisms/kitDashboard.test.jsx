import { fireEvent, render, screen } from "@testing-library/react";
import {
  Button,
  Card,
  ChipRiassunto,
  EntrateUscite,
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

test("KpiCard with a chart: chart under the value, comparison on the value line, no icon, alert", () => {
  const Icona = (p) => <svg data-testid="icona" {...p} />;
  const { container } = render(
    <KpiCard label="Abbandono luce" value="4,1%" hint="+2,8 punti vs ottobre" icon={Icona} attenzione grafico={<span data-testid="mini" />} store={NESSUNO} />,
  );
  const valore = screen.getByText("4,1%");
  expect(valore).toHaveClass("text-red-700");
  expect(valore.parentElement).toContainElement(screen.getByText("+2,8 punti vs ottobre"));
  expect(screen.getByTestId("mini").parentElement.previousElementSibling).toBe(valore.parentElement);
  expect(screen.queryByTestId("icona")).toBeNull();
  expect(container.firstChild).toHaveClass("border-destructive/40");
});

test("KpiCard with a chart that writes its own numbers: no value line, no «—»", () => {
  render(<KpiCard label="Gas e luce" grafico={<span data-testid="torta" />} store={NESSUNO} />);
  expect(screen.getByTestId("torta")).toBeInTheDocument();
  expect(screen.queryByText("—")).toBeNull();
});

test("EntrateUscite: arrow in green and out red, totals with thousands, breakdown by type", () => {
  const { container } = render(
    <EntrateUscite
      entrate={{ totale: 1642, voci: [{ label: "Voltura", valore: 84 }] }}
      uscite={{ totale: 452, voci: [{ label: "Disdetta", valore: 77 }] }}
    />,
  );
  expect(screen.getByText("1.642")).toBeInTheDocument();
  expect(screen.getByText("Voltura")).toBeInTheDocument();
  const icone = container.querySelectorAll("svg");
  expect(icone[0].getAttribute("class")).toContain("text-green-800");
  expect(icone[1].getAttribute("class")).toContain("text-red");
  expect(container.querySelector("dl")).toHaveClass("whitespace-nowrap");
});

test("KpiCard: dettaglio line under the value, chart at the bottom", () => {
  render(
    <KpiCard label="Clienti" value="24.180" dettaglio="gas 21.950 · luce 5.870" grafico={<span data-testid="g" />} store={NESSUNO} />,
  );
  expect(screen.getByText("gas 21.950 · luce 5.870")).toBeInTheDocument();
  expect(screen.getByTestId("g").parentElement).toHaveClass("mt-auto");
});

test("MetricaPrincipale with a second number: side by side where both fit, each with its change", () => {
  const largo = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ width: 800 });
  const { unmount } = render(
    <MetricaPrincipale
      label="Forniture attive"
      valore="30.140"
      variazione={{ valore: "+0,6%", confronto: "vs fine ottobre", tono: "buono" }}
      secondo={{
        label: "Saldo del mese",
        valore: "+190",
        variazione: { valore: "+85", confronto: "vs ottobre", tono: "attenzione" },
        resta: "entrate 640 · uscite 450",
      }}
      store={NESSUNO}
    />,
  );
  expect(screen.getByText("30.140")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Saldo del mese" })).toBeInTheDocument();
  expect(screen.getByText("+190")).toBeInTheDocument();
  expect(screen.getByText("+0,6% vs fine ottobre")).toBeInTheDocument();
  expect(screen.getByText("+85 vs ottobre")).toHaveClass("bg-destructive/15");
  expect(screen.getByText("entrate 640 · uscite 450").closest("[data-secondo]")).toHaveClass("border-l");
  unmount();
  largo.mockReturnValue({ width: 380 });
  render(
    <MetricaPrincipale label="F" valore="1" variazione={{ valore: "+1", confronto: "vs ottobre" }}
      secondo={{ label: "S", valore: "2", resta: "stretto" }} store={NESSUNO} />,
  );
  expect(screen.getByText("stretto").closest("[data-secondo]")).not.toHaveClass("border-l");
  largo.mockRestore();
});

test("gas/luce square before measures and summary chips; theme and preset carry the tokens", async () => {
  const { container } = render(
    <>
      <MetricaPrincipale label="F" valore="1" variazione={{ valore: "+1", confronto: "vs ottobre" }}
        misure={[{ label: "Clienti gas", valore: "2", tono: "gas" }]} store={NESSUNO} />
      <ChipRiassunto voci={[{ label: "luce 6.630", tono: "luce" }]} />
    </>,
  );
  expect(container.querySelector('[data-campione="gas"]')).toHaveClass("bg-gas");
  expect(container.querySelector('[data-campione="luce"]')).toHaveClass("bg-luce");
  const { readFileSync } = await import("node:fs");
  const css = readFileSync("src/theme/theme.css", "utf8");
  expect(css.match(/--gas:\s*25 95% 53%/g)).toHaveLength(2);
  expect(css.match(/--luce:\s*45 97% 58%/g)).toHaveLength(2);
  const preset = (await import("../../src/theme/preset.cjs")).default;
  expect(preset.theme.extend.colors.gas.DEFAULT).toContain("--gas");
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
