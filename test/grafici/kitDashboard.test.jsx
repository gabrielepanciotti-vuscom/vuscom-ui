import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

vi.mock("chart.js", () => {
  class Chart {
    static register() {}
  }
  const x = {};
  return { Chart, BarController: x, BarElement: x, CategoryScale: x, LinearScale: x, Legend: x, Tooltip: x };
});

const { BandeAndamento, Imbuto, MiniBarre, MiniCiambella, MiniLinea, RighePerVoce, Sparkline, TortaQuote } = await import(
  "../../src/grafici/index.js"
);

test("MiniCiambella draws the share as an arc, named in words", () => {
  const { container } = render(<MiniCiambella quota={0.78} titolo="78% gas, 22% luce" />);
  expect(screen.getByRole("img", { name: "78% gas, 22% luce" })).toBeInTheDocument();
  const arco = container.querySelector("[data-arco]");
  const [pieno, giro] = arco.getAttribute("stroke-dasharray").split(" ").map(Number);
  expect(pieno / giro).toBeCloseTo(0.78, 2);
  expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,6}\b/i);
});

test("MiniBarre: grey bars, red only on the anomaly, period under each, last value and dashed average written", () => {
  const { container } = render(
    <MiniBarre
      valori={[1.2, 1.4, 4.7]}
      etichette={["set", "ott", "nov"]}
      format={(n) => `${String(n).replace(".", ",")}%`}
      media={{ valore: 1.6, label: "media 12 mesi" }}
      anomale={[2]}
      titolo="Abbandono"
    />,
  );
  expect(screen.getByRole("group", { name: "Abbandono" })).toBeInTheDocument();
  ["set", "ott", "nov"].forEach((m) => expect(screen.getByText(m)).toBeInTheDocument());
  expect(screen.getByText("4,7%")).toHaveClass("text-red-700");
  expect(screen.getByText("media 12 mesi 1,6%")).toBeInTheDocument();
  expect(container.querySelector("[data-media]")).toHaveClass("border-dashed");
  const barre = container.querySelectorAll("[data-barra]");
  expect(barre[0]).toHaveClass("bg-muted-foreground", "opacity-75");
  expect(barre[2]).toHaveClass("bg-destructive");
  expect(container.querySelectorAll("[data-anomala]")).toHaveLength(1);
  expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,6}\b/i);
});

test("MiniBarre: every bar is a tab stop that shows its rows on focus, tap and hover, Esc closes", () => {
  const righe = (v, i) => [`Abbandono, ${["set", "ott"][i]}`, ["Uscite totali", "86"], "Per processo", ["Disdetta", "15 · 17%"]];
  render(<MiniBarre valori={[1, 2]} etichette={["set", "ott"]} suggerimento={righe} titolo="A" />);
  const barra = screen.getByRole("img", { name: /Abbandono, ott/ });
  expect(barra).toHaveAttribute("tabindex", "0");
  fireEvent.focus(barra);
  const tip = screen.getByRole("tooltip");
  expect(tip).toHaveTextContent("Abbandono, ott");
  expect(tip).toHaveTextContent("Per processo");
  expect(tip).toHaveTextContent("Disdetta15 · 17%");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.pointerDown(barra, { clientX: 10, clientY: 10 });
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("MiniLinea: a point per period, every period named, current value at the end, tooltip on a point", () => {
  const { container } = render(
    <MiniLinea valori={[23390, 23480, 24180]} etichette={["set", "ott", "nov"]} nome="Clienti attivi" titolo="Clienti" />,
  );
  expect(screen.getByRole("group", { name: "Clienti" })).toBeInTheDocument();
  expect(container.querySelectorAll("circle")).toHaveLength(3);
  ["set", "ott", "nov"].forEach((m) => expect(screen.getByText(m)).toBeInTheDocument());
  expect(screen.getByText("24.180")).toBeInTheDocument();
  expect(container.querySelector("polyline")).toHaveClass("stroke-primary");
  fireEvent.focus(screen.getByRole("img", { name: /Clienti attivi, nov/ }));
  expect(screen.getByRole("tooltip")).toHaveTextContent("Rispetto al periodo prima+700");
});

test("TortaQuote: count big, share small under it, pie on the right of the legend", () => {
  const { container } = render(
    <TortaQuote
      parti={[{ label: "gas", valore: 23510, tono: "gas" }, { label: "luce", valore: 6630, tono: "luce" }]}
      unita="forniture"
      titolo="Forniture: gas 78%, luce 22%"
    />,
  );
  expect(screen.getByRole("group", { name: "Forniture: gas 78%, luce 22%" })).toBeInTheDocument();
  expect(container.querySelector('[data-fetta="gas"]')).toHaveClass("fill-gas");
  expect(container.querySelector('[data-fetta="luce"]')).toHaveClass("fill-luce");
  expect(screen.getByText("23.510")).toHaveClass("text-2xl");
  expect(screen.getByText("6.630")).toBeInTheDocument();
  expect(screen.getByText(/gas · 78%/)).toBeInTheDocument();
  const legenda = container.querySelector("ul");
  expect(legenda.nextElementSibling.tagName).toBe("svg");
  expect(container.querySelector('[data-campione="luce"]')).toHaveClass("bg-luce");
  fireEvent.focus(screen.getByRole("img", { name: /^Gas/ }));
  expect(screen.getByRole("tooltip")).toHaveTextContent("Forniture23.510");
});

test("TortaQuote compatta: one line per part, small pie", () => {
  const { container } = render(
    <TortaQuote compatta parti={[{ label: "gas", valore: 23510, tono: "gas" }, { label: "luce", valore: 6630, tono: "luce" }]} titolo="T" />,
  );
  expect(container.querySelector("li")).toHaveTextContent("23.510 gas · 78%");
  expect(container.querySelector("svg")).toHaveClass("h-12");
});

test("BandeAndamento: one band per series in its colour, current values at the end, periods once", () => {
  const { container } = render(
    <BandeAndamento
      serie={[
        { nome: "Totale", valori: [29020, 30140], tono: "primario" },
        { nome: "Gas", valori: [22700, 23510], tono: "gas" },
        { nome: "Luce", valori: [6320, 6630], tono: "luce" },
      ]}
      etichette={["ott", "nov"]}
      prefisso="Forniture"
      titolo="Forniture attive"
    />,
  );
  expect(screen.getByRole("group", { name: "Forniture attive" })).toBeInTheDocument();
  expect(container.querySelector('[data-banda="gas"] polyline')).toHaveClass("stroke-gas");
  expect(container.querySelector('[data-banda="luce"] polyline')).toHaveClass("stroke-luce");
  ["30.140", "23.510", "6.630"].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
  expect(screen.getAllByText("nov")).toHaveLength(1);
  fireEvent.focus(screen.getByRole("img", { name: /Forniture luce, nov/ }));
  expect(screen.getByRole("tooltip")).toHaveTextContent("Rispetto al periodo prima+310");
});

test("BandeAndamento: a period without data breaks the line and is named; many labels are thinned", () => {
  const { container } = render(
    <BandeAndamento
      serie={[{ nome: "Totale", valori: Array.from({ length: 30 }, (_, k) => (k === 10 ? null : k + 1)) }]}
      etichette={Array.from({ length: 30 }, (_, k) => `${String(k + 1).padStart(2, "0")}/11`)}
      vuoti={[{ da: 10, a: 10, nome: "nessun export" }]}
      titolo="Credito"
    />,
  );
  const lines = [...container.querySelectorAll("polyline")].map((l) => l.getAttribute("points"));
  expect(lines).toHaveLength(2);
  expect(lines.join()).not.toMatch(/NaN|null/);
  expect(container.querySelectorAll("circle")).toHaveLength(29);
  expect(screen.getByText("nessun export")).toBeInTheDocument();
  // The point after the gap has nothing to be compared with.
  fireEvent.focus(screen.getByRole("img", { name: /12\/11/ }));
  expect(screen.getByRole("tooltip")).not.toHaveTextContent("Rispetto");
  expect(screen.getAllByText(/^\d\d\/11$/).length).toBeLessThan(12);
});

test("only one tooltip on the page: opening one closes the other chart's", () => {
  render(
    <>
      <MiniBarre valori={[1, 2]} etichette={["a", "b"]} titolo="X" />
      <MiniLinea valori={[1, 2]} etichette={["c", "d"]} titolo="Y" />
    </>,
  );
  fireEvent.pointerDown(screen.getByRole("img", { name: /^b/ }), { clientX: 1, clientY: 1 });
  fireEvent.focus(screen.getByRole("img", { name: /^d/ }));
  expect(screen.getAllByRole("tooltip")).toHaveLength(1);
  expect(screen.getByRole("tooltip")).toHaveTextContent("d");
});

test("RighePerVoce: one focusable row per item, last value written, alert on the flagged one", () => {
  const { container } = render(
    <RighePerVoce
      titolo="Uscite per tipo"
      periodi={["gen", "feb", "mar"]}
      voci={[
        { label: "Domestico", valori: [250, 240, 248] },
        { label: "Business", valori: [80, 100, 140], attenzione: true },
      ]}
    />,
  );
  const righe = screen.getAllByRole("img");
  expect(righe).toHaveLength(2);
  righe.forEach((r) => expect(r).toHaveAttribute("tabindex", "0"));
  expect(screen.getByText("140")).toBeInTheDocument();
  expect(container.querySelectorAll("[data-attenzione]")).toHaveLength(1);
});

test("Imbuto writes every drop and the overall conversion", () => {
  render(
    <Imbuto
      titolo="Dalla proposta al contratto"
      passi={[
        { label: "Proposte", valore: 1000 },
        { label: "Firmate", valore: 400, attenzione: true },
        { label: "Attivate", valore: 300 },
      ]}
    />,
  );
  expect(screen.getByText(/calo −600 \(60%\)/)).toBeInTheDocument();
  expect(screen.getByText("Conversione complessiva").nextSibling).toHaveTextContent("30%");
});

test("Sparkline adatta fills its box and drops the end dot", () => {
  const { container } = render(<Sparkline valori={[1, 2, 3]} adatta titolo="Trend" />);
  const svg = container.querySelector("svg");
  expect(svg.getAttribute("width")).toBe("100%");
  expect(svg.getAttribute("preserveAspectRatio")).toBe("none");
  expect(container.querySelector("circle")).toBeNull();
});

test("the table fallback opens from a real button", () => {
  render(<RighePerVoce titolo="T" periodi={["gen", "feb"]} voci={[{ label: "A", valori: [1, 2] }]} />);
  const b = screen.getByRole("button", { name: "Mostra la tabella" });
  expect(b).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(b);
  expect(screen.getByRole("table")).toBeInTheDocument();
});
