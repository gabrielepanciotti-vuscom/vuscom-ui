import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DataTableCards from "../../src/organisms/DataTableCards.jsx";

test("rende una Card accessibile con etichetta e valore per ogni colonna", async () => {
  const onRowClick = vi.fn();
  const riga = { id: 1, nome: "Ada", ruolo: "Tecnica" };
  render(
    <DataTableCards
      columns={[
        { key: "nome", header: "Nome" },
        { key: "ruolo", header: "Ruolo", cell: (r) => <strong>{r.ruolo}</strong> },
      ]}
      rows={[riga]}
      rowKey={(r) => r.id}
      massimi={{}}
      onRowClick={onRowClick}
    />,
  );
  const card = screen.getByRole("button", { name: /nome.*ada.*ruolo.*tecnica/i });
  await userEvent.keyboard("{Tab}{Enter}");
  expect(onRowClick).toHaveBeenCalledWith(riga);
  expect(card).toHaveClass("focus-visible:ring-2");
});

test("srOnly keeps the mobile label accessible and gives actions the full row", () => {
  render(
    <DataTableCards
      columns={[
        { key: "name", header: "Nome" },
        {
          key: "actions",
          header: "Azioni",
          srOnly: true,
          cell: () => <button type="button">Apri</button>,
        },
      ]}
      rows={[{ id: 1, name: "Ada" }]}
      rowKey={(row) => row.id}
      massimi={{}}
    />,
  );
  expect(screen.getByText("Azioni", { selector: "dt" })).toHaveClass("sr-only");
  const action = screen.getByRole("button", { name: "Apri" });
  expect(action.closest("dd")).toHaveClass("col-span-2");
  expect(screen.getByText("Nome")).not.toHaveClass("sr-only");
  expect(screen.getByText("Ada")).not.toHaveClass("col-span-2");
});
