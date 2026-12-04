import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Card,
  CardContent,
  CardHeader,
  KpiCard,
  localCollapseStore,
  Section,
  SidePanel,
} from "../../src/index.js";

// In-memory store: the same contract a portal passes for per-person state.
const saved = new Map();
const memory = { get: (k) => saved.get(k), set: (k, v) => void saved.set(k, v) };

const card = (props = {}) => (
  <Card id="spese" store={memory} {...props}>
    <CardHeader title="Spese" />
    <CardContent>Contenuto</CardContent>
    <p>Riga libera</p>
  </Card>
);

const stretto = (on) => {
  window.matchMedia = (q) => ({
    matches: on && q === "(max-width: 1023px)",
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
};
const realeMM = window.matchMedia;

beforeEach(() => saved.clear());
afterEach(() => {
  window.matchMedia = realeMM;
});

describe("Card collapse", () => {
  it("folds by default, keeps the header, hides the rest", async () => {
    render(card());
    const btn = screen.getByRole("button", { name: "Comprimi Spese" });
    expect(btn).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(btn);
    expect(screen.getByText("Spese")).toBeInTheDocument();
    expect(screen.queryByText("Contenuto")).toBeNull();
    expect(screen.queryByText("Riga libera")).toBeNull();
    expect(screen.getByRole("button", { name: "Espandi Spese" })).toHaveAttribute("aria-expanded", "false");
  });

  it("works from the keyboard and keeps the focus on the button", async () => {
    render(card());
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Comprimi Spese" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByText("Contenuto")).toBeNull();
    expect(screen.getByRole("button", { name: "Espandi Spese" })).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(screen.getByText("Contenuto")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Comprimi Spese" })).toHaveFocus();
  });

  it("remembers the state per page and card id", async () => {
    const { unmount } = render(card());
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Spese" }));
    unmount();
    expect(saved.get(`card:${window.location.pathname}#spese`)).toBe(false);
    render(card());
    expect(screen.queryByText("Contenuto")).toBeNull();
  });

  it("remembers in localStorage by default, and survives blocked storage", async () => {
    const { unmount } = render(
      <Card collapseId="k1">
        <CardHeader title="Uno" />
        <CardContent>corpo</CardContent>
      </Card>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Uno" }));
    unmount();
    expect(localCollapseStore.get(`card:${window.location.pathname}#k1`)).toBe(false);
    const orig = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new Error("blocked");
    };
    try {
      expect(localCollapseStore.get("x")).toBeUndefined();
    } finally {
      Storage.prototype.getItem = orig;
    }
  });

  it("can be turned off only with a reason", () => {
    render(card({ notCollapsible: "a single number, nothing to hide" }));
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Contenuto")).toBeInTheDocument();
  });

  it("has no toggle without a header (nothing would stay visible)", () => {
    render(
      <Card>
        <CardContent>Solo corpo</CardContent>
      </Card>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("starts folded with defaultCollapsed; controlled mode reports changes", async () => {
    const { unmount } = render(card({ store: null, defaultCollapsed: true }));
    expect(screen.queryByText("Contenuto")).toBeNull();
    unmount();
    const seen = [];
    render(card({ collapsed: false, onCollapsedChange: (c) => seen.push(c) }));
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Spese" }));
    expect(seen).toEqual([true]);
    expect(screen.getByText("Contenuto")).toBeInTheDocument();
  });

  it("never uses a class named `collapse` (Tailwind would hide it)", async () => {
    const { container } = render(card());
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Spese" }));
    expect(container.querySelector(".collapse")).toBeNull();
  });
});

describe("SidePanel", () => {
  it("folds horizontally into a strip with the title, focus kept", async () => {
    const { container } = render(
      <SidePanel id="filtri" title="Filtri" store={memory}>
        corpo
      </SidePanel>,
    );
    expect(screen.getByRole("complementary", { name: "Filtri" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Filtri" }));
    expect(screen.queryByText("corpo")).toBeNull();
    expect(screen.getByText("Filtri")).toBeInTheDocument();
    expect(container.querySelector("[data-collapsed='true']").className).toContain("w-12");
    expect(screen.getByRole("button", { name: "Espandi Filtri" })).toHaveFocus();
  });

  it("below lg starts folded to its header row even if it was open before", () => {
    saved.set(`card:${window.location.pathname}#albero`, true);
    stretto(true);
    const { container } = render(
      <SidePanel id="albero" title="Albero" store={memory}>
        rami
      </SidePanel>,
    );
    expect(screen.queryByText("rami")).toBeNull();
    expect(screen.getByRole("button", { name: "Espandi Albero" })).toBeInTheDocument();
    expect(container.querySelector("[data-collapsed='true']").className).not.toContain("w-12");
  });
});

describe("Section", () => {
  it("folds when it has a title and remembers it", async () => {
    const pagina = () => (
      <Section id="dati" title="Dati" store={memory}>
        <p>righe</p>
      </Section>
    );
    const { unmount } = render(pagina());
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Dati" }));
    expect(screen.queryByText("righe")).toBeNull();
    expect(screen.getByRole("button", { name: "Espandi Dati" })).toHaveFocus();
    unmount();
    expect(saved.get(`section:${window.location.pathname}#dati`)).toBe(false);
    render(pagina());
    expect(screen.queryByText("righe")).toBeNull();
  });

  it("opt-out with a reason; no title, no toggle", () => {
    render(
      <>
        <Section title="Fisso" notCollapsible="the only content of the page">
          a
        </Section>
        <Section>b</Section>
      </>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("KpiCard", () => {
  it("folds to its label", async () => {
    render(<KpiCard label="Contratti" value={5} hint="questo mese" />);
    await userEvent.click(screen.getByRole("button", { name: "Comprimi Contratti" }));
    expect(screen.queryByText("5")).toBeNull();
    expect(screen.getByText("Contratti")).toBeInTheDocument();
  });
});
