// Common pieces of a tool page in a real browser: catalogue ?struttura, 1440 and 390, light and dark.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
import { open } from "./open.mjs";

const SHOTS = process.env.STRUCTURE_SHOTS;
const server = await createServer({ root: "catalogo", logLevel: "error", server: { host: "127.0.0.1", port: 0 } });
let browser;

// Contrast of an element's text on its painted background, opacity included.
const contrast = (l) => l.evaluate((e) => {
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const layers = [];
  let opacity = 1;
  for (let n = e; n; n = n.parentElement) {
    layers.unshift(getComputedStyle(n).backgroundColor);
    opacity *= Number(getComputedStyle(n).opacity);
  }
  const lum = (colors) => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1, 1);
    colors.forEach((c, i) => { ctx.globalAlpha = i === layers.length ? opacity : 1; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); });
    const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(layers), lum([...layers, getComputedStyle(e).color])].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
});
const height = async (l) => (await l.boundingBox()).height;

try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const width of [1440, 390]) for (const colorScheme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, "stretta", () => page.goto(`${server.resolvedUrls.local[0]}?struttura`));
    const narrow = page.getByTestId("stretta");
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/vus-${width}-${colorScheme}.png`, fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, "sideways scroll");
    for (const v of ["primary", "secondary", "outline", "ghost", "destructive"]) {
      const c = await contrast(page.getByTestId(`off-${v}`));
      assert.ok(c >= (v === "ghost" ? 3 : 4.5), `${colorScheme}: disabled ${v} ${c.toFixed(2)}`);
    }
    const box = await narrow.evaluate((card) => {
      const range = document.createRange();
      range.selectNodeContents(card.querySelector("h3"));
      const t = range.getBoundingClientRect();
      const a = card.querySelector("[data-card-actions]").getBoundingClientRect();
      return { over: t.right > a.left && t.left < a.right && t.bottom > a.top && t.top < a.bottom, out: Math.max(t.right, a.right) > card.getBoundingClientRect().right };
    });
    assert.deepEqual(box, { over: false, out: false }, "narrow card header");

    const list = page.getByTestId("lista"), detail = page.getByTestId("dettaglio");
    const row = list.getByRole("button", { name: "Bozza 2", exact: true });
    if (width === 1440) {
      assert.equal(await height(list), await height(detail));
      assert.ok(await height(list) <= 480);
      await row.click();
      await detail.getByRole("heading", { name: "Bozza 2" }).waitFor();
      assert.ok(await list.isVisible());
    } else {
      assert.ok(await height(page.getByTestId("off-primary")) >= 40);
      assert.ok(!(await detail.isVisible()));
      await row.click();
      await list.waitFor({ state: "hidden" });
      const back = page.getByRole("button", { name: "Torna alla lista" });
      assert.ok(await back.evaluate((e) => e === document.activeElement), "focus on back");
      await page.keyboard.press("Enter");
      await list.waitFor();
      assert.ok(await row.evaluate((e) => e === document.activeElement), "focus back on the row");
    }
    const rows = () => list.getByRole("button", { name: /^Approva/ }).count();
    const before = await rows();
    const sent = page.getByRole("button", { name: /^Inviato/ });
    await sent.focus();
    await page.keyboard.press("Enter");
    assert.equal(await sent.getAttribute("aria-pressed"), "true");
    assert.ok(await rows() < before, "the strip filters");
    assert.deepEqual(errors, []);
    console.log("ok", width, colorScheme);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
