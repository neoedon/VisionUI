import { SearchField } from "@/components/ui/field-controls";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ToggleButtonGroup, ToggleButton } from "@/components/ui/button-group";
import { Kbd } from "@/components/ui/misc";
import { Link } from "@/components/ui/navigation";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState, Surface } from "@/components/ui/surface";
import { matchingTemplates, templateGroups } from "@/design-system/template-catalog";
import { TemplateSample } from "./template-examples";
import * as React from "react";
import { RecipeActions } from "./recipe-actions";
import { cn } from "@/lib/utils";
import type { Navigate, View } from "./navigation";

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

// Both preview types contribute to the same desktop row as the navigation and settings.
function SectionHeader({ title, view, workspace }: { title: string; view?: View; workspace?: boolean }) {
  return (
    <header className={cn("flex w-full flex-wrap items-center justify-between gap-(--ds-space-2) self-center", workspace && "max-lg:py-(--ds-space-2)")}>
      <h2 className="text-heading-5 text-fg">{title}</h2>
      {view && <RecipeActions view={view} kind={view.tab === "Pages" || view.tab === "Templates" ? "page" : "pattern"} />}
    </header>
  );
}

export function DocSection({ id, title, description, children, className, view, search }: {
  view?: View;
  search?: React.ReactNode;
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn(workspaceRows, className)}>
      {search ?? <SectionHeader title={title} view={view} />}
      <div className={cn(workspaceBody, "gap-(--ds-space-5) pt-(--ds-space-5)")}>
        {description && <p className="max-w-2xl text-body-md text-fg-muted">{description}</p>}
        {children}
      </div>
    </section>
  );
}

/** Stretch interactive workspace previews to the remaining studio track. */
export function WorkspaceSection({view,children}:React.PropsWithChildren<{view:View}>) {
  return <main aria-label={view.native?"Native preview":"Web preview"} data-platform={view.native?"native":"web"}
    className={cn("group/stage flex min-h-0 min-w-0 flex-1 flex-col lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid",
      view.full && "fixed inset-0 z-40 block! bg-canvas",!view.full && "px-(--ds-space-3) pb-(--ds-space-3)")}>
    {!view.full && <SectionHeader title={view.item} view={view.tab === "Pages" || view.tab === "Patterns" ? view : undefined} workspace />}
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

export { Specimen } from "./preview-background";

export function TemplateBrowser({ navigate }: { navigate: Navigate }) {
  const [query, search] = React.useState("");
  const [group, filter] = React.useState("");
  const results = matchingTemplates(query, group);
  return (
    <DocSection id="templates" title="Templates" search={
      <WorkspaceSearch title="All templates" count={results.length} query={query} onChange={search}
        label="Search templates" shortcut={<Kbd>/</Kbd>}
        onSearch={() => {
          const key = query.trim().toLowerCase();
          const first = results.find(template => template.name.toLowerCase() === key) ?? results[0];
          if (key && first) navigate("Templates", first.name);
        }} />
    }>
      <ToggleButtonGroup type="single" aria-label="Template category" value={group || "All"}
        onValueChange={value => filter(value === "All" ? "" : value)}>
        {["All", ...templateGroups].map(label => <ToggleButton key={label} value={label}>{label}</ToggleButton>)}
      </ToggleButtonGroup>
      {!results.length && <EmptyState title="No matching templates" description="Try a template, category or component name."
        action={<Button variant="neutral" mode="outline" size="small"
          onClick={() => { filter(""); search(""); }}>Show all templates</Button>} />}
      <Surface flow="columns">
        {results.map(template => (
          <Card key={template.name}>
            <CardContent>
              <Surface flow="section">
                <Surface flow="split">
                  <CardTitle role="heading" aria-level={3}>{template.name}</CardTitle>
                  <Badge status="neutral" variant="outline">{template.group}</Badge>
                </Surface>
                <TemplateSample name={template.name} />
                <CardDescription>{template.description}</CardDescription>
                <Surface flow="row">
                  <Button size="small" mode="outline" variant="neutral" aria-label={"Preview " + template.name}
                    onClick={() => navigate("Templates", template.name)}>Preview</Button>
                  <CopyButton text={() => JSON.stringify(template.plan, null, 2)} label="Copy JSON" size="small" mode="ghost" variant="neutral" />
                  {template.reference && <Link external href={"https://astryx.atmeta.com/playground?template=" + template.reference}>Astryx</Link>}
                </Surface>
              </Surface>
            </CardContent>
          </Card>
        ))}
      </Surface>
    </DocSection>
  );
}
