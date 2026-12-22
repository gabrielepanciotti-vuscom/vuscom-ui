import { renderHook, act } from "@testing-library/react";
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
  const {rerender,unmount} = renderHook(()=>useAggiornamentoVersione({id:"old",reload}));
  await act(async()=>{});
  expect(reload).not.toHaveBeenCalled();
  pathname = "/next";
  rerender();
  expect(reload).toHaveBeenCalledTimes(published==="new"?1:0);
  unmount();
  window.dispatchEvent(new Event("vite:preloadError"));
  expect(reload).toHaveBeenCalledTimes(published==="new"?1:0);
});
