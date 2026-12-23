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
      const result = spawnSync(process.execPath,[resolve("bin/conformita.mjs"),"--offline","--json","--collaudo"],{cwd});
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
    expect(check()).toBe(true); // notice thrown away
    writeFileSync(join(cwd,"src/App.jsx"),"const avviso = useAggiornamentoVersione()");
    expect(check()).toBe(false);
  } finally { rmSync(cwd,{recursive:true}); }
});

it("reports an unavailable tag check without blocking a conforming portal", () => {
  const cwd = mkdtempSync(join(tmpdir(), "portal-offline-"));
  try {
    mkdirSync(join(cwd,"src"));
    writeFileSync(join(cwd,"package.json"), JSON.stringify({
      dependencies: {"@vuscom/ui":"1.46.0"}, vuscomUi:{struttura:"propria"}
    }));
    writeFileSync(join(cwd,"src/App.jsx"),'import "@vuscom/ui/theme.css"');
    writeFileSync(join(cwd,"tailwind.config.js"),'require("@vuscom/ui/preset")');
    const result = spawnSync(process.execPath,[resolve("bin/conformita.mjs"),"--offline","--json","--collaudo"],{cwd});
    expect(JSON.parse(result.stdout)).toMatchObject({
      esito:"non_collaudato", collaudato:false, salto:expect.stringContaining("tag")
    });
    expect(result.status).toBe(0);
  } finally { rmSync(cwd,{recursive:true}); }
});
