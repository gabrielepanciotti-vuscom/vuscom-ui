import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, afterEach } from "vitest";
import { GestioneUtenti } from "../../src/utenti/index.js";
import { testoOrigine, testoRegola } from "../../src/utenti/origine.js";

// Three layers step F: roles per area in the shared users page (owner decisions 05/12).
const DA_AREA = { fonte: "mapped", a_mano: null, da: "manager", area: "contact_center", area_nome: "Contact center", regola_area: "contact_center" };
const LAURA = {
  id: 7, username: "laura", email: "l@x.it", nome: "Laura", cognome: "Bianchi", is_active: true, last_login: null,
  ruolo: "admin", origine: DA_AREA,
  organigramma: { generale: "viewer", aree: [{ area: "contact_center", nome: "Contact center", ruolo: "manager" }] },
  altri_portali: [{ portale: "offerte", ruolo: "operator", origine: { ...DA_AREA, regola_area: null } }],
};
const AREE = { aree: [{ area: "contact_center", nome: "Contact center" }, { area: "back_office", nome: "Back office" }] };

function makeClient(puoModificare) {
  return {
    get: vi.fn((p) => Promise.resolve(p.endsWith("/aree") ? { ...AREE, puo_modificare: puoModificare } : p.includes("/richieste") ? [] : [LAURA])),
    post: vi.fn().mockResolvedValue({}),
    put: vi.fn((p, body) => Promise.resolve(body.anteprima ? { cambi: [{ portale: "offerte", prima: "operator", dopo: null }] } : {})),
    del: vi.fn().mockResolvedValue({}),
  };
}
const pagina = (client, ruolo = "admin") =>
  render(<GestioneUtenti portale="outbound" nomePortale="Campagne" client={client} attore={{ id: 1, ruolo }} />);

afterEach(() => window.history.replaceState(null, "", "/"));

describe("source of the role", () => {
  it("says it short in the list and long in the panel", () => {
    expect(testoOrigine(DA_AREA)).toBe("da Contact center");
    expect(testoOrigine(DA_AREA, true)).toBe("da manager in Contact center");
    expect(testoOrigine({ fonte: "mapped", da: "viewer", area: null })).toBe("da ruolo generale");
    expect(testoOrigine({ fonte: "manual", a_mano: "none" })).toBe("nessun accesso, a mano");
    expect(testoRegola({ ...DA_AREA, regola_area: null }, "operator", "Hub Offerte")).toBe("regola di Hub Offerte: manager · qualunque area → operator");
  });
});

describe("roles per area", () => {
  it("shows the source and the areas in the list (decision «in-elenco»)", async () => {
    pagina(makeClient(true));
    const riga = (await screen.findByText("Laura Bianchi")).closest("tr");
    expect(within(riga).getByText("da Contact center")).toBeInTheDocument();
    expect(within(riga).getByText("Contact center · manager")).toBeInTheDocument();
    expect(within(riga).getByText("Generale · viewer")).toBeInTheDocument();
  });

  it("opens the panel from the URL and puts it there", async () => {
    window.history.replaceState(null, "", "/utenti?utente=7");
    pagina(makeClient(true));
    expect(await screen.findByText("Ruolo effettivo per portale")).toBeInTheDocument();
    expect(screen.getByText("regola di Campagne: manager · Contact center → admin")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Chiudi il pannello" }));
    expect(window.location.search).toBe("");
    await userEvent.click(screen.getByRole("button", { name: "Ruoli e accessi" }));
    expect(window.location.search).toBe("?utente=7");
  });

  it("lets an admin change the org chart after reviewing the touched portals", async () => {
    const client = makeClient(true);
    window.history.replaceState(null, "", "/?utente=7");
    pagina(client);
    const gruppo = await screen.findByRole("radiogroup", { name: "Ruolo in Contact center" });
    await userEvent.click(within(gruppo).getByRole("radio", { name: "Viewer" }));
    await userEvent.click(screen.getByRole("button", { name: "Rivedi e salva" }));
    expect(await screen.findByText("Hub Offerte: operator → nessuno")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Conferma" }));
    await waitFor(() => expect(client.put).toHaveBeenLastCalledWith("/api/utenti/7/organigramma",
      { generale: "viewer", aree: [{ area: "contact_center", ruolo: "viewer" }], anteprima: false }));
  });

  it("shows the org chart read-only to a manager (decision «chi-modifica» = admin)", async () => {
    window.history.replaceState(null, "", "/?utente=7");
    pagina(makeClient(false), "manager");
    expect(await screen.findByText("Solo admin e superadmin cambiano l'organigramma.")).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Ruolo generale" })).toBeNull();
  });

  it("«Nessun accesso qui» asks for the by-hand no, «Torna al calcolo» drops it", async () => {
    const client = makeClient(true);
    client.get = vi.fn((p) => Promise.resolve(p.endsWith("/aree") ? AREE : p.includes("/richieste") ? []
      : [{ ...LAURA, ruolo: null, origine: { fonte: "manual", a_mano: "none" } }]));
    window.history.replaceState(null, "", "/?utente=7");
    pagina(client);
    await userEvent.click(await screen.findByRole("button", { name: "Torna al calcolo" }));
    expect(client.del).toHaveBeenCalledWith("/api/utenti/7/a-mano");
    expect(screen.queryByRole("button", { name: "Nessun accesso qui" })).toBeNull();
  });
});
