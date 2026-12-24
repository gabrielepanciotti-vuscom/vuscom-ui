import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, preview } from "vite";

/** The catalogue built once, then served: the dev server compiled every module at each page and timed out on a busy machine. */
export const serve = async () => {
  const outDir = await mkdtemp(join(tmpdir(), "vuscom-ui-catalogue-"));
  const built = { root: "catalogo", logLevel: "error", mode: "development", build: { outDir, minify: false } };
  await build(built);
  const server = await preview({ ...built, preview: { host: "127.0.0.1", port: 0 } });
  return { resolvedUrls: server.resolvedUrls, close: async () => { await server.close(); await rm(outDir, { recursive: true, force: true }); } };
};

// On a box where containers come and go Chrome drops requests (ERR_NETWORK_CHANGED) and a module is missing: load again.
// A loaded server serves the catalogue slowly: the waits are long, the checks are the same.
export const open = async (page, testId, go) => {
  page.setDefaultNavigationTimeout(120_000);
  for (let left = 4; ; left -= 1) {
    let lost = false;
    const seen = (r) => { lost ||= /ERR_NETWORK_CHANGED/.test(r.failure()?.errorText); };
    page.on("requestfailed", seen);
    await go();
    const there = await page.getByTestId(testId).waitFor({ timeout: 45_000 }).then(() => true, () => false);
    page.off("requestfailed", seen);
    if (there) return;
    assert.ok(lost && left > 0, "the page does not show");
  }
};
