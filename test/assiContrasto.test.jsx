import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import {
  AltriPortali,
  ChipFiltro,
  ProgressBar,
  Tabs,
  MatriceCalore,
  tabPanelId,
} from "../src/index.js";
import { readFileSync } from "node:fs";
import { ALFA_MASSIMA } from "../src/organisms/MatriceCalore.jsx";
import AppSidebar from "../src/AppSidebar.jsx";

const VOCI = [
  { id: "a", label: "Uno" },
  { id: "b", label: "Due" },
];

describe("ProgressBar — nome accessibile", () => {
  test("senza etichetta il nome è «Avanzamento» e il valore è testuale", () => {
    render(<ProgressBar value={80} />);
    const p = screen.getByRole("progressbar", { name: "Avanzamento" });
    expect(p).toHaveAttribute("aria-valuetext", "80%");
  });

  test("label e aria-label diventano il nome", () => {
    const { rerender } = render(<ProgressBar value={10} label="Credito" />);
    expect(screen.getByRole("progressbar", { name: "Credito" })).toBeTruthy();
    rerender(<ProgressBar value={10} label="Credito" aria-label="Budget" />);
    expect(screen.getByRole("progressbar", { name: "Budget" })).toBeTruthy();
  });

  test("labelledBy usa aria-labelledby al posto di aria-label", () => {
    render(
      <>
        <h3 id="titolo-pb">Pratiche chiuse</h3>
        <ProgressBar value={50} labelledBy="titolo-pb" />
      </>,
    );
    const p = screen.getByRole("progressbar", { name: "Pratiche chiuse" });
    expect(p).toHaveAttribute("aria-labelledby", "titolo-pb");
    expect(p).not.toHaveAttribute("aria-label");
  });
});

describe("Tabs — aria-controls solo verso un pannello esistente", () => {
  test("senza pannello nella pagina non c'è aria-controls", () => {
    render(<Tabs value="a" items={VOCI} />);
    expect(screen.getByRole("tab", { name: "Uno" })).not.toHaveAttribute(
      "aria-controls",
    );
  });

  test("con il pannello reso dal portale aria-controls resta", () => {
    render(
      <>
        <Tabs value="a" items={VOCI} idPrefix="t1" />
        <div role="tabpanel" id={tabPanelId("a", "t1")}>
          contenuto
        </div>
      </>,
    );
    expect(screen.getByRole("tab", { name: "Uno" })).toHaveAttribute(
      "aria-controls",
      "t1-panel-a",
    );
    expect(screen.getByRole("tab", { name: "Due" })).not.toHaveAttribute(
      "aria-controls",
    );
  });

  test("controllaPannello forza o spegne il collegamento", () => {
    const { rerender } = render(
      <Tabs value="a" items={VOCI} controllaPannello />,
    );
    const tab = () => screen.getByRole("tab", { name: "Uno" });
    expect(tab()).toHaveAttribute("aria-controls", "panel-a");
    rerender(
      <>
        <Tabs value="a" items={VOCI} controllaPannello={false} />
        <div id="panel-a" />
      </>,
    );
    expect(tab()).not.toHaveAttribute("aria-controls");
  });
});

describe("AppSidebar — testi piccoli leggibili", () => {
  test("sottotitolo e ruolo usano slate-500/400 e almeno 11px", () => {
    render(
      <MemoryRouter>
        <AppSidebar
          appName="Cruscotto"
          appSubtitle="Direzionale"
          mainTree={[]}
          user={{ username: "gabriele", ruolo: "admin" }}
        />
      </MemoryRouter>,
    );
    for (const testo of ["Direzionale", "admin"]) {
      for (const el of screen.getAllByText(testo)) {
        expect(el).toHaveClass("text-slate-500", "dark:text-slate-400", "text-[11px]");
        expect(el).not.toHaveClass("text-slate-400", "text-[10px]");
      }
    }
  });
});

describe("MatriceCalore: numbers readable at every intensity", () => {
  const css = readFileSync("src/theme/theme.css", "utf8");
  const [light, dark] = [css.slice(0, css.indexOf(".dark")), css.slice(css.indexOf(".dark"))];
  const rgb = (block, name) => {
    const [h, s, l] = block.match(new RegExp(`--${name}: ([\\d.]+) ([\\d.]+)% ([\\d.]+)%`)).slice(1).map(Number);
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    return [0, 8, 4].map((n) => {
      const k = (n + h / 30) % 12;
      return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    });
  };
  const luminance = (c) =>
    c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  test.each([["light", light], ["dark", dark]])("%s theme keeps 4.5:1", (_, block) => {
    const [text, card, primary] = ["foreground", "card", "primary"].map((n) => rgb(block, n));
    for (let alfa = 0; alfa <= ALFA_MASSIMA; alfa += 0.05) {
      const cell = primary.map((v, i) => v * alfa + card[i] * (1 - alfa));
      expect(contrast(text, cell)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("the fullest cell stops at the maximum and keeps the page text colour", () => {
    const { container } = render(
      <MatriceCalore righe={[{ id: "r", label: "R", valori: { "2026-01": 100 } }]} periodi={["2026-01"]} />,
    );
    const piena = container.querySelector('td[data-intensita="1.000"]');
    expect(piena.style.backgroundColor).toContain("0.8");
    expect(piena).toHaveClass("text-foreground");
  });
});

describe("small text on a tint", () => {
  test("filter chips and portal links use the readable brand tones, not the primary", () => {
    localStorage.setItem("vuscom.portali", JSON.stringify(["offerte"]));
    const { container } = render(
      <>
        <ChipFiltro>Stato: attivo</ChipFiltro>
        <AltriPortali />
      </>,
    );
    const tinte = container.querySelectorAll('[class*="bg-primary/10"]');
    expect(tinte.length).toBeGreaterThan(1);
    for (const el of tinte) {
      expect(el).toHaveClass("text-brand-700", "dark:text-brand-400");
      expect(el).not.toHaveClass("text-primary");
    }
  });
});
