"use client";

import * as React from "react";
import { concentricRule } from "@/design-system/guidelines";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { useComponentClass } from "@/components/ui/component-defaults";
import { useTheme } from "./theme-provider";

/** Read the rendered control. No measurement is used to set a style or a token. */
export function ConcentricCorners({ titled = true }: { titled?: boolean }) {
  const { config } = useTheme();
  const segmented = useComponentClass("Segmented control");
  const classes = useComponentClass("Concentric corners");
  const sample = React.useRef<HTMLDivElement>(null);
  const [choice, select] = React.useState("Left");
  const [measurement, report] = React.useState("");
  React.useEffect(() => {
    const tray = sample.current?.querySelector<HTMLElement>('[data-slot="segmented"]');
    const child = tray?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!tray || !child) return;
    const read = () => {
      const outer = getComputedStyle(tray);
      const inner = getComputedStyle(child);
      const side = choice === "Left" ? "borderTopLeftRadius" : "borderTopRightRadius";
      report(`max(0, ${outer[side]} − ${outer.paddingTop}) = ${inner[side]}`);
    };
    const observer = new ResizeObserver(read);
    observer.observe(tray);
    read();
    return () => observer.disconnect();
  }, [choice, config, classes, segmented]);
  return (
    <Card data-corners="">
      <CardContent className="grid min-w-0 gap-(--ds-space-4)">
        <div className="grid gap-(--ds-space-2)">
          {titled && <CardTitle>Concentric corners</CardTitle>}
          <CardDescription>{concentricRule}</CardDescription>
          <p className="font-mono text-body-sm">24px − 8px = 16px</p>
        </div>
        <div ref={sample} className="grid gap-(--ds-space-3)">
          <Tabs value={choice} onValueChange={select}>
            <SegmentedList aria-label="Inspect corners" concentric>
              <SegmentedTrigger value="Left">Left</SegmentedTrigger>
              <SegmentedTrigger value="Right">Right</SegmentedTrigger>
            </SegmentedList>
          </Tabs>
          <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
            <span className="text-ui-sm">Live measurement</span>
            <output className="font-mono text-body-sm">{measurement}</output>
          </div>
          <CardDescription>Change Radius or Spacing in Style to see the outer radius, inset and inner radius update together.</CardDescription>
        </div>
      </CardContent>
    </Card>
  );
}
