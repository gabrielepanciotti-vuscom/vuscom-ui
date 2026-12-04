import { useId } from "react";
import { cn } from "../lib/cn.js";
import { localCollapseStore, useCompatta } from "../lib/compatta.js";
import { CollapseToggle } from "../organisms/Card.jsx";

/**
 * Titled block of a page; the heading row is omitted when there is nothing to
 * show. With a title it folds (the heading row stays), remembering the state
 * per page under `collapseId` or `id`; `notCollapsible` = the reason it must
 * never fold (the only opt-out). Also `defaultCollapsed`, controlled
 * `collapsed` + `onCollapsedChange`, `store` {get,set} (null = not remembered).
 */
export default function Section({
  id,
  title,
  description,
  actions,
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
