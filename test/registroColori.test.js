import { expect, test } from "vitest";
import {
  COLORI_PORTALE,
  DISTANZA_MINIMA_COLORI,
  NAVY_PUBBLICO,
  coloreAutomatico,
  distanzaRgb,
  isCodicePortale,
} from "../src/brand/registroColori.js";
import { leggiPortale } from "../src/brand/colore.js";

const occupati = [...Object.values(COLORI_PORTALE), NAVY_PUBBLICO];

test("registered portals keep their colour", () => {
  for (const [codice, colore] of Object.entries(COLORI_PORTALE)) expect(coloreAutomatico(codice)).toBe(colore);
});

test("Distributori keeps its approved green and bundled tile", () => {
  expect(COLORI_PORTALE.distributori).toBe("#55841f");
  expect(leggiPortale("distributori")).toEqual({ chiave: "distributori" });
});

test("an unregistered code gets a stable colour far from every registered one", () => {
  for (const codice of ["vicky", "fornitori", "emailmanager", "callmanager", "gestionesharepoint", "x"]) {
    const colore = coloreAutomatico(codice);
    expect(colore).toMatch(/^#[0-9a-f]{6}$/);
    expect(coloreAutomatico(codice)).toBe(colore);
    for (const o of occupati) expect(distanzaRgb(colore, o)).toBeGreaterThanOrEqual(DISTANZA_MINIMA_COLORI);
  }
});

test("different codes usually get different colours", () => {
  expect(coloreAutomatico("vicky")).not.toBe(coloreAutomatico("distributori"));
});

test("only lower-case slugs are portal codes", () => {
  for (const v of ["vicky", "portale-distributori", "a_b2"]) expect(isCodicePortale(v)).toBe(true);
  for (const v of ["", "Vicky", "#b45309", "1abc", "a b", null, 5]) expect(isCodicePortale(v)).toBe(false);
  expect(coloreAutomatico("Vicky")).toBeNull();
});

test("leggiPortale gives an unregistered code its automatic colour", () => {
  expect(leggiPortale("vicky")).toEqual({ chiave: "vicky", colore: coloreAutomatico("vicky") });
  expect(leggiPortale("offerte")).toEqual({ chiave: "offerte" });
});

test("the automatic colour is never violet", () => {
  const tinta = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (!d) return 0;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  };
  const codici = ["vicky", "netabot", "backoffice", "segnalatori", "areaclienti", "credito", "vendite",
    ...Array.from({ length: 300 }, (_, i) => `portale${i}`)];
  const viola = codici.filter((c) => { const h = tinta(coloreAutomatico(c)); return h >= 250 && h <= 320; });
  expect(viola).toEqual([]);
});
