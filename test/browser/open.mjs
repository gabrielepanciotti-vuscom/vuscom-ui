import assert from "node:assert/strict";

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
