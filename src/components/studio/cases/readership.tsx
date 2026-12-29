"use client";

import * as React from "react";
import { AreaChart, BarChart, LineChart } from "@/components/ui/charts";
import { KPIGroup } from "@/components/ui/metrics";
import { Progress } from "@/components/ui/misc";
import { Surface, Typography } from "@/components/ui/surface";
import { Table } from "@/components/ui/table";
import { Download, Filter, formatNumber, Panel } from "./shared";

const channels = ["Newsletter", "Direct", "Referral"];
const titles = ["Estuary atlas", "Night index", "Margins journal", "Material studies"];
const weeks = ["May 04", "May 11", "May 18", "May 25", "Jun 01", "Jun 08", "Jun 15", "Jun 22"];
// Each observation is a weekly count for one edition and one acquisition channel.
const readings = [
  [
    [240, 280, 260, 310, 335, 376, 410, 455],
    [180, 174, 192, 202, 219, 206, 240, 258],
    [95, 101, 104, 117, 99, 126, 132, 148],
  ],
  [
    [180, 168, 196, 212, 238, 241, 232, 264],
    [135, 142, 154, 149, 158, 175, 180, 192],
    [68, 71, 83, 89, 101, 97, 110, 118],
  ],
  [
    [156, 164, 172, 181, 186, 178, 193, 208],
    [105, 126, 119, 131, 147, 139, 151, 167],
    [66, 69, 75, 82, 77, 70, 68, 62],
  ],
  [
    [98, 107, 125, 141, 137, 148, 165, 189],
    [89, 94, 102, 111, 125, 132, 127, 155],
    [52, 56, 60, 67, 80, 83, 96, 109],
  ],
];
const periods = ["June · 4 weeks", "June · 2 weeks"];
const sum = (data: number[]) => data.reduce((a, b) => a + b, 0);
const change = (value: number, prior: number) => Math.round((100 * (value - prior)) / prior);
export function readershipReport(period: string, channel = "All channels") {
  const span = period === periods[0] ? 4 : 2;
  const start = 8 - span;
  const indexes = channels.flatMap((c, i) => (channel === "All channels" || channel === c ? [i] : []));
  const editions = titles.map((name, e) => {
    const weekly = weeks.map((_, w) => sum(indexes.map((c) => readings[e][c][w])));
    return { name, weekly, value: sum(weekly.slice(start)), prior: sum(weekly.slice(start - span, start)) };
  });
  const series = weeks.slice(start).map((label, i) => ({
    label,
    value: sum(editions.map((e) => e.weekly[start + i])),
    compare: sum(editions.map((e) => e.weekly[start - span + i])),
  }));
  const sources = indexes.map((c) => ({
    label: channels[c],
    value: sum(readings.map((e) => sum(e[c].slice(start)))),
    compare: sum(readings.map((e) => sum(e[c].slice(start - span, start)))),
  }));
  const value = sum(series.map((s) => s.value)),
    prior = sum(series.map((s) => s.compare));
  return { editions, series, sources, value, prior, span, start };
}
function EditionTable({ rows }: { rows: ReturnType<typeof readershipReport>["editions"] }) {
  return (
    <Table
      label="Edition readership"
      rowKey={(r) => r.name}
      rows={rows}
      defaultSort={{ key: "current", direction: "descending" }}
      columns={[
        { key: "name", header: "Edition", cell: (r) => r.name, pinned: "start" },
        {
          key: "current",
          header: "Reads",
          numeric: true,
          cell: (r) => formatNumber(r.value),
          sortValue: (r) => r.value,
        },
        {
          key: "previous",
          header: "Previous",
          numeric: true,
          cell: (r) => formatNumber(r.prior),
          sortValue: (r) => r.prior,
        },
        {
          key: "growth",
          header: "Change",
          numeric: true,
          cell: (r) => change(r.value, r.prior) + "%",
          sortValue: (r) => change(r.value, r.prior),
        },
      ]}
    />
  );
}
export function AnalyticsDashboard() {
  const [period, set] = React.useState(periods[0]);
  const data = readershipReport(period);
  const [inspection, inspect] = React.useState("");
  return (
    <Surface flow="section">
      <Filter
        label="Readership period"
        values={periods}
        value={period}
        onChange={(v) => {
          set(v);
          inspect("");
        }}
      />
      <KPIGroup
        label="Circulation desk"
        items={[
          { label: "Article reads", value: data.value, change: change(data.value, data.prior) },
          { label: "Weekly average", value: Math.round(data.value / data.span) },
          { label: "Highest week", value: Math.max(...data.series.map((s) => s.value)) },
        ]}
      />
      <Panel
        title="Readership by week"
        description="Editorial traffic · compare each week with the corresponding week of the preceding period."
      >
        <AreaChart
          label="Weekly readership"
          data={data.series}
          series={["Current period", "Previous period"]}
          onInspect={(point) => inspect(point.label + " · " + formatNumber(point.value) + " reads")}
        />
        {inspection && <Typography role="status">{inspection}</Typography>}
      </Panel>
      <Surface flow="columns">
        <Panel title="Acquisition">
          <BarChart label="Channel traffic" data={data.sources} horizontal series={["Current", "Previous"]} />
        </Panel>
        <Panel title="Most-read editions">
          <EditionTable rows={data.editions} />
        </Panel>
      </Surface>
    </Surface>
  );
}
export function DataDashboard() {
  const [period, set] = React.useState(periods[0]),
    [channel, pick] = React.useState("All channels");
  const d = readershipReport(period, channel);
  return (
    <Surface flow="section">
      <Panel
        title="Edition performance"
        description="Compare matched periods within one acquisition channel."
      >
        <Surface flow="split">
          <Filter label="Reporting window" values={periods} value={period} onChange={set} />
          <Filter
            label="Acquisition channel"
            values={["All channels", ...channels]}
            value={channel}
            onChange={pick}
          />
        </Surface>
      </Panel>
      <KPIGroup
        label="Matched periods"
        items={[
          { label: "Current reads", value: d.value },
          { label: "Previous reads", value: d.prior },
          { label: "Net new reads", value: d.value - d.prior, change: change(d.value, d.prior) },
        ]}
      />
      <Panel title="Edition comparison" description={channel + " · " + period}>
        <BarChart
          label="Edition comparisons"
          data={d.editions.map((e) => ({ label: e.name, value: e.value, compare: e.prior }))}
          series={["Current", "Previous"]}
        />
      </Panel>
      <Panel title="Underlying counts">
        <EditionTable rows={d.editions} />
        <Download
          file="edition-performance.csv"
          content={[
            "Edition,Channel,Period,Current,Previous",
            ...d.editions.map((e) => [e.name, channel, period, e.value, e.prior].join(",")),
          ].join("\n")}
        >
          Export comparison
        </Download>
      </Panel>
    </Surface>
  );
}
export function ExecutiveSummary() {
  const [period, set] = React.useState(periods[0]);
  const d = readershipReport(period);
  const goals = d.sources.map((source, i) => ({ ...source, goal: [970, 610, 340][i] * d.span }));
  const shortfall = [...goals].sort((a, b) => a.value / a.goal - b.value / b.goal)[0];
  const best = [...d.editions].sort((a, b) => b.value - b.prior - (a.value - a.prior))[0];
  const findings = [
    best.name +
      " added " +
      formatNumber(best.value - best.prior) +
      " reads, the largest gain across editions.",
    shortfall.label +
      " reached " +
      Math.round((shortfall.value / shortfall.goal) * 100) +
      "% of plan. " +
      (shortfall.value < shortfall.goal
        ? formatNumber(shortfall.goal - shortfall.value) + " more reads would close the gap."
        : "All channels met their targets."),
  ];
  return (
    <Surface flow="section">
      <Filter label="Briefing period" values={periods} value={period} onChange={set} />
      <KPIGroup
        label="Editorial scorecard"
        items={[
          { label: "Reads delivered", value: d.value, change: change(d.value, d.prior) },
          { label: "Period target", value: sum(goals.map((g) => g.goal)) },
          {
            label: "Targets met",
            value: goals.filter((g) => g.value >= g.goal).length,
            note: "Across three acquisition channels",
          },
        ]}
      />
      <Surface flow="columns">
        <Panel title="Channel commitments" description="Actual readership against the circulation plan">
          {goals.map((g) => (
            <Surface flow="field" key={g.label}>
              <Surface flow="split">
                <Typography variant="label">{g.label}</Typography>
                <Typography variant="value">
                  {formatNumber(g.value)} / {formatNumber(g.goal)}
                </Typography>
              </Surface>
              <Progress
                aria-label={g.label + " attainment"}
                value={Math.min(100, (100 * g.value) / g.goal)}
              />
            </Surface>
          ))}
        </Panel>
        <Panel title="Publisher’s briefing" description={period}>
          {findings.map((text) => (
            <Typography key={text}>{text}</Typography>
          ))}
          <Download
            file="publisher-briefing.txt"
            content={[
              period,
              ...findings,
              ...goals.map((g) => g.label + ": " + g.value + " / " + g.goal),
            ].join("\n\n")}
          >
            Download briefing
          </Download>
        </Panel>
      </Surface>
      <Panel title="Circulation trend">
        <LineChart label="Scorecard trend" data={d.series} series={["Current", "Previous"]} />
      </Panel>
    </Surface>
  );
}
