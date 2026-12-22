import { useId } from "react";
import { cn } from "../lib/cn.js";
import { localCollapseStore, useCompatta } from "../lib/compatta.js";
import { CollapseToggle } from "../organisms/Card.jsx";
import ChipRiassunto from "../molecules/ChipRiassunto.jsx";

/**
 * Titled block of a page; the heading row is omitted when there is nothing to
 * show. With a title it folds (the heading row stays), remembering the state
 * per page under `collapseId` or `id`; `notCollapsible` = the reason it must
 * never fold (the only opt-out). Also `defaultCollapsed`, controlled
 * `collapsed` + `onCollapsedChange`, `store` {get,set} (null = not remembered).
 * `riassunto` = [{ label, attenzione? }]: chips on the heading row, only folded.
 */
export default function Section({
  id,
  title,
  description,
  actions,
  riassunto,
  notCollapsible,
  collapseId,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  store = localCollapseStore,
  className,
  children,
}) {
  const attiva = Boolean(title) && !notCollapsible;
  const { compatta, toggle } = useCompatta({
    tipo: "section",
    id: collapseId ?? id,
    attiva,
    defaultCollapsed,
    collapsed,
    onCollapsedChange,
    store,
  });
  const idTitolo = useId();
  return (
    <section
      id={id}
      data-sezione={typeof title === "string" ? title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : undefined}
      data-collapsed={attiva ? String(compatta) : undefined}
      className={cn("space-y-3", className)}
    >
      {(title || description || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 id={idTitolo} className="text-lg font-semibold">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {(actions || attiva) && (
            <div className="flex flex-wrap items-center gap-2">
              {actions}
              {compatta && (
                <ChipRiassunto voci={riassunto} className="max-sm:hidden" />
              )}
              {attiva && (
                <CollapseToggle
                  compatta={compatta}
                  toggle={toggle}
                  idTitolo={idTitolo}
                />
              )}
            </div>
          )}
        </div>
      )}
      {!compatta && children}
    </section>
  );
}
