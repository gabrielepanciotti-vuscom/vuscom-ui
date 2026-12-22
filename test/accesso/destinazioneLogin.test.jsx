import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccessoMicrosoft, destinazioneLogin } from "../../src/index.js";

const apriDocumento = (percorso) =>
  vi.stubGlobal("performance", {
    now: () => Date.now(),
    getEntriesByType: () => [{ name: `${window.location.origin}${percorso}` }],
  });
const vai = (url, state = null) => window.history.replaceState(state, "", url);

/** Clicks the Microsoft button, then loads the page the backend sends back. */
async function giroMicrosoft() {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ disponibile: true }) })));
  const originale = window.location;
  const assign = vi.fn();
  Object.defineProperty(window, "location", {
    configurable: true,
    value: { href: originale.href, origin: originale.origin, pathname: originale.pathname, search: originale.search, hash: originale.hash, assign },
  });
  try {
    const { unmount } = render(<AccessoMicrosoft />);
    await userEvent.click(await screen.findByRole("button", { name: /accedi con microsoft/i }));
    await waitFor(() => expect(assign).toHaveBeenCalled());
    unmount();
  } finally {
    Object.defineProperty(window, "location", { configurable: true, value: originale });
  }
  vai("/");
  apriDocumento("/");
}

beforeEach(() => {
  sessionStorage.clear();
  vai("/login");
  apriDocumento("/login");
});
afterEach(() => vi.unstubAllGlobals());

test("redirect to /login without state: back to the address the document was opened with", async () => {
  apriDocumento("/pratiche/12?tab=note#riga");
  await giroMicrosoft();
  expect(destinazioneLogin()).toBe("/pratiche/12?tab=note#riga");
  expect(destinazioneLogin()).toBeNull(); // read once
});

test("login drawn over the page, and router state.from", async () => {
  vai("/pratiche/7");
  await giroMicrosoft();
  expect(destinazioneLogin()).toBe("/pratiche/7");
  vai("/login", { usr: { from: { pathname: "/lead", search: "?q=1" } } });
  await giroMicrosoft();
  expect(destinazioneLogin()).toBe("/lead?q=1");
});

test("a retry after a Microsoft error keeps the first destination", async () => {
  vai("/pratiche/7");
  await giroMicrosoft();
  vai("/login#microsoft_errore=annullato");
  await giroMicrosoft();
  expect(destinazioneLogin()).toBe("/pratiche/7");
});

test("password login: no round trip, same answer", () => {
  apriDocumento("/pratiche/12");
  expect(destinazioneLogin()).toBe("/pratiche/12");
});

test.each([
  "https://evil.example/x", "//evil.example", "/\\evil.example", "/.//evil.example", "/\t/evil.example",
  "javascript:alert(1)", "/login", "/portale/login?x=1", "/", "/?accedi=microsoft", "/registrazione?token=abc",
])("not accepted as a destination: %j", (valore) => {
  sessionStorage.setItem("vuscomLoginDestinazione", valore);
  expect(destinazioneLogin()).toBeNull();
});

test("storage blocked by the browser: login still works", () => {
  vi.stubGlobal("sessionStorage", { getItem() { throw new Error("blocked"); } });
  expect(destinazioneLogin()).toBeNull();
});
