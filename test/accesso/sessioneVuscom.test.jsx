import { act, fireEvent, renderHook, screen, waitFor } from "@testing-library/react";
import { esciSessioneVuscom, scambiaSessioneVuscom, useSessioneVuscom } from "../../src/index.js";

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
  expect(fetch).toHaveBeenCalledWith("/custom/esci", { method: "POST", credentials: "same-origin" });
  expect(screen.queryByRole("alert")).toBeNull();
  vi.stubGlobal("fetch", risposta(200, { token: "new" }));
  expect(await scambiaSessioneVuscom(options)).toEqual({ token: "new" });
});
