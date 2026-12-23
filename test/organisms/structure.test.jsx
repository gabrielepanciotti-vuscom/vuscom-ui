import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Card, CardContent, CardHeader, DenseRow, KpiStrip, MasterDetail, STATE_WORDS,
} from "../../src/index.js";

// Geometry (overlap, heights, contrast) is in test/browser/structure.mjs.
describe("KpiStrip", () => {
  it("a figure with onClick is a pressed-state button, the others are plain", async () => {
    const onClick = vi.fn();
    render(
      <KpiStrip
        aria-label="Riepilogo"
        items={[
          { id: "a", label: "Da approvare", value: 3, note: "2 oggi", state: "warning", active: true, onClick },
          { id: "b", label: "Inviate", value: "1.204" },
        ]}
      />,
    );
    expect(screen.getByRole("group", { name: "Riepilogo" })).toBeInTheDocument();
    const [pulsante, ...altri] = screen.getAllByRole("button");
    expect(altri).toHaveLength(0);
    expect(pulsante).toHaveAccessibleName("Da approvare 3 2 oggi");
    expect(pulsante).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(pulsante);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("MasterDetail", () => {
  function Demo({ start = false }) {
    const [open, setOpen] = useState(start);
    return (
      <MasterDetail
        open={open}
        onBack={() => setOpen(false)}
        list={<button type="button" onClick={() => setOpen(true)}>Riga</button>}
        detail={<p>Dettaglio</p>}
      />
    );
  }
  it("opened by a direct link, «back» leaves the focus on the list", async () => {
    render(<Demo start />);
    await userEvent.click(screen.getByRole("button", { name: "Torna alla lista" }));
    expect(screen.getByRole("button", { name: "Riga" }).parentElement).toHaveFocus();
  });

  it("keeps the list mounted and moves the focus to «back» and home again", async () => {
    render(<Demo />);
    const riga = screen.getByRole("button", { name: "Riga" });
    await userEvent.click(riga);
    expect(riga.parentElement).toHaveClass("max-lg:hidden");
    const indietro = screen.getByRole("button", { name: "Torna alla lista" });
    expect(indietro).toHaveFocus();
    await userEvent.click(indietro);
    expect(riga).toHaveFocus();
    expect(riga.parentElement).not.toHaveClass("max-lg:hidden");
  });
});

describe("Card fill", () => {
  it("keeps the fold control and lets only the content scroll", async () => {
    render(
      <Card fill store={null} data-testid="card">
        <CardHeader title="Bozze" />
        <CardContent>corpo</CardContent>
      </Card>,
    );
    expect(screen.getByText("corpo")).toHaveClass("lg:overflow-y-auto");
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Bozze" }));
    expect(screen.getByTestId("card")).toHaveClass("lg:h-auto");
    expect(screen.getByTestId("card")).not.toHaveClass("lg:h-full");
  });
});

describe("DenseRow description", () => {
  it("adds a line without entering the button's name", () => {
    render(<DenseRow label="Conferma formato" description="ETL · oggi" onOpen={() => {}} />);
    expect(screen.getByRole("button")).toHaveAccessibleName("Conferma formato");
    expect(screen.getByText("ETL · oggi")).toHaveClass("truncate");
  });
});

describe("STATE_WORDS", () => {
  it("has every state of the tool standard", () => {
    expect(Object.keys(STATE_WORDS).join(" ")).toBe(
      "todo in_progress waiting blocked done cancelled draft to_approve approved rejected queued sent failed held active paused off",
    );
  });
});
