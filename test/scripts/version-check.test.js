import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

it("warns until both hook and version asset are configured", () => {
  const cwd = mkdtempSync(join(tmpdir(), "portal-version-"));
  try {
    mkdirSync(join(cwd,"src"));
    writeFileSync(join(cwd,"package.json"),"{}");
    const check = () => {
      const result = spawnSync(process.execPath,[resolve("bin/conformita.mjs"),"--offline","--json"],{cwd});
      const report = JSON.parse(result.stdout);
      expect(report.contratto).toBe("collaudo/1");
      expect(report.generato_il).toMatch(/T\d\d:\d\d:\d\dZ$/);
      return report.avvisi.some(a=>a.codice==="aggiornamento-versione");
    };
    writeFileSync(join(cwd,"vite.config.js"),"export default {}");
    expect(check()).toBe(true);
    writeFileSync(join(cwd,"src/App.jsx"),"useAggiornamentoVersione()");
    expect(check()).toBe(true);
    writeFileSync(join(cwd,"vite.config.js"),"export default {plugins:[versionPlugin()]}");
    expect(check()).toBe(false);
  } finally { rmSync(cwd,{recursive:true}); }
});
