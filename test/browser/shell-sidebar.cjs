// The sidebar reaches the bottom edge at any scroll position (#17). No server: needs only Playwright.
// node test/browser/shell-sidebar.cjs [existing-screenshot-directory]
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
const { buildSync } = require("esbuild");
const postcss = require("postcss");
const tailwind = require("tailwindcss");
const { readFileSync } = require("node:fs");

const ROOT = path.resolve(__dirname, "../..");
const FIXTURE = `
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { Home } from "lucide-react";
import { AppShell } from "./src/index.js";
const nav = Array.from({ length: 40 }, (_, i) => ({ to: "/p" + i, icon: Home,
  label: i === 39 ? <>Voce 39<span className="sr-only">nuova</span></> : "Voce " + i }));
createRoot(document.getElementById("root")).render(
  <MemoryRouter>
    <AppShell sidebar={{ nav, appName: "Prova" }}>
      <div style={{ height: 4000 }}>inizio</div>
      <span className="sr-only">fine</span>
    </AppShell>
  </MemoryRouter>);`;

(async () => {
  const js = buildSync({
    stdin: { contents: FIXTURE, resolveDir: ROOT, loader: "jsx" },
    bundle: true, write: false, jsx: "automatic", format: "iife",
    define: { "process.env.NODE_ENV": '"production"' },
    loader: { ".js": "jsx", ".png": "dataurl" },
  }).outputFiles[0].text;
  const css = (await postcss([
    tailwind({ presets: [require("../../src/theme/preset.cjs")], content: [path.join(ROOT, "src/**/*.{js,jsx}")] }),
  ]).process(readFileSync(path.join(ROOT, "src/theme/theme.css"), "utf8") + "\n@tailwind base;@tailwind components;@tailwind utilities;", { from: undefined })).css;

  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const theme of ["light", "dark"]) {
      for (const collapsed of ["false", "true"]) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
        await page.route("http://shell.test/**", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><html class="${theme}"><style>${css}</style><div id="root"></div></html>` }));
        await page.goto("http://shell.test/");
        await page.evaluate(([t, c]) => { localStorage.setItem("theme", t); localStorage.setItem("vuscom.sidebar.collapsed", c); }, [theme, collapsed]);
        await page.addScriptTag({ content: js });
        await page.locator("main").waitFor();
        const r = await page.evaluate(() => {
          const main = document.querySelector("main");
          main.scrollTop = 2000;
          window.scrollTo(0, 1e6);
          const nav = document.querySelector(".border-r .overflow-y-auto"); // the menu, sidebar first in the page
          const column = nav.closest(".border-r");
          const b = column.getBoundingClientRect();
          return { main: main.scrollTop, page: window.scrollY, top: b.top, bottom: b.bottom, height: innerHeight, navScrolls: nav.scrollHeight > nav.clientHeight };
        });
        if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], `shell-${theme}-${collapsed}.png`) });
        console.log(theme, collapsed, JSON.stringify(r));
        assert.equal(r.main, 2000);
        assert.ok(r.navScrolls);
        assert.deepEqual([r.page, r.top, r.bottom], [0, 0, r.height]);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
