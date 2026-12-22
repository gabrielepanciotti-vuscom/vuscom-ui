import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";

const BIN = resolve("bin/conformita.mjs");
function tester(file) {
  const dir = mkdtempSync(join(tmpdir(), "conf-cc-"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "x", dependencies: { "@vuscom/ui": "1.36.0" } }));
  writeFileSync(join(dir, "src", "P.jsx"), file);
  let out;
  try {
    out = execFileSync("node", [BIN, "--json", "--offline"], { cwd: dir, encoding: "utf8" });
  } catch (e) {
    out = e.stdout;
  }
  return JSON.parse(out).bloccanti.filter((d) => d.codice === "card-compattabili");
}

test("card-compattabili: hand-made card, aside or opt-out without reason block", () => {
  expect(tester(`export const P = () => <div className="rounded-xl border bg-card p-5 shadow-sm">x</div>;`)).toHaveLength(1);
  expect(tester(`export const P = () => <aside className="w-64">filtri</aside>;`)).toHaveLength(1);
  expect(tester(`import { Card } from "@vuscom/ui";\nexport const P = () => <Card notCollapsible>x</Card>;`)).toHaveLength(1);
  expect(tester(`import { Section } from "@vuscom/ui";\nexport const P = () => <Section title="A" notCollapsible="">x</Section>;`)).toHaveLength(1);
  expect(tester(`import { Card } from "@vuscom/ui";\nexport const P = () => <Card collapsed={false}>x</Card>;`)).toHaveLength(1);
});

test("card-compattabili: the kit Card, SidePanel, a reasoned opt-out and overlays pass", () => {
  const kit = `import { Card, CardHeader, CardContent, SidePanel, Section } from "@vuscom/ui";
export const P = () => (
  <>
    <Card id="a"><CardHeader title="A" /><CardContent>x</CardContent></Card>
    <SidePanel id="f" title="Filtri">y</SidePanel>
    <Section title="S" notCollapsible="the only content of the page">z</Section>
    <div className="fixed bottom-6 rounded-xl border bg-card shadow-2xl">toast</div>
  </>
);`;
  expect(tester(kit)).toEqual([]);
});

test("card-compattabili: overlays in normal flow are recognised by role", () => {
  const cls = `className="border rounded-lg bg-card"`;
  for (const role of ["tooltip", "listbox", "menu"]) {
    expect(tester(`export const P = () => <div role="${role}" ${cls}>x</div>;`)).toEqual([]);
    expect(tester(`export const P = () => <div ${cls} onClick={() => go()} role="${role}">x</div>;`)).toEqual([]);
  }
  expect(tester(`export const P = () => <div ${cls}>x</div>;`)).toHaveLength(1);
  // The role of a child does not excuse the card around it.
  expect(tester(`export const P = () => <div ${cls}><ul role="menu" /></div>;`)).toHaveLength(1);
});
