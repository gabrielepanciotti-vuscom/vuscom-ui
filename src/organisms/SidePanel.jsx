import { forwardRef } from "react";
import { cn } from "../lib/cn.js";
import { Card, CardContent, CardHeader } from "./Card.jsx";

/**
 * A side panel next to the page content (filters, details, outline). It folds
 * horizontally into a strip with its title, at every width, and remembers it
 * per page like every Card (`collapseId` or `id`). Below lg it starts folded,
 * to its header row. Takes every Card prop except `collapse`.
 */
const SidePanel = forwardRef(function SidePanel(
  { title, actions, className, children, collapse: _ignorato, ...props },
  ref,
) {
  return (
    <aside
      className="flex min-w-0 shrink-0"
      aria-label={typeof title === "string" ? title : undefined}
    >
      <Card
        ref={ref}
        collapse="horizontal"
        className={cn("flex min-w-0 flex-col", className)}
        {...props}
      >
        <CardHeader title={title} actions={actions} />
        <CardContent className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </CardContent>
      </Card>
    </aside>
  );
});

export default SidePanel;
