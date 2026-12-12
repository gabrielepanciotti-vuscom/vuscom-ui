import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { InlineEditRow } from "../../src/index.js";

test("shows label and value, Enter saves and focus returns to «Modifica»", async () => {
  const onSave = vi.fn().mockResolvedValue();
  render(<InlineEditRow label="Soglia" value="300" suffix=" %" onSave={onSave} />);
  expect(screen.getByText("300 %")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Modifica Soglia" }));
  const campo = screen.getByLabelText("Soglia");
  expect(campo).toHaveFocus();
  await userEvent.clear(campo);
  await userEvent.type(campo, "350{Enter}");
  expect(onSave).toHaveBeenCalledWith("350");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Modifica Soglia" })).toHaveFocus(),
  );
});

test("Esc cancels without saving; an unchanged value does not call onSave", async () => {
  const onSave = vi.fn();
  render(<InlineEditRow label="Giorno" value="5" onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Modifica Giorno" }));
  await userEvent.type(screen.getByLabelText("Giorno"), "9{Escape}");
  expect(screen.getByText("5")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Modifica Giorno" }));
  await userEvent.click(screen.getByRole("button", { name: "Salva" }));
  expect(onSave).not.toHaveBeenCalled();
});

test("a failed save keeps the editor open with what was typed", async () => {
  const onSave = vi.fn().mockRejectedValue(new Error("no"));
  render(<InlineEditRow label="Email" value="a@b.it" onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Modifica Email" }));
  const campo = screen.getByLabelText("Email");
  await userEvent.clear(campo);
  await userEvent.type(campo, "senza-chiocciola{Enter}");
  expect(await screen.findByRole("alert")).toHaveTextContent("Non salvato, riprova.");
  expect(screen.getByLabelText("Email")).toHaveValue("senza-chiocciola");
  expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
});
