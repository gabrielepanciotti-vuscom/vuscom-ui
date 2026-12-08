import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

// jsdom has no canvas: a fake Chart records the config and the active bar.
const istanze = [];
vi.mock("chart.js", () => {
  class Chart {
    static register() {}
    constructor(_tela, config) {
      this.config = config;
      this.attivi = [];
      this.tooltip = { setActiveElements: vi.fn() };
      this.destroy = vi.fn();
      this.update = vi.fn();
      istanze.push(this);
    }
    setActiveElements(el) {
      this.attivi = el;
    }
    getDatasetMeta() {
      return { data: this.config.data.labels.map((_, i) => ({ x: i * 10, y: 5 })) };
    }
  }
  const x = {};
  return { Chart, BarController: x, BarElement: x, CategoryScale: x, LinearScale: x, Legend: x, Tooltip: x };
});

const { GraficoPeriodo, configGraficoPeriodo } = await import("../../src/grafici/index.js");

const colori = { neutro: "N", attenzione: "A", primario: "P", testo: "T", primoPiano: "F", griglia: "G", sfondoTooltip: "S", testoTooltip: "ST" };
const periodi = [
  { label: "set", valore: 371 },
  { label: "ott", valore: 410 },
  { label: "nov", valore: 452 },
  { label: "dic", valore: 470, stima: true },
];
const riferimento = { valore: 375, label: "media 12 mesi" };

test("alert colour only on actual bars over the reference, forecast hollow", () => {
  const c = configGraficoPeriodo({ periodi, riferimento, colori, animazione: false });
  expect(c.data.datasets[0].backgroundColor).toEqual(["N", "A", "A", "transparent"]);
  expect(c.options.animation).toBe(false);
  expect(c.plugins[0].id).toBe("annotazioniPeriodo");
  const tip = c.options.plugins.tooltip.callbacks.label({ dataIndex: 3 });
  expect(tip).toBe("dic · 470 stima · media 12 mesi 375");
});

test("plot is a tab stop, arrows move the active period, table carries the numbers", () => {
  render(<GraficoPeriodo periodi={periodi} riferimento={riferimento} titolo="Uscite per mese" />);
  const tela = screen.getByRole("img", { name: "Uscite per mese" });
  expect(tela).toHaveAttribute("tabindex", "0");
  fireEvent.keyDown(tela, { key: "ArrowRight" });
  fireEvent.keyDown(tela, { key: "ArrowRight" });
  const g = istanze.at(-1);
  expect(g.attivi).toEqual([{ datasetIndex: 0, index: 1 }]);
  expect(screen.getByText("ott · 410 reale · media 12 mesi 375")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Mostra la tabella" }));
  expect(screen.getByRole("rowheader", { name: "dic (stima)" })).toBeInTheDocument();
});

test("chart.js hands its tooltip to the kit's shared one: title, value, extra rows, gap from the average", () => {
  const dettaglio = (p) => [["di cui luce", Math.round(p.valore * 0.7)]];
  render(
    <GraficoPeriodo
      periodi={periodi}
      riferimento={riferimento}
      parole={{ reale: "reale", stima: "stima", valore: "Uscite", scarto: "Rispetto alla media" }}
      dettaglio={dettaglio}
      titolo="Uscite"
    />,
  );
  const { tooltip } = istanze.at(-1).config.options.plugins;
  expect(tooltip.enabled).toBe(false);
  const chart = { canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } };
  act(() => tooltip.external({ chart, tooltip: { opacity: 1, dataPoints: [{ dataIndex: 2 }], caretX: 10, caretY: 10 } }));
  const tip = screen.getByRole("tooltip");
  expect(tip).toHaveTextContent("nov");
  expect(tip).toHaveTextContent("Uscite452");
  expect(tip).toHaveTextContent("di cui luce316");
  expect(tip).toHaveTextContent("Rispetto alla media+77");
  act(() => tooltip.external({ chart, tooltip: { opacity: 0 } }));
  expect(screen.queryByRole("tooltip")).toBeNull();
});
