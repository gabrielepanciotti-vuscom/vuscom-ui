// With the catalogue running and Playwright installed, run:
// node test/browser/hero-layout.cjs [catalogue-url] [existing-screenshot-directory]
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

async function geometry(page) {
  return page.locator("[data-secondo]").evaluate((balance) => {
    const supply = balance.previousElementSibling;
    const rect = (el) => el.getBoundingClientRect();
    const a = rect(supply),
      b = rect(balance);
    const lists = [...balance.querySelectorAll("dl")];
    const overlaps = lists.some((list) =>
      [...list.children].some(
        (row) =>
          rect(row.firstElementChild).right >
            rect(row.lastElementChild).left + 1 ||
          rect(row.lastElementChild).right > b.right + 1,
      ),
    );
    return {
      flowsAligned:
        lists.length === 2 &&
        Math.abs(rect(lists[0]).top - rect(lists[1]).top) < 1,
      column: rect(balance.parentElement).width,
      sideBySide: Math.abs(a.top - b.top) < 1,
      separate: a.right <= b.left + 1 || a.bottom <= b.top + 1,
      overlaps,
      overflowing: document.documentElement.scrollWidth > innerWidth,
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const theme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 900 },
        reducedMotion: "reduce",
      });
      await page.addInitScript((theme) => {
        localStorage.setItem("theme", theme);
        localStorage.setItem("vuscom.sidebar.collapsed", "true");
      }, theme);
      await page.goto(process.argv[2] || "http://127.0.0.1:3399/?kit");
      const second = page.locator("[data-secondo]");
      await second.waitFor();
      assert.equal(
        await page
          .locator("html")
          .evaluate((el) => el.classList.contains("dark")),
        theme === "dark",
      );
      await page.evaluate(() => document.fonts.ready);
      // Reproduce the consumer's first grid track while preserving the catalogue's markup and typography.
      await second.evaluate((el) => {
        let grid = el.parentElement;
        while (!grid.className.includes("lg:grid-cols-"))
          grid = grid.parentElement;
        grid.dataset.heroFixture = "";
      });
      await page.addStyleTag({
        content:
          "@media(min-width:1024px){[data-hero-fixture]{grid-template-columns:500px minmax(0,1fr)}}",
      });
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const layout = await geometry(page);
        if (width === 1280) {
          assert.equal(layout.column, 500);
          assert.ok(layout.flowsAligned);
        }
        assert.equal(layout.sideBySide, width === 1280);
        assert.ok(layout.separate && !layout.overlaps && !layout.overflowing);
        if (process.argv[3]) {
          await page.screenshot({
            path: path.join(process.argv[3], `catalogo-${width}-${theme}.png`),
          });
        }
      }
      await page.setViewportSize({ width: 1280, height: 900 });
      // Same 500 px track, longer unbreakable content must wrap the metric blocks.
      await second
        .locator("dt")
        .first()
        .evaluate((el) => {
          el.textContent =
            "Risoluzione del contratto per cambio di intestatario";
        });
      assert.equal((await geometry(page)).sideBySide, false);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
