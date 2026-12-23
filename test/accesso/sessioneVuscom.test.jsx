import { act, fireEvent, renderHook, screen, waitFor } from "@testing-library/react";
import { esciSessioneVuscom, scambiaSessioneVuscom, useSessioneVuscom } from "../../src/index.js";
import { clearLogoutNotice } from "../../src/accesso/logoutNotice.jsx";

function risposta(status, body = {}) {
  return vi.fn(async () => ({ ok: status < 400, status, json: async () => body }));
}

afterEach(() => vi.unstubAllGlobals());

test("sessione valida: onAccesso riceve la risposta di login", async () => {
  vi.stubGlobal("fetch", risposta(200, { token: "t" }));
  const onAccesso = vi.fn();
  const { result } = renderHook(() => useSessioneVuscom({ autenticato: false, onAccesso }));
  expect(result.current.verificando).toBe(true);
  await waitFor(() => expect(result.current.verificando).toBe(false));
  expect(onAccesso).toHaveBeenCalledWith({ token: "t" });
  expect(fetch).toHaveBeenCalledWith("/api/auth/sso/scambia", { method: "POST", credentials: "same-origin" });
});

test("nessuna sessione (401): niente onAccesso, si mostra il login", async () => {
  vi.stubGlobal("fetch", risposta(401));
  const onAccesso = vi.fn();
  const { result } = renderHook(() => useSessioneVuscom({ autenticato: false, onAccesso }));
  await waitFor(() => expect(result.current.verificando).toBe(false));
  expect(onAccesso).not.toHaveBeenCalled();
});

test("già autenticato: nessuna chiamata", () => {
  vi.stubGlobal("fetch", risposta(200));
  const { result } = renderHook(() => useSessioneVuscom({ autenticato: true }));
  expect(result.current.verificando).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});

test("401 contemporanei condividono un solo scambio", async () => {
  vi.stubGlobal("fetch", risposta(200, { token: "t" }));
  const [a, b] = await Promise.all([scambiaSessioneVuscom(), scambiaSessioneVuscom()]);
  expect(a).toEqual({ token: "t" });
  expect(b).toEqual({ token: "t" });
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("rete giù: null, ed esci non solleva", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
  expect(await scambiaSessioneVuscom()).toBeNull();
  await act(async () => { expect(await esciSessioneVuscom()).toBe(false); });
  expect(screen.getByRole("alert")).toBeVisible();
  vi.stubGlobal("fetch", risposta(204));
  await act(async () => { expect(await esciSessioneVuscom()).toBe(true); });
});

test("uscita durante uno scambio: la risposta in ritardo non rientra", async () => {
  const attese = [];
  vi.stubGlobal("fetch", vi.fn((url) => url.endsWith("/esci")
    ? Promise.resolve({ ok: true, status: 204 })
    : new Promise((ok) => attese.push(() => ok({ ok: true, status: 200, json: async () => ({ token: "t" }) })))));
  const prima = scambiaSessioneVuscom();
  const uscita = esciSessioneVuscom();
  const durante = scambiaSessioneVuscom(); // a 401 of the page closing down
  await uscita;
  attese.forEach((rispondi) => rispondi());
  expect(await prima).toBeNull();
  expect(await durante).toBeNull();
  // a login afterwards starts from a fresh exchange
  const dopo = scambiaSessioneVuscom();
  attese.at(-1)();
  expect(await dopo).toEqual({ token: "t" });
});

test("no exchange or login during pending logout, even with repeated clicks", async () => {
  let finish;
  vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { finish = resolve; })));
  const pending = esciSessioneVuscom();
  expect(esciSessioneVuscom()).toBe(pending);
  expect(await scambiaSessioneVuscom()).toBeNull();
  const onAccesso = vi.fn();
  const { result } = renderHook(() => useSessioneVuscom({ autenticato: false, onAccesso }));
  await waitFor(() => expect(result.current.verificando).toBe(false));
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(onAccesso).not.toHaveBeenCalled();
  finish({ status: 204 });
  expect(await pending).toBe(true);
});

test("503 blocks automatic login and offers retry on the same endpoint", async () => {
  vi.stubGlobal("fetch", risposta(503));
  const options = { base: "/custom" };
  await act(async () => { expect(await esciSessioneVuscom(options)).toBe(false); });
  expect(screen.getByRole("alert")).toHaveTextContent("non confermata");
  await act(async () => { expect(await scambiaSessioneVuscom(options)).toBeNull(); });
  expect(fetch).toHaveBeenCalledTimes(1);
  vi.stubGlobal("fetch", risposta(204));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Riprova/ })); });
  expect(fetch).toHaveBeenCalledWith("/custom/esci", expect.objectContaining({
    method: "POST", credentials: "same-origin", headers: { "X-SSO-Logout": "1" },
  }));
  expect(screen.queryByRole("alert")).toBeNull();
  vi.stubGlobal("fetch", risposta(200, { token: "new" }));
  expect(await scambiaSessioneVuscom(options)).toEqual({ token: "new" });
});

describe("logout tickets and time limit", () => {
  let sso;
  // A fresh module graph is what a page reload looks like (sessionStorage survives).
  async function ricarica() {
    sso?.avviso.clearLogoutNotice();
    vi.resetModules();
    sso = {
      ...(await import("../../src/accesso/sessioneVuscom.js")),
      avviso: await import("../../src/accesso/logoutNotice.jsx"),
    };
  }
  const biglietto = (valore) => {
    document.cookie = `vuscom_sso_logout=${valore}; path=/${valore ? "" : "; max-age=0"}`;
  };
  const inviato = (n = -1) => fetch.mock.calls.at(n)[1].headers?.["X-SSO-Logout"];
  const esci = () => act(async () => sso.esciSessioneVuscom());
  const riprova = () => act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Riprova/ }));
  });

  beforeEach(async () => {
    act(() => clearLogoutNotice());
    sso = undefined;
    await ricarica();
  });
  afterEach(() => {
    act(() => sso.avviso.clearLogoutNotice());
    vi.useRealTimers();
    vi.restoreAllMocks();
    biglietto("");
    sessionStorage.clear();
  });

  test.each([
    ["honours", (_url, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("abort"))))],
    ["ignores", () => new Promise(() => {})],
  ])("a request that never settles and %s abort fails after 5 s", async (_, fetchMuto) => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(fetchMuto));
    let esito;
    act(() => { sso.esciSessioneVuscom().then((v) => { esito = v; }); });
    await act(() => vi.advanceTimersByTimeAsync(4999));
    expect(esito).toBeUndefined();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(esito).toBe(false);
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(screen.getByRole("button", { name: /Riprova/ })).toBeEnabled();
    vi.stubGlobal("fetch", risposta(204));
    await riprova();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test.each([false, true])("notice retry never sends the newer session (reload: %s)", async (reload) => {
    biglietto("old.a-1_b");
    vi.stubGlobal("fetch", risposta(503));
    await esci();
    expect(inviato()).toBe("old.a-1_b");
    biglietto("new");
    if (reload) {
      await ricarica();
      await act(async () => { await sso.scambiaSessioneVuscom(); });
    }
    vi.stubGlobal("fetch", risposta(204));
    await riprova();
    expect(inviato()).toBe("old.a-1_b");
    expect(sessionStorage.getItem("vuscom.sso.logoutUnconfirmed")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("app logout of a newer session closes both, without duplicates", async () => {
    vi.stubGlobal("fetch", risposta(503));
    biglietto("old");
    await esci();
    biglietto("new");
    await esci();
    await esci();
    expect(inviato()).toBe("old,new");
    expect(sessionStorage.getItem("vuscom.sso.logoutUnconfirmed")).toBe("old,new");
  });

  test("app logout while a retry is in flight still closes the newer session", async () => {
    vi.stubGlobal("fetch", risposta(503));
    biglietto("old");
    await esci();
    const attese = [];
    vi.stubGlobal("fetch", vi.fn(() => new Promise((ok) => attese.push(ok))));
    await riprova();
    biglietto("new");
    let uscita;
    act(() => { uscita = sso.esciSessioneVuscom(); });
    expect(inviato()).toBe("old,new");
    await act(async () => { attese[0]({ status: 204 }); });
    expect(sessionStorage.getItem("vuscom.sso.logoutUnconfirmed")).toBe("old,new");
    await act(async () => { attese[1]({ status: 204 }); await uscita; });
    expect(sessionStorage.getItem("vuscom.sso.logoutUnconfirmed")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("no readable ticket: first attempt without header, retry with \"1\"", async () => {
    vi.stubGlobal("fetch", risposta(503));
    await esci();
    expect(inviato()).toBeUndefined();
    expect(sessionStorage.getItem("vuscom.sso.logoutUnconfirmed")).toBe("1");
    biglietto("new");
    await riprova();
    expect(inviato()).toBe("1");
  });

  test("storage disabled: the ticket is kept in memory", async () => {
    for (const metodo of ["getItem", "setItem", "removeItem"]) {
      vi.spyOn(Storage.prototype, metodo).mockImplementation(() => { throw new Error("denied"); });
    }
    biglietto("old");
    vi.stubGlobal("fetch", risposta(503));
    await esci();
    biglietto("new");
    vi.stubGlobal("fetch", risposta(204));
    await riprova();
    expect(inviato()).toBe("old");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
