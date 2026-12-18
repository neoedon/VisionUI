import { SearchField } from "@/components/ui/field-controls";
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

export function WorkspaceSearch({title,count,label,query,onChange,shortcut,onSearch}:{
  title:string;count:number;label:string;query:string;onChange:(query:string)=>void;shortcut:React.ReactNode;onSearch?:(q:string)=>void;
}) {
  const search=React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.defaultPrevented && !e.isComposing && !e.altKey && !document.querySelector("[role=dialog],[role=alertdialog],[data-radix-popper-content-wrapper]") && !(e.target instanceof HTMLElement&&e.target.isContentEditable) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
      <div className="@container/stage self-center">
        <div className="flex flex-wrap items-center justify-between gap-(--ds-space-3)">
          <div className="flex items-start gap-(--ds-space-2)">
            <h2 className="text-heading-5">{title}</h2>
            <span className="text-body-xs text-fg-muted tabular-nums" aria-live="polite">{count}</span>
          </div>
          <SearchField ref={search} aria-label={label} placeholder={label} spellCheck={false}
            wrapperClassName="min-w-0 @lg/stage:w-1/2 lg:group-data-[platform=web]/stage:flex-1 lg:group-data-[platform=web]/stage:max-w-1/2"
            value={query} onValueChange={onChange} onSearch={onSearch}
            shortcut={shortcut} />
        </div>
      </div>
  );
}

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

/** Stretch interactive workspace previews to the remaining studio track. */
export function WorkspaceSection({view,children}:React.PropsWithChildren<{view:View}>) {
  const {config,components}=useTheme();
  const page=view.tab==="Pages";
  return <main aria-label={view.native?"Native preview":"Web preview"} data-platform={view.native?"native":"web"}
    className={cn("group/stage flex min-h-0 min-w-0 flex-1 flex-col lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid",
      view.full && "fixed inset-0 z-40 block! bg-canvas",!view.full && "px-(--ds-space-3) pb-(--ds-space-3)")}>
    {!view.full && <header className="flex w-full flex-wrap items-center justify-between gap-(--ds-space-2) self-center py-(--ds-space-2)">
      <h2 className="text-heading-5">{view.item}</h2>
      <CopyButton variant="neutral" mode="raised" size="small" label="Copy prompt"
        text={()=>generatePrompt(config,components,{kind:page?"page":"pattern",name:view.item,native:view.native})}/>
    </header>}
    <div key={view.item} data-preview-scroll="" className="@container/viewport min-h-0 w-full min-w-0 flex-1 h-full">
      <div className={cn("mx-auto h-full min-h-0 w-full min-w-0",
      view.native && "@lg/viewport:w-4/5 @xl/viewport:w-2/3 @2xl/viewport:w-3/5 @3xl/viewport:w-1/2 @5xl/viewport:w-2/5 @7xl/viewport:w-1/3")}>
        {children}
      </div>
    </div>
  </main>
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
