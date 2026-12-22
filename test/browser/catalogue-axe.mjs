import { createRequire } from "node:module";
import { chromium } from "playwright";
import { createServer } from "vite";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const server = await createServer({
  root: "catalogo", logLevel: "error", server: { host: "127.0.0.1", port: 0 },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const width of [1440, 390]) {
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 }, colorScheme, reducedMotion: "reduce",
      });
      page.on("pageerror", error => {
        console.error(error.message);
        process.exitCode = 1;
      });
      await page.goto(server.resolvedUrls.local[0]);
      for (const id of ["login", "registration", "reset"]) {
        await page.locator(`#${id} input[type=password]`).first().waitFor();
      }
      await page.locator("#users tbody").getByText("luca@example.org").waitFor();
      await page.locator(colorScheme === "dark" ? "html.dark" : "html:not(.dark)").waitFor();
      await page.addScriptTag({ path: axe });
      const { violations, size } = await page.evaluate(async tags => {
        await document.fonts.ready;
        const main = document.querySelector("main");
        const size = Math.max(main.getBoundingClientRect().width, main.scrollWidth);
        const { violations } = await window.axe.run(document, {
          runOnly: { type: "tag", values: tags }, resultTypes: ["violations"],
        });
        return { violations, size };
      }, tags);
      console.log(width, colorScheme, "main", size, "violations", violations.length);
      if (violations.length || (width === 390 && size > width)) process.exitCode = 1;
      for (const { id, nodes } of violations) {
        for (const node of nodes) console.error(id, node.target, node.failureSummary);
      }
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await server.close();
}
