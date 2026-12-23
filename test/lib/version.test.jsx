import { renderHook, act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { versionPlugin } from "../../bin/version.mjs";
import { useAggiornamentoVersione } from "../../src/lib/useAggiornamentoVersione.js";

let pathname = "/";
vi.mock("react-router-dom", () => ({useLocation: () => ({pathname})}));
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); pathname = "/"; });

it("embeds the same id as the published asset", () => {
  const plugin = versionPlugin();
  const emitFile = vi.fn();
  plugin.generateBundle.call({emitFile});
  expect(emitFile).toHaveBeenCalledWith({type:"asset",fileName:"version.json",
    source:JSON.stringify({id:JSON.parse(plugin.config().define.__VUSCOM_BUILD_ID__)})});
});

it.each(["old","new",null])("checks %s on navigation only", async published => {
  vi.stubGlobal("fetch",vi.fn(async()=>({ok:true,json:async()=>({id:published})})));
  const reload = vi.fn();
  const {rerender,unmount} = renderHook(()=>useAggiornamentoVersione({id:"old",reload,hasUnsavedChanges:()=>false}));
  await act(async()=>{});
  expect(reload).not.toHaveBeenCalled();
  pathname = "/next";
  rerender();
  expect(reload).toHaveBeenCalledTimes(published==="new"?1:0);
  unmount();
  window.dispatchEvent(new Event("vite:preloadError"));
  expect(reload).toHaveBeenCalledTimes(published==="new"?1:0);
});

// --- unsaved changes: the page never reloads on its own -------------------------------------

function Portal({ reload, options }) {
  const notice = useAggiornamentoVersione({ id: "old", reload, ...options });
  const [draft, setDraft] = useState("");
  return (
    <>
      <input aria-label="Nota" value={draft} onChange={(e) => setDraft(e.target.value)} />
      {notice}
    </>
  );
}

const publish = (id) =>
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ id }) })));

const missingChunk = () => {
  const event = new Event("vite:preloadError", { cancelable: true });
  act(() => { window.dispatchEvent(event); });
  return event;
};

const NOT_SAFE = [
  ["unsaved", { hasUnsavedChanges: () => true }],
  ["cannot tell", {}],
  ["undefined answer", { hasUnsavedChanges: () => undefined }],
  ["check that throws", { hasUnsavedChanges: () => { throw new Error("x"); } }],
];

describe.each(NOT_SAFE)("%s", (_, options) => {
  it("navigation shows the notice, the person decides, the draft stays", async () => {
    publish("new");
    const reload = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Portal reload={reload} options={options} />);
    await user.type(screen.getByLabelText("Nota"), "bozza");
    expect(screen.queryByRole("alert")).toBeNull();
    pathname = "/next";
    rerender(<Portal reload={reload} options={options} />);
    expect(reload).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Più tardi" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText("Nota")).toHaveValue("bozza");
    pathname = "/third";
    rerender(<Portal reload={reload} options={options} />);
    expect(reload).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Ricarica ora" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("a missing chunk shows the notice and leaves the error to the portal", async () => {
    publish("old");
    const reload = vi.fn();
    render(<Portal reload={reload} options={options} />);
    await act(async () => {});
    expect(missingChunk().defaultPrevented).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("nuova versione");
  });
});

it("a missing chunk with nothing unsaved reloads once per build", async () => {
  publish("old");
  const reload = vi.fn();
  render(<Portal reload={reload} options={{ hasUnsavedChanges: () => false }} />);
  await act(async () => {});
  expect(missingChunk().defaultPrevented).toBe(true);
  expect(missingChunk().defaultPrevented).toBe(false);
  expect(reload).toHaveBeenCalledTimes(1);
});
