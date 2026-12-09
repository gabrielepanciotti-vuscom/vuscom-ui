import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

// jsdom has no canvas: a fake Chart records the config.
const istanze = [];
vi.mock("chart.js", () => {
  class Chart {
    static register() {}
    constructor(_tela, config) {
      this.config = config;
      this.tooltip = { setActiveElements: vi.fn() };
      this.destroy = vi.fn();
      this.update = vi.fn();
      istanze.push(this);
    }
    setActiveElements() {}
    getDatasetMeta() {
      return { data: [] };
    }
  }
  const x = {};
  return { Chart, BarController: x, BarElement: x, CategoryScale: x, LinearScale: x, Legend: x, Tooltip: x };
});

const { SaldoPerPeriodo, saldoPeriodi, configGraficoPeriodo } = await import("../../src/grafici/index.js");

const colori = { neutro: "N", attenzione: "A", primario: "P", testo: "T", primoPiano: "F", griglia: "G", luce: "L", gas: "O" };

test("balance = entries minus exits, average of the last actual periods, never alerting", () => {
  const { periodi, riferimento } = saldoPeriodi(
    [
      { label: "set", entrate: 500, uscite: 400 },
      { label: "ott", entrate: 300, uscite: 420 },
      { label: "nov", entrate: 450, uscite: 430 },
      { label: "dic", entrate: 900, uscite: 0, stima: true },
    ],
    2,
  );
  expect(periodi.map((p) => p.valore)).toEqual([100, -120, 20, 900]);
  expect(riferimento).toEqual({ valore: -50, label: "media 2 mesi", allarme: false });
});

test("negatives below a zero line in ink, commodity tone, red only on the anomaly", () => {
  const periodi = [
    { label: "ott", valore: -120 },
    { label: "nov", valore: 80, attenzione: true },
    { label: "dic", valore: 50 },
  ];
  const c = configGraficoPeriodo({
    periodi,
    riferimento: { valore: 10, label: "media", allarme: false },
    colori,
    tono: "luce",
    animazione: false,
  });
  expect(c.data.datasets[0].backgroundColor).toEqual(["L", "A", "L"]);
  const y = c.options.scales.y;
  expect(y.suggestedMin).toBe(-132);
  expect(y.grid.color({ tick: { value: 0 } })).toBe("T");
  expect(y.grid.color({ tick: { value: 50 } })).toBe("G");
  // Positive-only charts keep the plain grid and no forced minimum.
  const solo = configGraficoPeriodo({ periodi: [{ label: "a", valore: 3 }], colori, animazione: false });
  expect(solo.options.scales.y.suggestedMin).toBeUndefined();
  expect(solo.options.scales.y.grid.color({ tick: { value: 0 } })).toBe("G");
});

test("view selector switches Completo / Luce / Gas and the tooltip shows entries and exits", () => {
  const mesi = (k) => [
    { label: "ott", entrate: 100 * k, uscite: 90 * k },
    { label: "nov", entrate: 80 * k, uscite: 110 * k },
  ];
  render(
    <SaldoPerPeriodo
      viste={[
        { value: "completo", label: "Completo", periodi: mesi(3) },
        { value: "luce", label: "Luce", tono: "luce", periodi: mesi(1) },
        { value: "gas", label: "Gas", tono: "gas", periodi: mesi(2) },
      ]}
    />,
  );
  expect(screen.getByRole("img", { name: "Saldo per mese: Completo" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Gas" }));
  expect(screen.getByRole("img", { name: "Saldo per mese: Gas" })).toBeInTheDocument();
  const { tooltip } = istanze.at(-1).config.options.plugins;
  const chart = { canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } };
  act(() => tooltip.external({ chart, tooltip: { opacity: 1, dataPoints: [{ dataIndex: 1 }], caretX: 1, caretY: 1 } }));
  const tip = screen.getByRole("tooltip");
  expect(tip).toHaveTextContent("Saldo-60");
  expect(tip).toHaveTextContent("Entrate160");
  expect(tip).toHaveTextContent("Uscite220");
  expect(tip).toHaveTextContent("Rispetto alla media-40");
});
