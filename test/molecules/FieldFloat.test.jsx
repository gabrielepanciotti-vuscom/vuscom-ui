import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Checkbox, Field, Input, Select, Textarea } from "../../src/index.js";

const galleggia = (el) => el.closest(".vui-float");

test("label floats inside Input, Textarea and Select by default", () => {
  render(
    <>
      <Field label="Nome" required>
        <Input />
      </Field>
      <Field label="Note">
        <Textarea placeholder="Es. cortile" />
      </Field>
      <Field label="Fornitura">
        <Select options={[{ value: "l", label: "Luce" }]} onChange={() => {}} />
      </Field>
    </>,
  );
  const nome = screen.getByLabelText(/Nome/);
  expect(galleggia(nome)).not.toBeNull();
  // An empty field needs a placeholder for :placeholder-shown to tell it apart.
  expect(nome).toHaveAttribute("placeholder", " ");
  const note = screen.getByLabelText("Note");
  expect(galleggia(note)).not.toBeNull();
  expect(note).toHaveAttribute("placeholder", "Es. cortile");
  const sel = screen.getByRole("combobox", { name: "Fornitura" });
  expect(galleggia(sel)).not.toBeNull();
  expect(sel).toHaveAttribute("data-placeholder");
});

test("Select with a value drops data-placeholder so the label rises", () => {
  render(
    <Field label="Fornitura">
      <Select value="l" options={[{ value: "l", label: "Luce" }]} onChange={() => {}} />
    </Field>,
  );
  expect(screen.getByRole("combobox")).not.toHaveAttribute("data-placeholder");
});

test('labelPosition="above" and non-text controls keep the label above', () => {
  render(
    <>
      <Field label="Sopra" labelPosition="above">
        <Input />
      </Field>
      <Field label="Accetto">
        <Checkbox checked={false} onChange={() => {}} />
      </Field>
      <Field label="File">
        <Input type="file" />
      </Field>
    </>,
  );
  const sopra = screen.getByLabelText("Sopra");
  expect(galleggia(sopra)).toBeNull();
  expect(sopra).not.toHaveAttribute("placeholder");
  expect(document.querySelectorAll(".vui-float")).toHaveLength(0);
});

test("error and hint stay wired to the control when the label floats", () => {
  render(
    <Field label="Email" error="Email non valida.">
      <Input icon={() => null} />
    </Field>,
  );
  const campo = screen.getByLabelText("Email");
  expect(campo).toHaveAttribute("aria-invalid", "true");
  expect(campo).toHaveAccessibleDescription("Email non valida.");
  expect(galleggia(campo).style.getPropertyValue("--vui-float-left")).toBe("2.25rem");
});
