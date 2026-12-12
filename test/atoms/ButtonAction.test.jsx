import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Button } from "../../src/index.js";

function differita() {
  let ok;
  let ko;
  const p = new Promise((res, rej) => {
    ok = res;
    ko = rej;
  });
  return { p, ok, ko };
}

test("onAction: pending, then the outcome in the button, then idle again", async () => {
  const d = differita();
  const onAction = vi.fn(() => d.p);
  render(
    <Button onAction={onAction} actionLabels={{ pending: "Salvo…", success: "Salvato" }} resetAfter={30}>
      Salva
    </Button>,
  );
  const btn = screen.getByRole("button", { name: "Salva" });
  await userEvent.click(btn);
  expect(btn).toHaveAttribute("aria-busy", "true");
  expect(btn).toBeDisabled();
  expect(btn).toHaveTextContent("Salvo…");
  btn.click(); // a second press while pending is ignored
  d.ok();
  await waitFor(() => expect(btn).toHaveTextContent("Salvato"));
  expect(btn).toHaveAttribute("data-state", "success");
  expect(btn).not.toBeDisabled();
  await waitFor(() => expect(btn).toHaveAttribute("data-state", "idle"));
  expect(btn).toHaveTextContent(/^Salva$/);
  expect(onAction).toHaveBeenCalledTimes(1);
});

test("onAction rejected: error label, onActionError, a new press retries", async () => {
  const onAction = vi.fn().mockRejectedValueOnce(new Error("giù")).mockResolvedValueOnce();
  const onActionError = vi.fn();
  render(
    <Button onAction={onAction} onActionError={onActionError} resetAfter={5000}>
      Invia
    </Button>,
  );
  const btn = screen.getByRole("button");
  await userEvent.click(btn);
  await waitFor(() => expect(btn).toHaveTextContent("Riprova"));
  expect(btn).toHaveAttribute("data-state", "error");
  expect(onActionError.mock.calls[0][0].message).toBe("giù");
  await userEvent.click(btn);
  await waitFor(() => expect(btn).toHaveTextContent("Fatto"));
  expect(onAction).toHaveBeenCalledTimes(2);
});

test("a plain onClick button is untouched by the cycle", async () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Apri</Button>);
  const btn = screen.getByRole("button", { name: "Apri" });
  await userEvent.click(btn);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(btn).not.toHaveAttribute("data-state");
  expect(btn.querySelector("[aria-live]")).toBeNull();
});

test("progress: known share shows the percentage, true is indeterminate", () => {
  const { rerender } = render(<Button progress={40.4}>Import in corso</Button>);
  const btn = screen.getByRole("button");
  expect(btn).toBeDisabled();
  expect(btn).toHaveTextContent("40%");
  expect(screen.getByRole("progressbar", { hidden: true })).toHaveAttribute("aria-valuenow", "40");
  rerender(<Button progress>Ricalcolo in corso</Button>);
  expect(screen.getByRole("progressbar", { hidden: true })).not.toHaveAttribute("aria-valuenow");
  rerender(<Button progress={null}>Importa</Button>);
  expect(screen.queryByRole("progressbar", { hidden: true })).toBeNull();
  expect(btn).not.toBeDisabled();
});

test("progress with onAction shows the line only while the action runs", async () => {
  const d = differita();
  render(
    <Button onAction={() => d.p} progress={10} resetAfter={30}>
      Importa
    </Button>,
  );
  const btn = screen.getByRole("button");
  expect(screen.queryByRole("progressbar", { hidden: true })).toBeNull();
  await userEvent.click(btn);
  expect(screen.getByRole("progressbar", { hidden: true })).toBeInTheDocument();
  d.ok();
  await waitFor(() => expect(btn).toHaveTextContent("Fatto"));
  expect(screen.queryByRole("progressbar", { hidden: true })).toBeNull();
});
