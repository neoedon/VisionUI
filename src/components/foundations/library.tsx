"use client";

import * as React from "react";
import { workspaceBody, workspaceRows } from "@/components/studio/section";
import { cn } from "@/lib/utils";
import { ConcentricCorners } from "@/components/studio/concentric-corners";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/misc";
import { displayValue, type Entry, type Scope } from "@/design-system/catalog";
import { useTheme } from "@/components/studio/theme-provider";
import { Palette, VariableList } from "./variables";
import { AiSummary } from "./actions";

export function Library({ entries, scope }: { entries: Entry[]; scope: Scope }) {
  const { config } = useTheme();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState("");
  const search = React.useRef<HTMLInputElement>(null);
  const ai = scope === "AI tokens";
  const q = query.trim().toLowerCase().replace(/^var\(/, "").replace(/\)$/, "");
  const filtered = entries.filter((e) => {
    if (ai) return !!e.uses.length && [`--${e.key}`, ...e.uses].join(" ").toLowerCase().includes(q);
    if (q) return [`--${e.key}`, e.light, e.dark, displayValue(e.key, config), e.label, e.group, e.section, ...e.uses].join(" ").toLowerCase().includes(q);
    if (scope === "All variables") return e.section !== "Tailwind";
    if (scope === "Modified") return e.modified;
    return e.section === scope;
  });
  function go(key: string) {
    if (!entries.some((e) => e.key === key)) return;
    if (!filtered.some((e) => e.key === key)) setQuery("--" + key);
    setActive(key);
    requestAnimationFrame(() => document.getElementById(`variable-${key}`)?.scrollIntoView({ block: "center", behavior: "instant" }));
  }
  React.useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !document.querySelector("[role=dialog]") && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const clear = () => { setQuery(""); setActive(""); };
  return (
    <div className={workspaceRows}>
      <div className="@container/stage self-center">
        <div className="flex flex-wrap items-center justify-between gap-(--ds-space-3)">
          <div className="flex items-start gap-(--ds-space-2)">
            <h2 className="text-heading-5">{q ? "Search results" : scope}</h2>
            <span className="text-body-xs text-fg-muted tabular-nums" aria-live="polite">{filtered.length}</span>
          </div>
          <Input ref={search} aria-label={ai ? "Search AI tokens" : "Search all variables"} placeholder={ai ? "Search AI tokens" : "Search all variables"} leading={<Search />} spellCheck={false}
            wrapperClassName="min-w-0 @lg/stage:w-1/2 lg:group-data-[platform=web]/stage:flex-1 lg:group-data-[platform=web]/stage:max-w-1/2"
            value={query} onChange={(e) => { setQuery(e.target.value); setActive(""); }}
            onKeyDown={(e) => { if (e.key === "Escape") clear(); }}
            trailing={query ? <Button type="button" variant="neutral" mode="ghost" size="xxsmall" iconOnly aria-label="Clear search" onClick={clear}><X /></Button>
              : <Kbd>/</Kbd>} />
        </div>
      </div>
      <div className={cn(workspaceBody, "gap-(--ds-space-5) pt-(--ds-space-5)")}>
        {!q && scope === "Color" && <Palette onPick={go} />}
        {!q && (scope === "Radius" || scope === "Spacing") && <ConcentricCorners />}
        {ai && <AiSummary />}
        <VariableList byUse={ai} entries={filtered} active={active} setActive={setActive} go={go}
          showSection={!!q || scope === "All variables" || scope === "Modified"}
          empty={q ? "No matching variables" : "No changes from the VisionUI defaults"} />
      </div>
    </div>
  );
}
