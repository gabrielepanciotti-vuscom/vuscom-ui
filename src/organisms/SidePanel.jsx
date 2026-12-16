import { forwardRef } from "react";
import { cn } from "../lib/cn.js";
import { Card, CardContent, CardHeader } from "./Card.jsx";

/**
 * A side panel next to the page content (filters, details, outline). It folds
 * horizontally into a strip with its title, at every width, and remembers it
 * per page like every Card (`collapseId` or `id`). Below lg it starts folded,
 * to its header row. Takes every Card prop except `collapse`.
 * Opt-in: `rail` = icon buttons shown in the folded strip instead of the
 * sideways title; `sticky` = from lg it stays under the page header (height in
 * `--side-panel-top`, default 0) and scrolls on its own.
 */
const SidePanel = forwardRef(function SidePanel(
  { title, actions, rail, sticky = false, className, children, collapse: _ignorato, ...props },
  ref,
) {
  return (
    <aside
      className={cn(
        "flex min-w-0 shrink-0",
        sticky &&
          "lg:sticky lg:top-[var(--side-panel-top,0px)] lg:max-h-[calc(100dvh-var(--side-panel-top,0px))] lg:self-start",
      )}
      aria-label={typeof title === "string" ? title : undefined}
    >
      <Card
        ref={ref}
        collapse="horizontal"
        className={cn("flex min-w-0 flex-col", className)}
        {...props}
      >
        <CardHeader title={title} actions={actions} rail={rail} />
        <CardContent className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </CardContent>
      </Card>
    </aside>
  );
});

export default SidePanel;
