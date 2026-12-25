import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { SidePanel } from "../../src/index.js";

const rail = <button type="button">Madre Life</button>;

test("without the new props nothing changes: plain aside, sideways title when folded", async () => {
  render(<SidePanel id="sp-a" title="Sessioni">corpo</SidePanel>);
  const aside = screen.getByRole("complementary", { name: "Sessioni" });
  expect(aside.className).toBe("flex min-w-0 shrink-0");
  await userEvent.click(screen.getByRole("button", { name: "Comprimi Sessioni" }));
  expect(screen.getByText("Sessioni").closest("div").className).toContain("[writing-mode:vertical-rl]");
  expect(aside.querySelector("[data-side-rail]")).toBeNull();
});

test("folded with a rail: the rail replaces the sideways title, the toggle keeps name and focus", async () => {
  render(<SidePanel id="sp-b" title="Sessioni" rail={rail}>corpo</SidePanel>);
  expect(screen.queryByRole("button", { name: "Madre Life" })).toBeNull();
  const toggle = screen.getByRole("button", { name: "Comprimi Sessioni" });
  await userEvent.click(toggle);
  expect(screen.getByRole("button", { name: "Espandi Sessioni" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Madre Life" }).closest("[data-side-rail]")).not.toBeNull();
  expect(screen.getByText("Sessioni").closest("div").className).toContain("sr-only");
  expect(screen.queryByText("corpo")).toBeNull();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "Madre Life" })).toHaveFocus();
});

test("sticky: from lg under the page header, own scroll", () => {
  render(<SidePanel id="sp-c" title="Filtri" sticky>corpo</SidePanel>);
  const c = screen.getByRole("complementary", { name: "Filtri" }).className;
  expect(c).toContain("lg:sticky");
  expect(c).toContain("lg:top-[var(--side-panel-top,0px)]");
  expect(c).toContain("lg:max-h-[calc(100dvh-var(--side-panel-top,0px))]");
});

test("the fold arrow points to the side the panel sits on", async () => {
  const freccia = () => document.querySelector("[data-card-toggle] svg").getAttribute("class");
  const { unmount } = render(<SidePanel id="sp-l" title="Sinistra">corpo</SidePanel>);
  expect(freccia()).toContain("chevron-left");
  unmount();
  render(<SidePanel id="sp-r" title="Destra" side="right">corpo</SidePanel>);
  expect(freccia()).toContain("chevron-right");
  await userEvent.click(screen.getByRole("button", { name: "Comprimi Destra" }));
  expect(freccia()).toContain("chevron-left");
});
