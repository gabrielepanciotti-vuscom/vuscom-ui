import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { SplitBar } from "../../src/index.js";

test("SplitBar: numbers and shares are written, empty parts take no room in the bar", () => {
  const { container } = render(
    <SplitBar label="Per stato" parts={[{ label: "In attesa", value: 1, tone: "warning" }, { label: "Concluse", value: 3 }, { label: "Annullate", value: 0 }]} />,
  );
  const items = within(screen.getByRole("list", { name: "Per stato" })).getAllByRole("listitem").map((i) => i.textContent);
  expect(items).toEqual(["In attesa 125%", "Concluse 375%", "Annullate 00%"]);
  expect(container.querySelectorAll("[data-part]")).toHaveLength(2);
});

test("SplitBar: nothing to split, no made-up share", () => {
  render(<SplitBar label="Per stato" parts={[{ label: "In attesa", value: 0 }]} />);
  expect(screen.getByRole("listitem")).toHaveTextContent("In attesa 0");
  expect(screen.queryByText(/%/)).toBeNull();
});
