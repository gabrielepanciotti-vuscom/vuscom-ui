// Run from the package root with node test/browser/sso-logout.mjs.
import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "playwright";

const output = await build({
  entryPoints: ["src/accesso/sessioneVuscom.js"],
  bundle: true,
  jsx: "automatic",
  format: "iife",
  globalName: "SSO",
  write: false,
});
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage();
  let attempts = 0;
  let exchanges = 0;
  let settle;
  const pending = new Promise((resolve) => { settle = resolve; });
  await page.route("https://ui.test/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/esci")) {
      attempts++;
      if (attempts === 1) await pending;
      return route.fulfill({ status: attempts === 1 ? 503 : 204 });
    }
    if (path.endsWith("/scambia")) {
      exchanges++;
      return route.fulfill({ json: { token: "new" } });
    }
    if (path === "/ui.js") {
      return route.fulfill({ body: output.outputFiles[0].text, contentType: "text/javascript" });
    }
    return route.fulfill({
      body: '<html><body><script src="/ui.js"></script></body></html>',
      contentType: "text/html",
    });
  });
  await page.goto("https://ui.test/");
  await page.evaluate(() => { window.pending = SSO.esciSessioneVuscom(); });
  assert.equal(await page.evaluate(() => SSO.scambiaSessioneVuscom()), null);
  settle();
  assert.equal(await page.evaluate(() => window.pending), false);
  await page.getByRole("alert").waitFor();

  // Existing portal callers redirect to login regardless of the return value.
  await page.goto("https://ui.test/login");
  assert.equal(await page.evaluate(() => SSO.scambiaSessioneVuscom()), null);
  assert.equal(exchanges, 0);
  await page.getByRole("button", { name: /Riprova/ }).click();
  await page.getByRole("alert").waitFor({ state: "detached" });
  assert.equal(attempts, 2);
  assert.deepEqual(await page.evaluate(() => SSO.scambiaSessioneVuscom()), { token: "new" });
} finally {
  await browser.close();
}
