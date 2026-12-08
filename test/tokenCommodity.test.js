import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";

// --gas / --luce are theme tokens (owner 08/12/2026): a portal that redefines
// them is flagged as token-ridefiniti, not reported as a private palette.
const BIN = resolve("bin/conformita.mjs");
function codici(css) {
  const dir = mkdtempSync(join(tmpdir(), "conf-gl-"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "x", dependencies: { "@vuscom/ui": "1.37.0" } }));
  writeFileSync(join(dir, "src", "app.css"), css);
  let out;
  try {
    out = execFileSync("node", [BIN, "--json", "--offline"], { cwd: dir, encoding: "utf8" });
  } catch (e) {
    out = e.stdout;
  }
  const r = JSON.parse(out);
  return [...r.bloccanti, ...(r.avvisi ?? [])].map((d) => d.codice);
}

test("a portal redefining --gas or --luce-foreground is caught as a redefined theme token", () => {
  const c = codici(":root {\n  --gas: 10 90% 50%;\n  --luce-foreground: 0 0% 0%;\n}\n");
  expect(c).toContain("token-ridefiniti");
  expect(c).not.toContain("palette-privata");
});
