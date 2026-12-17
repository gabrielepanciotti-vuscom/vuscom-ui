import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SessionComposer, useSessionSendShortcut } from "../../src/index.js";

afterEach(() => vi.restoreAllMocks());

const enter = (props = {}) => fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", ...props });

it.each([["MacIntel", "Cmd+Invio", "metaKey"], ["Linux", "Ctrl+Invio", "ctrlKey"]])(
  "uses the actual session button on %s and never submits the surrounding email",
  async (platform, hint, key) => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    const send = vi.fn();
    const submit = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={submit}>
        <SessionComposer value="Ok" onChange={vi.fn()} onSend={send} />
        <button type="submit">Spedisci email</button>
      </form>,
    );
    const button = screen.getByRole("button", { name: /Invia alla sessione/ });
    expect(button).toHaveTextContent(hint);
    const click = vi.spyOn(button, "click");
    expect(enter({ [key]: true })).toBe(false);
    expect(click).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect(submit).not.toHaveBeenCalled();
  },
);

it("preserves multiline editing and ignores IME and repeat", () => {
  const change = vi.fn();
  const send = vi.fn();
  render(<SessionComposer value="A" onChange={change} onSend={send} />);
  expect(enter()).toBe(true);
  fireEvent.change(screen.getByLabelText("Messaggio"), { target: { value: "A\nB" } });
  expect(change).toHaveBeenCalledWith("A\nB");
  expect(enter({ ctrlKey: true, isComposing: true })).toBe(true);
  expect(enter({ metaKey: true, keyCode: 229 })).toBe(true);
  expect(enter({ ctrlKey: true, repeat: true })).toBe(false);
  expect(send).not.toHaveBeenCalled();
});

it.each([{ loading: true }, { disabled: true }, { value: " " }])("honours button guards %o", async (props) => {
  const send = vi.fn();
  render(<SessionComposer value="A" onChange={vi.fn()} onSend={send} {...props} />);
  expect(screen.getByRole("button")).toBeDisabled();
  enter({ ctrlKey: true });
  await Promise.resolve();
  expect(send).not.toHaveBeenCalled();
});

it("blocks duplicate sends until the pending request settles", async () => {
  const { promise, resolve } = Promise.withResolvers();
  const send = vi.fn(() => promise);
  render(<SessionComposer value="A" onChange={vi.fn()} onSend={send} />);
  enter({ ctrlKey: true });
  enter({ ctrlKey: true });
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  resolve();
  await waitFor(() => expect(screen.getByRole("button")).toBeEnabled());
});

it("respects the custom button's busy state", () => {
  const send = vi.fn();
  function Custom() {
    const { buttonRef, onKeyDown } = useSessionSendShortcut();
    return <><textarea onKeyDown={onKeyDown} /><button ref={buttonRef} aria-busy="true" onClick={send}>Invia</button></>;
  }
  render(<Custom />);
  enter({ ctrlKey: true });
  expect(send).not.toHaveBeenCalled();
});
