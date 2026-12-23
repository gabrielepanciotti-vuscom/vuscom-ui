import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { resolve, join, dirname } from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { createServer } from "vite";
import { tagRilascio, tagPrecedente } from "./lib/rilascio.mjs";
import { compare, pending } from "./lib/visual.mjs";

const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const args = process.argv.slice(2);
const option = name => args.includes(name) ? args[args.indexOf(name)+1] : undefined;
const tags = tagRilascio(git("tag","--list","v*").split("\n"));
const sectionFilter = option("--section");
if (sectionFilter && option("--tag")) throw Error("A release requires all sections");
const dir = sectionFilter ? "visuale/smoke" : "visuale";
function save(path, data) {
  mkdirSync(dirname(path), {recursive:true});
  writeFileSync(path, data);
}
const approvalsPath = dir + "/approvate.json";
const approvals = existsSync(approvalsPath) ? JSON.parse(readFileSync(approvalsPath)) : [];
const reportPath = dir + "/report.json";

async function capture(browser, tag, folder) {
  const tmp = mkdtempSync(join(tmpdir(),"catalog-"));
  let server;
  try {
    let root = process.cwd();
    if (tag) {
      if (!tags.includes(tag)) throw Error("Unknown release tag");
      const archive = execFileSync("git", ["archive",tag,"src","catalogo","package.json"], {maxBuffer: 64e6});
      execFileSync("tar", ["-x","-C",tmp], {input:archive});
      symlinkSync(resolve("node_modules"),join(tmp,"node_modules"),"dir");
      root = tmp;
    }
    server = await createServer({root:join(root,"catalogo"),logLevel:"error",
      server:{host:"127.0.0.1",port:3399,fs:{allow:[root,resolve("node_modules"),resolve("node_modules/vite")] }}});
    await server.listen();
    const files = {};
    for (const theme of ["light","dark"]) {
      const page = await browser.newPage({viewport:{width:1440,height:1000},colorScheme:theme,reducedMotion:"reduce"});
      page.on("pageerror", e => console.error(e.message));
      page.on("response", r => {if(r.status()>=400)console.error(r.status(),r.url())});
      page.on("console", m=>{if(m.type()==="error") console.error(m.text().slice(0,250))});
      await page.route("**/*",route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
      await page.goto(server.resolvedUrls.local[0],{waitUntil:"domcontentloaded"});
      await page.locator("section[data-collapsed]").first().waitFor({timeout:15000});
      await page.evaluate(async () => {
        await document.fonts.ready;
        // The first baseline predates data-sezione.
        for (const section of document.querySelectorAll("section[data-collapsed]")) {
          const label = section.querySelector("h2")?.textContent;
          if (label && !section.dataset.sezione)
            section.dataset.sezione = label.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
        }
      });
      const sections = await page.locator("[data-sezione]").all();
      for (const section of sections) {
        const slug = await section.getAttribute("data-sezione");
        if (!/^[a-z0-9-]+$/.test(slug)) throw Error("Invalid section id");
        if (sectionFilter && slug !== sectionFilter) continue;
        let key = theme+"/"+slug;
        for (let i=2; files[key]; i++) key = theme+"/"+slug+"-"+i;
        files[key] = folder+"/"+key+".png";
        await section.screenshot({path:join(dir,files[key]),animations:"disabled",timeout:10000});
      }
      if (!Object.keys(files).some(key=>key.startsWith(theme+"/"))) throw Error("Missing section");
      console.log(folder,theme,sections.length);
      await page.close();
    }
    return files;
  } finally {
    await server?.close();
    rmSync(tmp,{recursive:true,force:true});
  }
}

async function run() {
  const browser = await chromium.launch();
  try {
    const target = option("--tag");
    const base = option("--riferimento") || (target ? tagPrecedente(tags,target) : tags[0]);
    if (!base) throw Error("Missing baseline");
    const before = await capture(browser,base,"riferimenti/"+base);
    const after = await capture(browser,target,"correnti");
    const rows = [];
    for (const key of new Set([...Object.keys(before),...Object.keys(after)])) {
      const read = file => file ? readFileSync(join(dir,file)) : Buffer.alloc(0);
      const a = read(before[key]), b = read(after[key]);
      const {diff,pixels,changed} = compare(a.length ? PNG.sync.read(a) : null,b.length ? PNG.sync.read(b) : null);
      const hash = createHash("sha256").update(a).update(b).digest("hex");
      const path = "diff/"+key+".png";
      save(join(dir,path),PNG.sync.write(diff));
      rows.push({key,pixels,changed,hash,files:[before[key],after[key],path]});
    }
    rows.sort((a,b)=>b.pixels-a.pixels);
    const report = {base,tag:target || "DEV",rows};
    save(reportPath,JSON.stringify(report,null,2));
    save(dir+"/rapporto.html",'<meta charset="utf-8"><h1>'+base+' → '+report.tag+'</h1><p>Prima · Dopo · Differenza</p>'+
      rows.map(row=>'<h2>'+row.key+' · '+row.pixels+' px</h2>'+row.files.map(file=>file?'<a href="'+file+'"><img width="32%" src="'+file+'"></a>':'<span>Assente</span>').join("")).join(""));
    return report;
  } finally { await browser.close(); }
}

if (args.includes("--approva")) {
  const report = JSON.parse(readFileSync(reportPath));
  for (const slug of args.slice(args.indexOf("--approva")+1)) {
    const matches = report.rows.filter(r=>r.changed && (r.key===slug || r.key.endsWith("/"+slug)));
    if (!matches.length) throw Error("Sezione senza modifiche: "+slug);
    for (const {key,hash} of matches) approvals.push({key,hash,tag:report.tag,base:report.base,name:userInfo().username,date:new Date().toISOString()});
  }
  save(approvalsPath,JSON.stringify(approvals,null,2));
} else {
  const report = await run();
  const missing = pending(report, approvals);
  if (missing.length) {
    console.error("Differenze da approvare:", missing.join(", "));
    if (option("--tag")) process.exitCode = 1;
  }
}
