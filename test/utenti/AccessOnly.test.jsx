import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GestioneUtenti } from "../../src/utenti/index.js";

const people = ["admin", "superadmin", "operator", "admin"].map((ruolo, id) =>
  ({ id, username: "demo" + id, ruolo, is_active: true }));
function mount(ruolo) {
  const client = { get: vi.fn(async url => url.includes("/cerca") ?
    [{id: 5, username: "new", is_active: true}] : people), post: vi.fn(), del: vi.fn() };
  render(<GestioneUtenti soloAccessi attore={{id: 0, ruolo}} nomePortale="Clienti" client={client} />);
  return client;
}
it.each(["viewer","operator","manager"])("denies %s before loading", role => {
  expect(mount(role).get).not.toHaveBeenCalled();
});
it.each([["admin",1],["superadmin",2]])("limits %s to editable roles", async (role,count) => {
  const client = mount(role);
  expect(await screen.findAllByText("Togli accesso")).toHaveLength(count);
  expect(screen.queryByText(/password|organigramma|nuovo utente|disattiva/i)).toBeNull();
  expect(screen.queryAllByRole("radio",{name:"admin"})).toHaveLength(count === 2 ? 2 : 0);
  fireEvent.change(screen.getByLabelText("Cerca persona"), {target:{value:"new"}});
  fireEvent.click(await screen.findByRole("radio",{name:"viewer"}));
  fireEvent.click(screen.getByText("Conferma"));
  await waitFor(() => expect(client.post).toHaveBeenCalledWith("/api/utenti/5/accesso",{ruolo:"viewer"}));
});
