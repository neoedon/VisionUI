"use client";

import * as React from "react";
import { WorkspaceSearch,workspaceBody, workspaceRows } from "@/components/studio/section";
import { cn } from "@/lib/utils";
import { ConcentricCorners } from "@/components/studio/concentric-corners";
import { Kbd } from "@/components/ui/misc";
import { displayValue, type Entry, type Scope } from "@/design-system/catalog";
import { useTheme } from "@/components/studio/theme-provider";
import { Palette, VariableList } from "./variables";
import { AiSummary } from "./actions";

export function Library({ entries, scope }: { entries: Entry[]; scope: Scope }) {
  const { config } = useTheme();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState("");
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
  return (
    <div className={workspaceRows}>
      <WorkspaceSearch title={q?"Search results":scope} count={filtered.length} label={ai?"Search AI tokens":"Search all variables"}
        query={query} onChange={next=>{setQuery(next);setActive("");}} shortcut={<Kbd>/</Kbd>}/>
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
