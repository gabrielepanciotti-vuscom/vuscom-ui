import { Children, cloneElement, isValidElement, useId } from "react";
import { cn } from "../lib/cn.js";
import { TESTO } from "../atoms/tones.js";
import Input from "../atoms/Input.jsx";
import Textarea from "../atoms/Textarea.jsx";
import Select from "./Select.jsx";

const NON_TESTO = new Set(["file", "checkbox", "radio", "range", "color", "hidden"]);

// Controls the label can sit in: text inputs, textareas, selects.
function puoStareDentro(child) {
  if (!isValidElement(child)) return false;
  if (child.type === Input || child.type === "input")
    return !NON_TESTO.has(child.props.type);
  return (
    child.type === Textarea || child.type === "textarea" || child.type === Select
  );
}

/**
 * `labelPosition`: "inside" (default) floats the label in the field (rules
 * `.vui-float` in theme.css); "above" keeps it on its own line. Controls a
 * label cannot sit in (checkbox, toggle, date picker…) always get "above".
 */
export default function Field({
  label,
  hint,
  error,
  required,
  id,
  labelPosition = "inside",
  className,
  children,
}) {
  const auto = useId();
  const child = Children.only(children);
  const fieldId = id || child.props?.id || auto;
  const hintId = hint && !error ? `${fieldId}-hint` : null;
  const errorId = error ? `${fieldId}-error` : null;
  const describedBy =
    [child.props?.["aria-describedby"], hintId, errorId]
      .filter(Boolean)
      .join(" ") || undefined;
  const dentro = Boolean(label) && labelPosition !== "above" && puoStareDentro(child);

  const control = isValidElement(child)
    ? cloneElement(child, {
        id: fieldId,
        "aria-describedby": describedBy,
        ...(error ? { "aria-invalid": "true" } : {}),
        // :placeholder-shown tells an empty field from a filled one.
        ...(dentro && child.type !== Select && !child.props.placeholder
          ? { placeholder: " " }
          : {}),
      })
    : child;

  const etichetta = label && (
    <label
      htmlFor={fieldId}
      className={dentro ? undefined : "text-sm font-medium text-foreground"}
    >
      {label}
      {required && (
        <span className={cn("ml-0.5", TESTO.danger)} aria-hidden>
          *
        </span>
      )}
    </label>
  );

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {dentro ? (
        <div
          className="vui-float"
          // An Input with an icon starts its text further right.
          style={child.props.icon ? { "--vui-float-left": "2.25rem" } : undefined}
        >
          {control}
          {etichetta}
        </div>
      ) : (
        <>
          {etichetta}
          {control}
        </>
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className={cn("text-xs", TESTO.danger)}>
          {error}
        </p>
      )}
    </div>
  );
}
