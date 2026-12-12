import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { DataTable } from "../../src/index.js";

const COLONNE = [
  { key: "cliente", header: "Cliente", editable: true },
  { key: "cod", header: "POD" },
  { key: "consumo", header: "Consumo", editable: true, editType: "number", align: "right" },
];
const RIGHE = [
  { id: 1, cliente: "Panificio", cod: "IT001", consumo: 100 },
  { id: 2, cliente: "Officine", cod: "IT002", consumo: 200 },
];

function monta(props) {
  const onCellSave = vi.fn().mockResolvedValue();
  const onRowClick = vi.fn();
  render(
    <DataTable
      columns={COLONNE}
      rows={RIGHE}
      rowKey={(r) => r.id}
      caption="Forniture"
      onCellSave={onCellSave}
      onRowClick={onRowClick}
      {...props}
    />,
  );
  return { onCellSave, onRowClick };
}
const cella = (testo) => screen.getByText(testo).closest("td");

test("no edit button without editable columns or without onCellSave", () => {
  render(<DataTable columns={COLONNE} rows={RIGHE} rowKey={(r) => r.id} caption="Sola lettura" />);
  expect(screen.queryByRole("button", { name: "Modifica tabella" })).toBeNull();
});

test("locked by default: a click on a cell does not edit", async () => {
  const { onRowClick } = monta();
  expect(screen.getAllByRole("button", { name: "Modifica tabella" })).toHaveLength(1);
  await userEvent.click(cella("Panificio"));
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(onRowClick).toHaveBeenCalledTimes(1);
});

test("«Modifica tabella» unlocks: click edits, Enter saves and moves down", async () => {
  const { onCellSave, onRowClick } = monta();
  const btn = screen.getByRole("button", { name: "Modifica tabella" });
  await userEvent.click(btn);
  expect(screen.getByRole("button", { name: "Fine" })).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(cella("Panificio"));
  expect(onRowClick).not.toHaveBeenCalled();
  const campo = screen.getByRole("textbox", { name: "Cliente, riga 1" });
  expect(campo).toHaveValue("Panificio");
  await userEvent.clear(campo);
  await userEvent.type(campo, "Forno Rossi{Enter}");
  expect(onCellSave).toHaveBeenCalledWith({ row: RIGHE[0], key: "cliente", value: "Forno Rossi" });
  expect(cella("Officine")).toHaveFocus();
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Salvato: Cliente, riga 1."));
});

test("Esc cancels, an unchanged value is not saved, typing replaces", async () => {
  const { onCellSave } = monta();
  await userEvent.click(screen.getByRole("button", { name: "Modifica tabella" }));
  cella("100").focus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("999{Escape}");
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(cella("100")).toHaveFocus();
  await userEvent.keyboard("{Enter}{Enter}");
  expect(onCellSave).not.toHaveBeenCalled();
  cella("100").focus();
  await userEvent.keyboard("7");
  expect(screen.getByRole("textbox", { name: "Consumo, riga 1" })).toHaveValue("7");
});

test("arrows and Tab move between editable cells only", async () => {
  monta();
  await userEvent.click(screen.getByRole("button", { name: "Modifica tabella" }));
  cella("Panificio").focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(cella("100")).toHaveFocus(); // POD is skipped
  await userEvent.keyboard("{ArrowDown}");
  expect(cella("200")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(cella("Officine")).toHaveFocus();
});

test("a rejected save reports the reason; «Fine» locks again", async () => {
  monta({ onCellSave: vi.fn().mockRejectedValue(new Error("valore non valido")) });
  await userEvent.click(screen.getByRole("button", { name: "Modifica tabella" }));
  cella("100").focus();
  await userEvent.keyboard("x{Enter}");
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent("Non salvato: valore non valido"),
  );
  expect(screen.getByText("100")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Fine" }));
  await userEvent.click(cella("Panificio"));
  expect(screen.queryByRole("textbox")).toBeNull();
});
