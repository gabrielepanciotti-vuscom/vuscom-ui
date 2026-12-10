import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useUtenti } from "../../src/utenti/useUtenti.js";
import { SCALA_INTERNA, ruoliAssegnabili, livello, eLaterale, etichettaRuolo, ETICHETTE_PORTALE } from "../../src/utenti/ruoli.js";

describe("useUtenti", () => {
  it("loads the list and reloads with the disabled flag", async () => {
    const client = { get: vi.fn().mockResolvedValue([{ id: 1, username: "mario" }]) };
    const { result, rerender } = renderHook((p) => useUtenti(p), {
      initialProps: { client, basePath: "/api/utenti", includiDisattivati: false },
    });
    expect(result.current.caricando).toBe(true);
    await waitFor(() => expect(result.current.caricando).toBe(false));
    expect(result.current.utenti).toHaveLength(1);
    expect(client.get).toHaveBeenCalledWith("/api/utenti?includi_disattivati=false");

    rerender({ client, basePath: "/api/utenti", includiDisattivati: true });
    await waitFor(() =>
      expect(client.get).toHaveBeenCalledWith("/api/utenti?includi_disattivati=true"),
    );
  });

  it("exposes the error message and recovers on ricarica", async () => {
    const err = Object.assign(new Error("boom"), { status: 403, body: { detail: "Serve almeno manager" } });
    const client = { get: vi.fn().mockRejectedValueOnce(err).mockResolvedValueOnce([]) };
    const { result } = renderHook(() =>
      useUtenti({ client, basePath: "/api/utenti", includiDisattivati: false }),
    );
    await waitFor(() => expect(result.current.errore).toBe("Serve almeno manager"));
    await act(() => result.current.ricarica());
    expect(result.current.errore).toBeNull();
    expect(result.current.utenti).toEqual([]);
  });
});

describe("ruoli", () => {
  it("limits assignable roles by actor level", () => {
    expect(ruoliAssegnabili("manager")).toEqual(["viewer", "operator", "manager"]);
    expect(ruoliAssegnabili("operator")).toEqual(["viewer", "operator"]);
    expect(ruoliAssegnabili("admin")).toEqual(["viewer", "operator", "manager", "admin", "supplier"]);
    expect(ruoliAssegnabili("superadmin")).toEqual(["viewer", "operator", "manager", "admin", "superadmin", "supplier"]);
    expect(livello("billing")).toBe(0);
    expect(eLaterale("billing")).toBe(false);
    expect(etichettaRuolo("billing")).toBe("billing");
    expect(eLaterale("supplier")).toBe(true);
    expect(livello("supplier")).toBe(1);
    expect(etichettaRuolo("supplier")).toBe("Fornitore");
    expect(SCALA_INTERNA).not.toContain("supplier");
    expect(livello("boh")).toBe(0);
  });
});

describe("ETICHETTE_PORTALE", () => {
  it("shows Outbound under its visible name, keeping the technical key", () => {
    expect(ETICHETTE_PORTALE.outbound).toBe("Campagne");
  });
});
