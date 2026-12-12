import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Alert, AlertStack } from "../../src/index.js";

const ITEMS = [
  { id: 1, tone: "info", title: "Flussi in arrivo", body: "Entro le 14:00." },
  { id: 2, tone: "warning", title: "12 POD senza lettura" },
  { id: 3, tone: "danger", title: "Consumo anomalo", dismissible: false },
];

test("one row per message, role and close label by tone", () => {
  render(<AlertStack items={ITEMS} />);
  expect(screen.getByRole("status")).toHaveTextContent("Entro le 14:00.");
  expect(screen.getAllByRole("alert")).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Chiudi: Flussi in arrivo" })).toBeInTheDocument();
  // dismissible: false leaves no close button
  expect(screen.queryByRole("button", { name: "Chiudi: Consumo anomalo" })).toBeNull();
});

test("without onDismiss the stack hides the closed message and moves focus", async () => {
  render(<AlertStack items={ITEMS} />);
  await userEvent.click(screen.getByRole("button", { name: "Chiudi: Flussi in arrivo" }));
  expect(screen.queryByText("Flussi in arrivo")).toBeNull();
  expect(screen.getByRole("button", { name: "Chiudi: 12 POD senza lettura" })).toHaveFocus();
});

test("with onDismiss the caller owns the list", async () => {
  const onDismiss = vi.fn();
  render(<AlertStack items={ITEMS} onDismiss={onDismiss} />);
  await userEvent.click(screen.getByRole("button", { name: "Chiudi: 12 POD senza lettura" }));
  expect(onDismiss).toHaveBeenCalledWith(2);
  expect(screen.getByText("12 POD senza lettura")).toBeInTheDocument();
});

test("empty stack renders nothing", () => {
  const { container } = render(<AlertStack items={[]} />);
  expect(container).toBeEmptyDOMElement();
});

test("Alert keeps its API and takes the stack look: neutral info, no tinted text", () => {
  render(<Alert title="Nota">Testo</Alert>);
  const box = screen.getByRole("status");
  expect(box).toHaveAttribute("data-avviso", "info");
  expect(box.className).toContain("bg-muted");
  expect(box.className).not.toMatch(/sky|bg-info/);
});
