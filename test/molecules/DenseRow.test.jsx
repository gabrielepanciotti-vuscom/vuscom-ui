import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Badge, DenseRow, IconButton } from "../../src/index.js";

test("status first, label, meta, actions last on the right", () => {
  render(
    <DenseRow
      data-testid="r"
      status={<span data-testid="s" />}
      label="Fatture luce"
      meta="2 min"
      actions={<button type="button">Apri</button>}
    />,
  );
  const figli = [...screen.getByTestId("r").children];
  expect(figli[0]).toContainElement(screen.getByTestId("s"));
  expect(figli.at(-1)).toContainElement(screen.getByRole("button", { name: "Apri" }));
  expect(screen.getByText("2 min")).toBeInTheDocument();
});

test("with onOpen the label is the button, marked current when selected", async () => {
  const onOpen = vi.fn();
  render(<DenseRow label="Madre Life" selected onOpen={onOpen} />);
  const b = screen.getByRole("button", { name: "Madre Life" });
  expect(b).toHaveAttribute("aria-current", "true");
  await userEvent.click(b);
  expect(onOpen).toHaveBeenCalledOnce();
});

test("without onOpen the row has no button of its own", () => {
  render(<DenseRow label="Solo testo" />);
  expect(screen.queryByRole("button")).toBeNull();
});

test("compact sizes are opt-in: Badge sm 22px, IconButton xs 24px, defaults unchanged", () => {
  render(
    <>
      <Badge>Normale</Badge>
      <Badge size="sm">Piccolo</Badge>
      <IconButton label="Chiudi" />
      <IconButton label="Chiudi riga" size="xs" />
    </>,
  );
  expect(screen.getByText("Normale").className).not.toContain("h-[22px]");
  expect(screen.getByText("Normale").className).toContain("px-2.5");
  expect(screen.getByText("Piccolo").className).toContain("h-[22px]");
  expect(screen.getByRole("button", { name: "Chiudi" }).className).toContain("h-10");
  const xs = screen.getByRole("button", { name: "Chiudi riga" });
  expect(xs.className).toContain("h-6");
  expect(xs.className).not.toContain("h-10");
});
