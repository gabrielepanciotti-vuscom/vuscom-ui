import { useRef } from "react";
import Button from "../atoms/Button.jsx";
import Kbd from "../atoms/Kbd.jsx";
import Textarea from "../atoms/Textarea.jsx";
import { cn } from "../lib/cn.js";
import Field from "./Field.jsx";
import useAsyncAction from "../lib/useAsyncAction.js";

export function useSessionSendShortcut() {
  const buttonRef = useRef(null);
  const mac = /Mac|iPhone|iPad|iPod/.test(globalThis.navigator?.platform ?? "");

  function onKeyDown(event) {
    if (
      event.defaultPrevented ||
      event.key !== "Enter" ||
      event.altKey || event.shiftKey ||
      event.ctrlKey === event.metaKey ||
      event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229
    ) return;

    event.preventDefault();
    event.stopPropagation();
    const button = buttonRef.current;
    if (
      !button || event.repeat || button.disabled ||
      button.getAttribute("aria-disabled") === "true" ||
      button.getAttribute("aria-busy") === "true"
    ) return;
    button.click();
  }

  return { buttonRef, onKeyDown, hint: mac ? "Cmd+Invio" : "Ctrl+Invio" };
}

export default function SessionComposer({
  value,
  onChange,
  onSend,
  onError,
  disabled = false,
  loading = false,
  label = "Messaggio",
  sendLabel = "Invia alla sessione",
  placeholder,
  rows,
  className,
}) {
  const { buttonRef, onKeyDown, hint } = useSessionSendShortcut();
  const { run, pending } = useAsyncAction({ action: onSend, onError });
  return (
    <div className={cn("grid min-w-0 gap-2", className)}>
      <Field label={label}>
        <Textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
        />
      </Field>
      <Button
        type="button"
        ref={buttonRef}
        className="justify-self-end"
        disabled={disabled || !value.trim()}
        loading={loading || pending}
        onClick={run}
        aria-keyshortcuts="Control+Enter Meta+Enter"
      >
        {sendLabel}
        <Kbd>{hint}</Kbd>
      </Button>
    </div>
  );
}
