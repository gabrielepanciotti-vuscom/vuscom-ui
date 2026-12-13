import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Tabs } from "../../src/index.js";

const ITEMS = ["Utenti", "Gruppi", "Agenti", "Import utenti"].map((l) => ({ id: l, label: l }));
const misure = (scrollWidth, clientWidth) => {
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", { configurable: true, get: () => scrollWidth });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => clientWidth });
};
afterEach(() => {
  delete HTMLElement.prototype.scrollWidth;
  delete HTMLElement.prototype.clientWidth;
});

test("tabs off the right edge fade that edge, until the row is scrolled to the end", () => {
  misure(500, 340);
  render(<Tabs value="Utenti" items={ITEMS} aria-label="Viste" />);
  const lista = screen.getByRole("tablist");
  expect(lista).toHaveAttribute("data-altro-a-destra");
  lista.scrollLeft = 160;
  fireEvent.scroll(lista);
  expect(lista).not.toHaveAttribute("data-altro-a-destra");
});

test("tabs that fit have no fade", () => {
  misure(300, 340);
  render(<Tabs value="Utenti" items={ITEMS} aria-label="Viste" />);
  expect(screen.getByRole("tablist")).not.toHaveAttribute("data-altro-a-destra");
});
