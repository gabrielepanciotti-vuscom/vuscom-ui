// StepChain, DayTrack, Roadmap and sized cards in a real browser: catalogue ?plancia, 1440 and 390, light and dark.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { createServer } from "vite";
import { open } from "./open.mjs";

const SHOTS = process.env.STRUCTURE_SHOTS;
const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const server = await createServer({ root: "catalogo", logLevel: "error", server: { host: "127.0.0.1", port: 0 } });
let browser;
const width = async (l) => (await l.boundingBox()).width;

try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const cases = [1440, 390].flatMap((w) => ["light", "dark"].map((colorScheme) => [w, colorScheme]));
  await Promise.all(cases.map(async ([w, colorScheme]) => {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, colorScheme, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, "steps", () => page.goto(`${server.resolvedUrls.local[0]}?plancia`));
    const steps = page.getByTestId("steps");
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/vus-plancia-${w}-${colorScheme}.png`, fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, "sideways scroll");
    await page.addScriptTag({ path: axe });
    const found = await page.evaluate(async () => (await window.axe.run("#plancia", { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })).violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target} ${n.failureSummary}`)));
    assert.deepEqual(found, [], "axe");

    // one step open at a time, in place
    const broken = steps.getByText("Il database non risponde");
    assert.ok(await broken.isVisible());
    await steps.getByRole("button", { name: /Scarica i file/ }).click();
    await broken.waitFor({ state: "hidden" });

    // a stage filters the list under the roadmap, a second press frees it
    const stage = page.getByTestId("stages").getByRole("button", { name: /Import dei file/ });
    const rows = page.getByTestId("work").getByRole("listitem");
    await stage.click();
    assert.equal(await rows.count(), 2);
    await stage.press("Enter");
    assert.equal(await rows.count(), 4);

    const day = page.getByTestId("day");
    const run = day.getByRole("button", { name: "Risposte alle richieste del portale clienti, 08:06, riuscito" });
    const size = day.getByRole("button", { name: /^Dimensione/ });
    if (w === 1440) {
      await run.click();
      assert.equal(await run.getAttribute("aria-pressed"), "true");
      // the size changes for real and is still there after a reload
      const before = await width(day);
      await size.click();
      const menu = await page.getByRole("menu").boundingBox();
      assert.ok(menu.x >= 0 && menu.x + menu.width <= w, "menu inside the page");
      await page.getByRole("menuitemradio", { name: /Intera/ }).click();
      assert.ok(await width(day) > before * 1.3);
      await open(page, "steps", () => page.reload());
      assert.ok(await width(day) > before * 1.3, "size remembered");
      // overlapping stages of a project never cover each other
      const boxes = await page.getByTestId("projects").locator("button[data-bar^=p2]").evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.top, r.bottom]));
      assert.ok(boxes[0][1] <= boxes[1][0], "bars overlap");
    } else {
      assert.equal(await run.count(), 0);
      assert.ok(!(await size.isVisible()));
      for (const b of await page.locator("#plancia button:visible").all()) assert.ok((await b.boundingBox()).height >= 40, await b.textContent());
    }
    assert.deepEqual(errors, []);
    console.log("ok", w, colorScheme);
    await page.close();
  }));
  // Between the phone and the desktop: a card may be narrow on a wide window.
  for (const w of [767, 768, 1024]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
    await open(page, "steps", () => page.goto(`${server.resolvedUrls.local[0]}?plancia`));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/vus-plancia-${w}-light.png`, fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `sideways scroll ${w}`);
    for (const id of ["day", "stages", "projects"]) {
      const card = page.getByTestId(id);
      const box = await card.boundingBox();
      const track = await card.locator(id === "day" ? "[data-now]" : "[data-today]").first().locator("..").boundingBox();
      assert.ok(track.width > 300, `${id} ${w}: track ${track.width}`);
      for (const m of await card.locator("[data-milestone], [data-week]").all()) {
        const b = await m.boundingBox();
        assert.ok(b.x >= box.x && b.x + b.width <= box.x + box.width + 1, `${id} ${w}: label out of the card`);
      }
    }
    if (w < 1024) for (const b of await page.getByTestId("day").locator("li button").all()) assert.ok((await b.boundingBox()).height >= 40);
    console.log("ok", w);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
