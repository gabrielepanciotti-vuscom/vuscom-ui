import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CampoData } from "../../src/index.js";

function Modulo({ onSubmit }) {
  const [giorno, setGiorno] = useState("2026-12-25");
  const [valida, setValida] = useState(true);
  return (
    <>
      <CampoData aria-label="Scadenza" value={giorno} onChange={setGiorno} onValidita={setValida} min="2026-12-01" />
      <button type="button" onClick={() => valida && onSubmit(giorno)}>Invia</button>
    </>
  );
}

test("a refused date stops the form, a good one lets it go", async () => {
  const onSubmit = vi.fn();
  render(<Modulo onSubmit={onSubmit} />);
  const campo = screen.getByRole("textbox", { name: "Scadenza" });
  const invia = screen.getByRole("button", { name: "Invia" });
  for (const testo of ["31/02/2027", "01/11/2026"]) {
    await userEvent.clear(campo);
    await userEvent.type(campo, testo);
    await userEvent.click(invia);
    expect(campo).toHaveValue(testo);
  }
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.clear(campo);
  await userEvent.type(campo, "02/01/2027");
  await userEvent.click(invia);
  expect(onSubmit).toHaveBeenCalledWith("2027-01-02");
});

test("an empty string is empty: leaving the field changes nothing", async () => {
  const onChange = vi.fn();
  const onValidita = vi.fn();
  render(<CampoData aria-label="Dal" value="" onChange={onChange} onValidita={onValidita} />);
  await userEvent.click(screen.getByRole("textbox", { name: "Dal" }));
  await userEvent.tab();
  expect(onChange).not.toHaveBeenCalled();
  expect(onValidita).not.toHaveBeenCalled();
});

test("the calendar is fixed, so a scrolling container cannot cut it", async () => {
  render(<div style={{ overflow: "auto" }}><CampoData aria-label="Dal" /></div>);
  await userEvent.click(screen.getByRole("button", { name: "Apri calendario" }));
  expect(screen.getByRole("dialog", { name: "Scegli una data" })).toHaveStyle({ position: "fixed" });
});

test("a date refused for the limits is accepted when the limits move", async () => {
  const onChange = vi.fn();
  const onValidita = vi.fn();
  const campo = (min) => <CampoData aria-label="Al" value={null} min={min} onChange={onChange} onValidita={onValidita} />;
  const { rerender } = render(campo("2026-12-10"));
  await userEvent.type(screen.getByRole("textbox", { name: "Al" }), "05/12/2026");
  await userEvent.tab();
  expect(onValidita).toHaveBeenLastCalledWith(false);
  rerender(campo("2026-12-01"));
  expect(onValidita).toHaveBeenLastCalledWith(true);
  expect(onChange).toHaveBeenCalledWith("2026-12-05");
});

test("a reset that clears the value and the limits together keeps the field empty", async () => {
  const onChange = vi.fn();
  const campo = (value, min) => <CampoData aria-label="Al" value={value} min={min} onChange={onChange} />;
  const { rerender } = render(campo("2026-12-20", "2026-12-10"));
  const input = screen.getByRole("textbox", { name: "Al" });
  await userEvent.clear(input);
  await userEvent.type(input, "05/12/2026");
  await userEvent.tab();
  rerender(campo(null, undefined));
  expect(input).toHaveValue("");
  expect(input).not.toBeInvalid();
  expect(onChange).not.toHaveBeenCalled();
});
