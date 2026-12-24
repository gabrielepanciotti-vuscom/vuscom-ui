import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Card, CardContent, CardGrid, CardHeader, CardTitle, DayTrack, FactList, Meter, Roadmap, StepChain, Timeline } from "../../src/index.js";
import { markGroups, targets } from "../../src/organisms/DayTrack.jsx";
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

  it("opens by itself when the page does not hold the state", () => {
    render(<StepChain label="Passi" steps={steps} />);
    fireEvent.click(screen.getByRole("button", { name: /Scrivi/ }));
    expect(screen.getByText("Database fermo")).toBeVisible();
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

  it("runs too close to click share a button no wider than a target, that opens its own failure", () => {
    const onSelect = vi.fn();
    // every 5 minutes, all day; two failures far apart
    const marks = Array.from({ length: 288 }, (_, i) => ({ id: `m${i}`, at: i / 12, state: i === 36 || i === 180 ? ("failed") : ("done"), label: `giro ${i}` }));
    render(<DayTrack label="Ore" rows={[{ id: "s", title: "Coda", marks }]} onSelect={onSelect} selected={{ row: "s", mark: "m180" }} />);
    const bad = screen.getAllByRole("button", { name: /non riuscito 1/ });
    expect(bad).toHaveLength(2);
    bad.forEach((b) => fireEvent.click(b));
    expect(onSelect.mock.calls).toEqual([["s", "m36"], ["s", "m180"]]);
    expect(bad[1]).toHaveAccessibleName(/scelto: giro 180/);
    const left = screen.getAllByRole("button", { name: /^Coda,/ }).map((b) => parseFloat(b.style.left));
    left.slice(1).forEach((x, i) => expect(((x - left[i]) / 100) * 672).toBeGreaterThanOrEqual(24 - 1e-6)); // 900px less the names
  });

  it("groups by the room there is, and half-hourly runs never chain into one", () => {
    const marks = Array.from({ length: 48 }, (_, i) => mark(i * 2));
    expect(Math.max(...markGroups(marks, 700).map((g) => g.length))).toBe(2);
    expect(markGroups(marks, 2400)).toHaveLength(48);
  });

  it("every mark is inside its own button, and no two buttons overlap", () => {
    const track = 705;
    const px = (h) => (h / 24) * track;
    const days = [[8, 8.75, 9.083], Array.from({ length: 96 }, (_, i) => i / 4), Array.from({ length: 300 }, (_, i) => (i * 7.31) % 24), [23.5, 23.9, 24]];
    for (const day of days) {
      const groups = markGroups(day.map((at, i) => ({ id: `${i}`, at, state: "done", label: "" })), track);
      const from = targets(groups, track);
      groups.forEach((g, i) => {
        if (i) expect(from[i] - from[i - 1]).toBeGreaterThanOrEqual(24 - 1e-6);
        g.forEach((m) => {
          expect(px(m.at)).toBeGreaterThanOrEqual(from[i] - 1e-6);
          expect(px(m.at)).toBeLessThan(from[i] + 24);
        });
      });
    }
  });

  it("only marks that would touch are drawn thin, and a failure is never under another", () => {
    const { container } = render(<DayTrack label="Ore" rows={[{ id: "s", title: "Posta", marks: [mark(32), mark(35), mark(60), { ...mark(60, "failed"), id: "bad" }, { ...mark(60), id: "z", at: 15.1 }] }]} />);
    const drawn = [...container.querySelectorAll("[aria-hidden] > .top-1")];
    expect(drawn.map((e) => e.className.match(/w-[\d.]+/)[0])).toEqual(["w-2", "w-2", "w-0.5", "w-0.5", "w-1"]);
    expect(drawn[4]).toHaveClass("bg-destructive");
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
    fireEvent.click(screen.getByRole("button", { name: "Tappa c, 21 dic – 5 gen, 40%, In corso" }));
    expect(onSelect).toHaveBeenCalledWith("c");
    expect(screen.getByText("promesso 10 gen")).toBeInTheDocument();
    expect(screen.getByText("oggi, 16 dic")).toBeInTheDocument();
  });

  it("says the project, the year and an unknown state instead of losing them or breaking", () => {
    render(
      <Roadmap label="R" from="2026-11-30" weeks={8} today="2026-12-16"
        rows={[{ id: "o", title: "Offerte", bars: [{ ...bar("m", "2027-12-06", "2027-12-20"), state: "skipped" }] }, { id: "e", title: "ETL", bars: [bar("e", "2026-12-20", "2027-01-05")] }]} />,
    );
    expect(screen.getByText("Offerte")).toBeInTheDocument();
    expect(screen.getByText("skipped")).toBeInTheDocument();
    expect(screen.getByText(/6 dic 2027 – 20 dic 2027, dopo questo periodo/)).toBeInTheDocument();
    expect(screen.getByText(/20 dic – 5 gen/)).toBeInTheDocument();
  });

  it("draws a bar and today where their days fall", () => {
    const { container } = render(<Roadmap label="R" from="2026-12-01" weeks={2} today="2026-12-08" rows={[{ id: "p", title: "ETL", bars: [bar("a", "2026-12-08", "2026-12-14"), bar("b", "2026-12-01", "2026-12-01")] }]} />);
    const a = container.querySelector("[data-bar=a]");
    expect(a.style.left).toBe("calc(50% + 2px)");
    expect(a.style.width).toContain("50%");
    expect(container.querySelector("[data-today]").style.left).toBe("50%");
  });

  it("stages without days or outside the period are still named and can be chosen", () => {
    const onSelect = vi.fn();
    const none = { id: "n", title: "Senza giorni", from: null, to: "", state: "todo" };
    const wrong = { id: "w", title: "Giorno sbagliato", from: "2026-13-40", to: "2026-12-20", state: "todo" };
    render(
      <Roadmap label="R" from="2026-12-01" weeks={2} today="2026-12-15" onSelect={onSelect}
        rows={[
          { id: "1", title: "Sola", bars: [none] },
          { id: "3", title: "Sola lontana", bars: [bar("s", "2027-03-01", "2027-03-05")] },
          { id: "2", title: "ETL", bars: [bar("a", "2026-12-02", "2026-12-04"), wrong, bar("z", "2027-12-20", "2028-01-10"), bar("r", "2026-12-09", "2026-12-03"), bar("f", "2026-02-30", "2026-12-03")], milestone: { date: "2027-03-10", label: "promesso 10 mar" } },
        ]} />,
    );
    expect(screen.getByRole("button", { name: /Senza giorni.*senza date/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "ETL" })).toContainElement(screen.getByRole("button", { name: "Giorno sbagliato, entro 20 dic, Da fare" }));
    fireEvent.click(screen.getByRole("button", { name: /Tappa z, 20 dic 2027 – 10 gen 2028, dopo questo periodo/ }));
    expect(onSelect).toHaveBeenCalledWith("z");
    expect(screen.getByRole("button", { name: /Tappa s ?1 mar 2027 – 5 mar 2027, dopo questo periodo/ })).toBeInTheDocument();
    // an end before the start, and a day that does not exist, are said and not drawn
    expect(screen.getByRole("button", { name: /Tappa r, 9 dic – 3 dic/ }).style.left).toBe("");
    expect(screen.getByRole("button", { name: /Tappa f, entro 3 dic/ }).style.left).toBe("");
    expect(screen.getByText("promesso 10 mar").closest("[data-milestone]")).toHaveAttribute("data-milestone", "after");
    expect(screen.queryByText(/^oggi/)).toBeNull(); // the day after the period is not in it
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
