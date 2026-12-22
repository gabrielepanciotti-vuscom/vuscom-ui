import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppShell } from "../../src/index.js";
import { SegnalazioniProvider, azioniSegnalazioni } from "../../src/segnalazioni/index.js";

test("on a phone, starting a report closes the menu that covers the page", async () => {
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ abilitato: true }) });
  render(
    <MemoryRouter>
      <SegnalazioniProvider fetchImpl={fetchImpl}>
        <AppShell sidebar={{ appName: "Prova", nav: [] }} azioniSidebar={azioniSegnalazioni}>
          pagina
        </AppShell>
      </SegnalazioniProvider>
    </MemoryRouter>,
  );
  const burger = screen.getByRole("button", { name: "Apri menu" });
  await userEvent.click(burger);
  expect(burger).toHaveAttribute("aria-expanded", "true");
  const pannello = within(document.getElementById(burger.getAttribute("aria-controls")));
  await userEvent.click(await pannello.findByRole("button", { name: "Segnala un problema" }));
  await waitFor(() => expect(burger).toHaveAttribute("aria-expanded", "false"));
});
