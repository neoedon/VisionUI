"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import {
  ChartIndicator,
  ChartCrosshair,
  AreaChart,
  BarChart,
  LineChart,
  ComposedChart,
  LiveChart,
  PieChart,
  RadialChart,
  RadarChart,
  StackedMeter,
  Widget,
  type Datum,
} from "@/components/ui/charts";
import { Button } from "@/components/ui/button";
import { NumberValue } from "@/components/ui/metrics";
import { Surface } from "@/components/ui/surface";

const activity = [28, 36, 21, 44, 32, 18, 27].map((value, i) => ({
  label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
  value,
}));
const days = activity.map((d, i) => ({ ...d, compare: [24, 26, 28, 34, 28, 21, 25][i] }));
const channel = [
  { label: "Direct", value: 41 },
  { label: "Search", value: 27 },
  { label: "Partners", value: 19 },
  { label: "Social", value: 13 },
];
function Feed({ capacity = 10 }: { capacity?: number }) {
  const [points, append] = React.useState<Datum[]>(activity);
  React.useEffect(() => {
    let tick = 0;
    const id = setInterval(() => {
      tick++;
      const point = {
        label: "Sample " + tick,
        value: Math.round(36 + 14 * Math.sin(tick * 0.7) + 9 * Math.sin(tick * 1.85)),
      };
      append((old) => [...old.slice(-29), point]);
    }, 1500);
    return () => clearInterval(id);
  }, []);
  return <LiveChart label="Requests / sec" data={points} capacity={capacity} />;
}
function Guide({ kind, dual = false }: { kind: "tip" | "marker" | "cross"; dual?: boolean }) {
  const [i, move] = React.useState(2);
  const x = 10 + i * 12;
  return (
    <Surface tone="subtle" className="relative">
      <Button type="button" size="small" variant="neutral" mode="outline" onClick={() => move((i + 1) % 7)}>
        Inspect {days[i].label}
      </Button>
      {kind === "cross" && <ChartCrosshair x={x} y={dual ? 50 : undefined} />}
      {kind === "marker" && <ChartIndicator x={x} y={75} secondary={dual} />}
      {kind === "tip" && (
        <LineChart
          label="Focus or point at a day"
          data={dual ? days : activity}
          onInspect={(d) => move(days.findIndex((row) => row.label === d.label))}
        />
      )}
    </Surface>
  );
}

export const chartsSamples = {
  "Area chart": {
    wide: true,
    usage: <AreaChart label="Weekly orders" data={activity} />,
    examples: [
      {
        label: "Against the previous week",
        content: <AreaChart label="Comparison" data={days} series={["orders", "previous week"]} />,
      },
      { label: "No results", content: <AreaChart label="Orders" data={[]} /> },
    ],
  },
  "Bar chart": {
    wide: true,
    usage: <BarChart label="Weekly orders" data={activity} />,
    examples: [
      {
        label: "Against the previous week",
        content: <BarChart label="Comparison" data={days} series={["orders", "previous week"]} />,
      },
      { label: "No results", content: <BarChart label="Orders" data={[]} /> },
    ],
  },
  "Line chart": {
    wide: true,
    usage: <LineChart label="Weekly orders" data={activity} />,
    examples: [
      {
        label: "Against the previous week",
        content: <LineChart label="Comparison" data={days} series={["orders", "previous week"]} />,
      },
      { label: "No results", content: <LineChart label="Orders" data={[]} /> },
    ],
  },
  "Composed chart": {
    wide: true,
    usage: <ComposedChart label="Weekly orders" data={days} />,
    examples: [
      {
        label: "Against the previous week",
        content: <ComposedChart label="Comparison" data={days} series={["orders", "previous week"]} />,
      },
      { label: "No results", content: <ComposedChart label="Orders" data={[]} /> },
    ],
  },
  "Live chart": {
    wide: true,
    usage: <Feed />,
    examples: [
      { label: "Short window", content: <Feed capacity={5} /> },
      { label: "No results", content: <LiveChart label="Orders" data={[]} /> },
    ],
  },
  "Pie chart": {
    wide: true,
    usage: <PieChart label="Traffic share" data={channel} />,
    examples: [
      { label: "Weekly activity", content: <PieChart label="Activity" data={activity} max={50} /> },
      { label: "No results", content: <PieChart label="Orders" data={[]} /> },
    ],
  },
  "Radial chart": {
    wide: true,
    usage: <RadialChart label="Traffic share" data={channel} max={100} />,
    examples: [
      { label: "Weekly activity", content: <RadialChart label="Activity" data={activity} max={50} /> },
      { label: "No results", content: <RadialChart label="Orders" data={[]} /> },
    ],
  },
  "Radar chart": {
    wide: true,
    usage: <RadarChart label="Traffic share" data={channel} />,
    examples: [
      { label: "Weekly activity", content: <RadarChart label="Activity" data={activity} max={50} /> },
      { label: "No results", content: <RadarChart label="Orders" data={[]} /> },
    ],
  },
  "Stacked meter": {
    wide: true,
    usage: <StackedMeter label="Traffic" data={channel} />,
    examples: [
      {
        label: "Space remaining",
        content: <StackedMeter label="Storage" data={channel} max={150} format={(v) => v + " GB"} />,
      },
    ],
  },
  Widget: {
    wide: true,
    usage: (
      <Widget title="Monthly visitors" description="Last 30 days">
        <NumberValue value={5072} />
      </Widget>
    ),
    examples: [
      {
        label: "With chart",
        content: (
          <Widget title="Acquisition">
            <AreaChart label="Visits" data={activity} />
          </Widget>
        ),
      },
    ],
  },
  "Chart tooltip": {
    wide: true,
    usage: <Guide kind="tip" />,
    examples: [{ label: "Two series", content: <Guide kind="tip" dual /> }],
  },
  "Chart indicator": {
    wide: true,
    usage: <Guide kind="marker" />,
    examples: [{ label: "Secondary point", content: <Guide kind="marker" dual /> }],
  },
  "Chart crosshair": {
    wide: true,
    usage: <Guide kind="cross" />,
    examples: [{ label: "Two axes", content: <Guide kind="cross" dual /> }],
  },
} satisfies Record<string, Samples>;
