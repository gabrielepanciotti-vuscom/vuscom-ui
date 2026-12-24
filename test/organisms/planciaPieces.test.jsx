import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Card, CardContent, CardGrid, CardHeader, CardTitle, DayTrack, FactList, Meter, Roadmap, StepChain, Timeline } from "../../src/index.js";
import { barLanes } from "../../src/organisms/Roadmap.jsx";

describe("StepChain", () => {
  const steps = [
    { id: "a", title: "Scarica", state: "done", duration: "9 s", detail: "12 file" },
    { id: "b", title: "Scrivi", state: "failed", detail: "Database fermo" },
    { id: "c", title: "Avvisa", state: "todo", stateLabel: "Non partito" },
  ];

  it("opens one step in place, closes it again, and says how each went", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<StepChain label="Passi" steps={steps} openId="b" onOpenChange={onOpenChange} />);
    const items = within(screen.getByRole("list", { name: "Passi" })).getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual([
      expect.stringContaining("Fatto"),
      expect.stringContaining("Non riuscito"),
      expect.stringContaining("Non partito"),
    ]);
    expect(screen.getByText("Database fermo")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Scrivi/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
    fireEvent.click(screen.getByRole("button", { name: /Scarica/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith("a");
    rerender(<StepChain label="Passi" steps={steps} openId={null} />);
    expect(screen.queryByText("Database fermo")).toBeNull();
  });

  it("a step without a detail is not a button", () => {
    render(<StepChain label="Passi" steps={steps} />);
    expect(screen.queryByRole("button", { name: /Avvisa/ })).toBeNull();
  });
});

describe("DayTrack", () => {
  const mark = (i, state = "done") => ({ id: `m${i}`, at: i / 4, state, label: `giro ${i}` });

  it("chooses a row or one of its marks", () => {
    const onSelect = vi.fn();
    render(<DayTrack label="Ore" now={11.5} rows={[{ id: "s", title: "Import", marks: [mark(1), mark(50, "queued")] }]} onSelect={onSelect} selected={{ row: "s", mark: "m1" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Import" }));
    expect(onSelect).toHaveBeenLastCalledWith("s");
    fireEvent.click(screen.getByRole("button", { name: "Import, giro 50" }));
    expect(onSelect).toHaveBeenLastCalledWith("s", "m50");
    expect(screen.getByRole("button", { name: "Import, giro 1" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("11:30")).toBeInTheDocument();
  });

  it("more than twenty done marks are one picture; the others stay buttons", () => {
    const marks = [...Array.from({ length: 21 }, (_, i) => mark(i)), mark(60, "queued")];
    render(<DayTrack label="Ore" rows={[{ id: "s", title: "Coda", marks }]} onSelect={() => {}} />);
    expect(screen.getByRole("img", { name: "Coda: 21 giri riusciti oggi" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("an empty day says why", () => {
    render(<DayTrack label="Ore" rows={[{ id: "s", title: "Listino", marks: [], emptyText: "Parte solo a mano" }]} />);
    expect(screen.getByText("Parte solo a mano")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

it("marks beside a title stay outside its button, and a project colour keeps the row's head", () => {
  const onSelect = vi.fn();
  const { container } = render(
    <>
      <StepChain label="Passi" steps={[{ id: "a", title: "Scarica", state: "done", trailing: <i>in arrivo</i> }]} />
      <DayTrack label="Ore" onSelect={onSelect} rows={[{ id: "a", title: "Import", trailing: <i>nuovo</i>, marks: [] }]} />
      <Roadmap label="Progetti" from="2026-11-30" weeks={4} today="2026-12-16" rows={[{ id: "p", title: "ETL", color: "rgb(1, 2, 3)", bars: [{ id: "b", title: "Analisi", from: "2026-12-01", to: "2026-12-04", state: "done" }] }]} />
    </>,
  );
  expect(screen.getByText("in arrivo")).toBeVisible();
  expect(screen.getByRole("button", { name: "Import" })).not.toContainElement(screen.getByText("nuovo"));
  expect(screen.getByText("ETL")).toBeVisible();
  expect(container.querySelector('[style*="rgb(1, 2, 3)"]')).not.toBeNull();
});

describe("Roadmap", () => {
  const bar = (id, from, to) => ({ id, title: `Tappa ${id}`, from, to, state: "in_progress", progress: 40 });

  it("puts bars that overlap in time on different lanes, and reuses a free one", () => {
    expect(barLanes([bar("a", "2026-12-01", "2026-12-10"), bar("b", "2026-12-08", "2026-12-20"), bar("c", "2026-12-11", "2026-12-15")])).toEqual([0, 1, 0]);
  });

  it("a bar that starts the day another ends does not cover it", () => {
    expect(barLanes([bar("a", "2026-12-01", "2026-12-10"), bar("b", "2026-12-10", "2026-12-20")])).toEqual([0, 1]);
  });

  it("one stage per row or many: each stage is a button that says dates and state", () => {
    const onSelect = vi.fn();
    render(
      <Roadmap label="Roadmap" from="2026-11-30" weeks={8} today="2026-12-16" selected="a" onSelect={onSelect}
        rows={[{ id: "1", title: "Analisi", bars: [bar("a", "2026-12-01", "2026-12-10")] }, { id: "2", title: "ETL", bars: [bar("b", "2026-12-08", "2026-12-20"), bar("c", "2026-12-21", "2027-01-05")], milestone: { date: "2027-01-10", label: "promesso 10 gen", late: true } }]} />,
    );
    expect(screen.getByRole("button", { name: /Tappa a.*1 dic – 10 dic.*In corso/ })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Tappa c, 21 dic – 5 gen, In corso" }));
    expect(onSelect).toHaveBeenCalledWith("c");
    expect(screen.getByText("promesso 10 gen")).toBeInTheDocument();
    expect(screen.getByText("oggi, 16 dic")).toBeInTheDocument();
  });
});

describe("Card size", () => {
  beforeEach(() => localStorage.clear());
  const card = (props) => (
    <CardGrid>
      <Card data-testid="c" collapseId="tempo" defaultSize="wide" {...props}>
        <CardHeader><CardTitle>Nel tempo</CardTitle></CardHeader>
        <CardContent>corpo</CardContent>
      </Card>
    </CardGrid>
  );
  const choose = (name) => {
    fireEvent.click(screen.getByRole("button", { name: /^Dimensione .* Nel tempo$/ }));
    fireEvent.click(screen.getByRole("menuitemradio", { name }));
  };

  it("changes from the header and is there again at the next visit", () => {
    const onSizeChange = vi.fn();
    const { unmount } = render(card({ onSizeChange }));
    expect(screen.getByTestId("c")).toHaveClass("lg:col-span-8");
    choose(/Intera/);
    expect(onSizeChange).toHaveBeenCalledWith("full");
    expect(screen.getByTestId("c")).toHaveClass("lg:col-span-12");
    unmount();
    render(card({}));
    expect(screen.getByTestId("c")).toHaveClass("lg:col-span-12");
  });

  it("a remembered size the card no longer allows falls back to its own", () => {
    const { unmount } = render(card({}));
    choose(/Piccola/);
    unmount();
    render(card({ sizes: ["large", "wide"] }));
    expect(screen.getByTestId("c")).toHaveClass("lg:col-span-8");
  });

  it("controlled: only the page decides; without a size there is no menu", () => {
    render(card({ size: "medium" }));
    choose(/Intera/);
    expect(screen.getByTestId("c")).toHaveClass("lg:col-span-4");
  });

  it("a card that never folds can be sized too, a plain one has no menu", () => {
    const { unmount } = render(card({ notCollapsible: "unica" }));
    expect(screen.getByRole("button", { name: /^Dimensione .* Nel tempo$/ })).toBeInTheDocument();
    unmount();
    render(card({ defaultSize: undefined }));
    expect(screen.queryByRole("button", { name: /^Dimensione/ })).toBeNull();
  });

  it("moves with the arrows; Escape closes it and gives the focus back", () => {
    render(card({}));
    const button = screen.getByRole("button", { name: /^Dimensione .* Nel tempo$/ });
    fireEvent.click(button);
    expect(screen.getByRole("menuitemradio", { name: /Larga/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement, { key: "ArrowDown" });
    expect(screen.getByRole("menuitemradio", { name: /Intera/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(button).toHaveFocus();
  });
});

describe("Meter, FactList, Timeline", () => {
  it("keeps the number inside 0-100, pairs label and value, keeps the order", () => {
    render(<><Meter value={140} label="Memoria" /><FactList items={[{ id: "o", label: "Orario", value: "ogni ora" }]} /><Timeline items={[{ id: "1", when: "oggi", title: "Uno", note: "da te" }, { id: "2", when: "ieri", title: "Due" }]} /></>);
    expect(screen.getByRole("meter", { name: "Memoria" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("definition")).toHaveTextContent("ogni ora");
    expect(screen.getAllByRole("listitem").map((i) => i.textContent)).toEqual(["oggiUnoda te", "ieriDue"]);
  });
});
