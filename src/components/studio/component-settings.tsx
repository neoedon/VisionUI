"use client";

import { Card } from "@/components/ui/card";
import * as React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldMessage, Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ComponentName } from "@/design-system/component-docs";
import { useComponentVariables } from "@/components/ui/component-defaults";
import { fields, componentFile } from "@/lib/component-options";
import { save } from "@/lib/download";
import { slug } from "./navigation";
import { useTheme } from "./theme-provider";

// On stacked panes the controls can cover the preview. Keep a visible example in
// place and reveal the current tab’s first sample when necessary.
function revealSample() {
  const viewport = document.querySelector("[data-preview-scroll]");
  if (!viewport) return;
  const bounds = viewport.getBoundingClientRect();
  const samples = viewport.querySelectorAll(":is([data-topic=usage], [data-topic=try-it], [data-topic=live-preview]) > :last-child, [data-topic=examples] > :not(:first-child)");
  for (const sample of samples) {
    const rect = sample.getBoundingClientRect();
    if (rect.top >= bounds.top && rect.bottom <= bounds.bottom) return;
  }
  samples[0]?.scrollIntoView({ block: "center", behavior: "instant" });
}

export function ComponentSettings({ name }: { name: ComponentName }) {
  const { components, setComponent, storageError } = useTheme();
  const variables = useComponentVariables();
  const draft = components[name] ?? {};
  const id = React.useId();
  const reset = () => {
    setComponent(name, {});
    requestAnimationFrame(revealSample);
  };
  return (
    <section aria-label={name + " settings"} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--ds-space-1)">
      <div className="flex items-center justify-between gap-(--ds-space-2) p-(--ds-space-2)">
        <h3 className="text-ui-sm">{name}</h3>
        <Button variant="neutral" mode="ghost" size="xsmall" onClick={reset} disabled={!Object.keys(draft).length}>Reset</Button>
      </div>
      <Card className="grid min-w-0 grid-cols-1 gap-(--ds-space-4) p-(--ds-space-3)">
        {fields[name].map(({ label, choices, slot, placement, part }, i) => (
          <div key={label} className="grid min-w-0 grid-cols-1 gap-(--ds-space-2)">
            <Label htmlFor={id + i}>{label}</Label>
            <Select value={draft[label] ?? "default"} onValueChange={(token) => {
              if (token !== "default" && !Object.hasOwn(choices, token)) return;
              const next = { ...draft };
              if (token === "default") delete next[label];
              else next[label] = token;
              setComponent(name, next);
              requestAnimationFrame(revealSample);
            }}>
              <SelectTrigger id={id + i} size="small" className="min-w-0" aria-description={draft[label] ?? "Default"}>
                <Tooltip content={draft[label] ?? "Default"}><span><SelectValue /></span></Tooltip>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="default">Default</SelectItem>
                {Object.keys(choices).map((token) => (
                  <SelectItem key={token} value={token} className="[overflow-wrap:anywhere]">
                    {token}
                    {variables && (placement || part || slot === "waveformBarWidth" || slot === "chartBarWidth")
                      ? " · " + variables[token.slice(2)] : null}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </Card>
      <div className="grid gap-(--ds-space-2) p-(--ds-space-2)">
        <FieldMessage role="status" hasError={storageError}>
          {storageError ? "Browser storage unavailable or invalid. Export JSON to keep your settings."
            : "Saved in this browser. Changes apply everywhere this component is used."}
        </FieldMessage>
        <Button variant="neutral" mode="raised" size="small"
          onClick={() => save(JSON.stringify(componentFile({ [name]: draft }), null, 2), "visionui-" + slug(name) + ".json")}>
          <Download /> Export JSON
        </Button>
      </div>
    </section>
  );
}
