"use client";

import * as React from "react";
import { concentricRule } from "@/design-system/guidelines";
import { Surface, Typography } from "@/components/ui/surface";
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
      <CardContent><Surface flow="section">
        <Surface flow="field">
          {titled && <CardTitle>Concentric corners</CardTitle>}
          <CardDescription>{concentricRule}</CardDescription>
          <Typography variant="code">24px − 8px = 16px</Typography>
        </Surface>
        <Surface ref={sample} flow="stack">
          <Tabs value={choice} onValueChange={select}>
            <SegmentedList aria-label="Inspect corners" concentric>
              <SegmentedTrigger value="Left">Left</SegmentedTrigger>
              <SegmentedTrigger value="Right">Right</SegmentedTrigger>
            </SegmentedList>
          </Tabs>
          <Surface flow="split">
            <Typography variant="label">Live measurement</Typography>
            <Typography variant="code" as="output">{measurement}</Typography>
          </Surface>
          <CardDescription>Change Radius or Spacing in Style to see the outer radius, inset and inner radius update together.</CardDescription>
        </Surface>
      </Surface></CardContent>
    </Card>
  );
}
