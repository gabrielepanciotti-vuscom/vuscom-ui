import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dettagli } from "../../src/index.js";

test("Dettagli starts folded and opens on click", async () => {
  render(<Dettagli titolo="Dettagli: il testo">corpo lungo</Dettagli>);
  const btn = screen.getByRole("button", { name: "Dettagli: il testo" });
  expect(btn).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("corpo lungo")).toBeNull();
  await userEvent.click(btn);
  expect(btn).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("corpo lungo")).toBeInTheDocument();
});
