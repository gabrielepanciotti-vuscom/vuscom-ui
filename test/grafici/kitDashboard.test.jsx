import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

vi.mock("chart.js", () => {
  class Chart {
    static register() {}
  }
  const x = {};
  return { Chart, BarController: x, BarElement: x, CategoryScale: x, LinearScale: x, Legend: x, Tooltip: x };
});

const { Imbuto, MiniBarre, MiniCiambella, RighePerVoce, Sparkline } = await import(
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

test("MiniBarre lights only the bar to look at", () => {
  const { container } = render(<MiniBarre valori={[1, 2, 4]} evidenzia={2} titolo="Abbandono" />);
  const accese = container.querySelectorAll("[data-evidenzia]");
  expect(accese).toHaveLength(1);
  expect(accese[0]).toHaveClass("fill-destructive");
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
