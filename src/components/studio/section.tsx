import { Card } from "@/components/ui/card";
import * as React from "react";
import { generatePrompt } from "@/design-system/prompt";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import type { View } from "./navigation";
import { useTheme } from "./theme-provider";

// The first row participates in the desktop workspace grid. A phone preview
// and stacked panes have independent rows. The second row scrolls with the first.
export const workspaceRows = "grid min-w-0 grid-cols-1 lg:group-data-[platform=web]/stage:row-span-2 lg:group-data-[platform=web]/stage:grid-rows-subgrid";
export const workspaceBody = "@container/stage grid min-w-0 grid-cols-1 self-start lg:group-data-[platform=web]/stage:pb-(--ds-space-12)";

export function DocSection({ id, title, description, children, className, view }: {
  view?: View;
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { config, components } = useTheme();
  return (
    <section id={id} className={cn(workspaceRows, className)}>
      <header className="flex flex-wrap items-center justify-between gap-(--ds-space-2) self-center">
        <h2 className="text-heading-5 text-fg">{title}</h2>
        {view && <CopyButton variant="neutral" mode="raised" size="small" label="Copy prompt"
          text={() => generatePrompt(config, components, {
            kind: id === "pages" ? "page" : "pattern", name: view.item, native: view.native,
          })} />}
      </header>
      <div className={cn(workspaceBody, "gap-(--ds-space-5) pt-(--ds-space-5)")}>
        {description && <p className="max-w-2xl text-body-md text-fg-muted">{description}</p>}
        {children}
      </div>
    </section>
  );
}

export function SubHeading({ children, hint }: { children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h3 className="text-ui-md text-fg">{children}</h3>
      {hint && <span className="text-body-xs text-fg-subtle">{hint}</span>}
    </div>
  );
}

export function Specimen({ label, children, className, bodyClassName, backdrop }: {
  label?: string; children: React.ReactNode; className?: string; bodyClassName?: string; backdrop?: React.ReactNode;
}) {
  const content = <div className={cn("min-w-0 overflow-x-auto p-(--ds-space-5)", bodyClassName)}>{children}</div>;
  return (
    <Card className={cn("min-w-0 overflow-hidden", className)}>
      {label && (
        <div className="px-(--ds-space-5) py-(--ds-space-4) text-ui-sm text-fg-muted">{label}</div>
      )}
      {backdrop ? <div className="relative isolate min-w-0">{backdrop}{content}</div> : content}
    </Card>
  );
}
