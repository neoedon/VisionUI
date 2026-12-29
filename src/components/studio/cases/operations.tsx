"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, LineChart } from "@/components/ui/charts";
import { CheckboxGroup } from "@/components/ui/choice-group";
import { SearchField, TextField } from "@/components/ui/field-controls";
import { SplitView } from "@/components/ui/layout";
import { KPIGroup } from "@/components/ui/metrics";
import { Progress } from "@/components/ui/misc";
import { LinkButton } from "@/components/ui/navigation";
import { Surface, Timeline, Typography } from "@/components/ui/surface";
import { Table } from "@/components/ui/table";
import { textList, textMap, useTemplateDocument } from "../template-store";
import { Download, Filter, options, Panel } from "./shared";

const incidents = [
  {
    id: "INC-142",
    title: "Proof uploads waiting in queue",
    service: "Ingest",
    severity: "P1",
    time: "09:42",
    observer: "Asha",
    evidence:
      "The oldest pending PDF is 16 minutes old. Workers are retrying jobs from the morning print run.",
    action: "Drain the retry queue and verify a fresh upload.",
  },
  {
    id: "INC-141",
    title: "Image renders timing out",
    service: "Renderer",
    severity: "P2",
    time: "09:18",
    observer: "Leon",
    evidence: "Four landscape proofs exceeded the render budget after the image profile update.",
    action: "Rebuild the affected proofs with the previous profile.",
  },
  {
    id: "INC-140",
    title: "Delayed dispatch receipts",
    service: "Dispatch",
    severity: "P2",
    time: "08:50",
    observer: "Mira",
    evidence: "Receipt delivery stalled for the west distribution center; order records are intact.",
    action: "Replay the outstanding delivery confirmations.",
  },
  {
    id: "INC-139",
    title: "Duplicate source documents",
    service: "Ingest",
    severity: "P3",
    time: "08:31",
    observer: "Leon",
    evidence: "A reconnect submitted the same proof twice for one edition.",
    action: "Compare source IDs before clearing the duplicate.",
  },
  {
    id: "INC-138",
    title: "Stale preview cache",
    service: "Renderer",
    severity: "P3",
    time: "07:54",
    observer: "Asha",
    evidence: "Two cover previews still show a superseded proof revision.",
    action: "Invalidate the revision and request a new proof.",
  },
];
const services = ["Ingest", "Renderer", "Dispatch"];
type IncidentLog = Record<string, string[]>;
function isIncidentLog(input: unknown): input is IncidentLog {
  return (
    !!input && typeof input === "object" && !Array.isArray(input) && Object.values(input).every(textList)
  );
}
const phase = (event?: string) =>
  event?.startsWith("Resolved: ") ? "Resolved" : event === "Investigating" ? event : "Open";
function useIncidents() {
  const [history, save] = useTemplateDocument("press-incident-log", {}, isIncidentLog);
  const status = (id: string) => phase(history[id]?.at(-1));
  function transition(id: string, expected: string, event: string) {
    save((previous) => {
      const entries = previous[id] ?? [];
      return phase(entries.at(-1)) === expected ? { ...previous, [id]: [...entries, event] } : previous;
    });
  }
  return { history, status, transition };
}

export function IncidentConsole() {
  const { history, status, transition } = useIncidents();
  const [filter, change] = React.useState("Active");
  const [query, search] = React.useState("");
  const [selected, select] = React.useState("");
  const [scope, setScope] = useTemplateDocument(
    "press-triage-service",
    "",
    (x): x is string => typeof x === "string",
  );
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const visible = incidents.filter(
    (i) =>
      (!scope || i.service === scope) &&
      (filter === "All" || (filter === "Active" ? status(i.id) !== "Resolved" : status(i.id) === filter)) &&
      [i.id, i.title, i.service, i.severity].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const row = visible.find((i) => i.id === selected) ?? visible[0];
  const state = row && status(row.id);
  return (
    <Surface flow="section">
      <Surface flow="split">
        <Filter
          label="Incident state"
          values={["Active", "Resolved", "All"]}
          value={filter}
          onChange={change}
        />
        {scope && (
          <Button variant="neutral" mode="outline" onClick={() => setScope("")}>
            Clear {scope} scope
          </Button>
        )}
      </Surface>
      <SearchField
        aria-label="Find incident"
        placeholder="Search ID, severity or service"
        value={query}
        onValueChange={search}
      />
      <SplitView
        open={!!selected && !!row}
        onBack={() => select("")}
        list={
          <Table
            label="Incident queue"
            rows={visible}
            rowKey={(r) => r.id}
            columns={[
              {
                key: "case",
                header: "Incident",
                cell: (r) => (
                  <Button variant="neutral" mode="ghost" onClick={() => select(r.id)}>
                    {r.title}
                  </Button>
                ),
              },
              {
                key: "level",
                header: "Priority",
                cell: (r) => <Badge status={r.severity === "P1" ? "danger" : "warning"}>{r.severity}</Badge>,
                sortValue: (r) => r.severity,
              },
              { key: "time", header: "Opened", cell: (r) => r.time, sortValue: (r) => r.time },
            ]}
          />
        }
        detail={
          row ? (
            <Panel title={row.id + " · " + row.service} description={row.title}>
              <Typography>{row.evidence}</Typography>
              <Typography variant="label">Recovery procedure</Typography>
              <Typography>{row.action}</Typography>
              <Timeline
                label="Incident history"
                items={[
                  { id: "open", title: "Alert opened by " + row.observer, time: row.time },
                  ...(history[row.id] ?? []).map((event, index) => ({
                    id: String(index),
                    time: "Update " + (index + 1),
                    title:
                      event === "Investigating"
                        ? "Claimed by you"
                        : event === "Open"
                          ? "Incident reopened"
                          : "Service restored",
                    description: event.startsWith("Resolved: ") ? event.slice(10) : undefined,
                  })),
                ]}
              />
              {state === "Open" && (
                <Button onClick={() => transition(row.id, "Open", "Investigating")}>Claim incident</Button>
              )}
              {state === "Investigating" && (
                <>
                  <TextField
                    label="Resolution note"
                    value={notes[row.id] ?? ""}
                    onChange={(e) => setNotes({ ...notes, [row.id]: e.target.value })}
                  />
                  <Button
                    disabled={!notes[row.id]?.trim()}
                    onClick={() => {
                      transition(row.id, "Investigating", "Resolved: " + notes[row.id].trim());
                      setNotes({ ...notes, [row.id]: "" });
                      change("Resolved");
                      select(row.id);
                    }}
                  >
                    Resolve incident
                  </Button>
                </>
              )}
              {state === "Resolved" && (
                <Button
                  variant="neutral"
                  mode="outline"
                  onClick={() => {
                    transition(row.id, "Resolved", "Open");
                    change("Active");
                  }}
                >
                  Reopen incident
                </Button>
              )}
            </Panel>
          ) : (
            <Typography>No incidents match this view.</Typography>
          )
        }
      />
    </Surface>
  );
}

const telemetry = [
  [182, 195, 211, 235, 410, 562, 481, 327, 281, 220, 202, 194],
  [310, 325, 314, 365, 420, 396, 345, 390, 342, 330, 319, 312],
  [90, 87, 93, 104, 124, 158, 143, 112, 104, 98, 92, 89],
];
export function ServiceMonitoring() {
  const [service, pick] = React.useState("Ingest");
  const [window, setWindow] = React.useState("Last hour");
  const { status } = useIncidents();
  const [, setScope] = useTemplateDocument(
    "press-triage-service",
    "",
    (v): v is string => typeof v === "string",
  );
  const offset = window === "Last hour" ? 6 : 0;
  const series = telemetry[services.indexOf(service)].slice(offset).map((value, i) => ({
    label: [
      String(8 + Math.floor((i + offset) / 6)).padStart(2, "0"),
      String(((i + offset) % 6) * 10).padStart(2, "0"),
    ].join(":"),
    value,
    compare: 250,
  }));
  const failedRequests = [
    [1, 1, 2, 3, 8, 14, 12, 6, 3, 2, 1, 1],
    [2, 3, 3, 4, 6, 5, 3, 5, 3, 2, 2, 1],
    [0, 0, 1, 1, 2, 4, 3, 2, 1, 1, 0, 0],
  ][services.indexOf(service)].slice(offset);
  const alerts = incidents.filter((i) => i.service === service && status(i.id) !== "Resolved");
  return (
    <Surface flow="section">
      <Surface flow="split">
        <Filter label="Service" values={services} value={service} onChange={pick} />
        <Filter
          label="Observation window"
          values={["Last hour", "Two hours"]}
          value={window}
          onChange={setWindow}
        />
      </Surface>
      <KPIGroup
        label="Service readings"
        items={[
          { label: "Latest p95 · ms", value: series.at(-1)!.value },
          { label: "Peak p95 · ms", value: Math.max(...series.map((s) => s.value)) },
          { label: "Active incidents", value: alerts.length },
        ]}
      />
      <Panel title={service + " latency"} description="Sampled every ten minutes · target 250 ms">
        <LineChart label="Latency history" data={series} series={["Observed", "Target"]} />
      </Panel>
      <Panel title="Failed requests" description="Errors per 1,000 requests in each sample">
        <BarChart
          label="Service error rate"
          data={series.map((point, i) => ({ label: point.label, value: failedRequests[i] }))}
        />
      </Panel>
      <Panel title="Incident handoff" description="Active cases affecting this service">
        <Table
          label="Active alerts"
          rows={alerts}
          rowKey={(r) => r.id}
          columns={[
            { key: "id", header: "Case", cell: (r) => r.id },
            { key: "title", header: "Alert", cell: (r) => r.title },
            { key: "state", header: "Status", cell: (r) => status(r.id) },
          ]}
        />
        <LinkButton href="#templates/incident-console" onClick={() => setScope(service)}>
          Open service incidents
        </LinkButton>
      </Panel>
    </Surface>
  );
}

const deliverables = [
  {
    id: "OPS-24",
    name: "Approve the spring proof",
    owner: "Mira",
    date: "Apr 12",
    description:
      "The spot ink shifts on uncoated stock. Sign off the physical proof before releasing the plate.",
    checks: ["Inspect ink drawdown", "Approve revised proof", "Release plates"],
  },
  {
    id: "OPS-25",
    name: "Pack the archive edition",
    owner: "Leon",
    date: "Apr 14",
    description: "Set aside numbered copies for the archive before the distributor collection.",
    checks: ["Count numbered copies", "Seal archive cartons", "Book collection"],
  },
  {
    id: "OPS-26",
    name: "Deliver subscriber copies",
    owner: "Asha",
    date: "Apr 16",
    description: "Check international address exceptions and stage both dispatch batches.",
    checks: ["Validate addresses", "Split dispatch batches", "Confirm carrier handoff"],
  },
];
function useRelease() {
  const [checked, check] = useTemplateDocument(
    "press-release-checks",
    [deliverables[0].checks[0], deliverables[1].checks[0]],
    textList,
  );
  const [owners, assign] = useTemplateDocument("press-release-owners", {}, textMap);
  const [id, pick] = useTemplateDocument(
    "press-release-item",
    "OPS-24",
    (v): v is string => typeof v === "string",
  );
  return {
    checked,
    check,
    owners,
    assign,
    pick,
    item: deliverables.find((d) => d.id === id) ?? deliverables[0],
  };
}
export function WorkItem() {
  const { item, checked, check, owners, assign } = useRelease();
  const [notes, write] = useTemplateDocument("press-item-notes", {}, textMap);
  const [draft, edit] = React.useState("");
  const done = item.checks.filter((c) => checked.includes(c));
  return (
    <Surface flow="columns">
      <Panel title={item.name} description={item.id + " · Spring edition"}>
        <Badge status={done.length === item.checks.length ? "success" : "info"}>
          {done.length === item.checks.length ? "Complete" : "In production"}
        </Badge>
        <Typography>{item.description}</Typography>
        <Progress aria-label="Acceptance progress" value={(done.length / item.checks.length) * 100} />
        <CheckboxGroup
          label="Acceptance checks"
          options={options(item.checks)}
          value={done}
          onValueChange={(v) => check((prev) => [...prev.filter((x) => !item.checks.includes(x)), ...v])}
        />
        <Timeline
          label="Work history"
          items={[
            { id: "created", time: "Intake", title: "Added to spring release" },
            ...(notes[item.id] || "")
              .split("\n")
              .filter(Boolean)
              .map((title, i) => ({ id: String(i), time: "Handoff " + (i + 1), title })),
          ]}
        />
        <TextField label="Handoff note" value={draft} onChange={(e) => edit(e.target.value)} />
        <Button
          disabled={!draft.trim()}
          onClick={() => {
            write({ ...notes, [item.id]: [notes[item.id], draft.trim()].filter(Boolean).join("\n") });
            edit("");
          }}
        >
          Post note
        </Button>
      </Panel>
      <Panel title="Production assignment" description={"Due " + item.date}>
        <Filter
          label="Assigned producer"
          values={["Mira", "Leon", "Asha"]}
          value={owners[item.id] || item.owner}
          onChange={(v) => assign({ ...owners, [item.id]: v })}
        />
        <Typography>
          {done.length} of {item.checks.length} checks signed off
        </Typography>
        <Download
          file={item.id + "-job-ticket.txt"}
          content={[
            item.id,
            item.name,
            item.description,
            "Owner: " + (owners[item.id] || item.owner),
            "Due: " + item.date,
            ...item.checks.map((c) => (done.includes(c) ? "[x] " : "[ ] ") + c),
          ].join("\n")}
        >
          Download job ticket
        </Download>
        <LinkButton href="#templates/project-status-dashboard">View release schedule</LinkButton>
      </Panel>
    </Surface>
  );
}
export function ProjectStatus() {
  const { checked, owners, pick, item } = useRelease();
  const done = deliverables.flatMap((d) => d.checks).filter((c) => checked.includes(c)).length;
  return (
    <Surface flow="section">
      <Panel
        title="Spring edition · production schedule"
        description="Approval, packing and dispatch · April 12–16"
      >
        <Progress aria-label="Release completion" value={(100 * done) / 9} />
        <KPIGroup
          label="Release measures"
          items={[
            { label: "Checks complete", value: done },
            { label: "Checks remaining", value: 9 - done },
            {
              label: "Milestones ready",
              value: deliverables.filter((d) => d.checks.every((c) => checked.includes(c))).length,
            },
          ]}
        />
      </Panel>
      <Panel
        title="Release sequence"
        description="Each milestone closes when its three acceptance checks pass."
      >
        <Timeline
          label="Spring edition timeline"
          items={deliverables.map((d) => ({
            id: d.id,
            time: d.date,
            title: d.name,
            description:
              d.checks.filter((c) => !checked.includes(c)).length +
              " outstanding checks · " +
              (owners[d.id] || d.owner),
            status: d.checks.every((c) => checked.includes(c)) ? "success" : "info",
          }))}
        />
      </Panel>
      <Panel title="Milestones">
        <Table
          label="Release milestones"
          rowKey={(r) => r.id}
          rows={deliverables}
          columns={[
            {
              key: "task",
              header: "Deliverable",
              cell: (r) => (
                <Button variant="neutral" mode="ghost" onClick={() => pick(r.id)}>
                  {r.name}
                </Button>
              ),
            },
            { key: "owner", header: "Owner", cell: (r) => owners[r.id] || r.owner },
            { key: "date", header: "Due", cell: (r) => r.date },
            {
              key: "checks",
              header: "Checks",
              cell: (r) => r.checks.filter((c) => checked.includes(c)).length + "/3",
            },
          ]}
        />
      </Panel>
      <Panel title={item.name} description={item.description}>
        <Typography>
          {item.checks.filter((c) => !checked.includes(c)).join(" · ") || "All acceptance checks complete."}
        </Typography>
        <LinkButton href="#templates/work-item-detail">Open work item</LinkButton>
      </Panel>
    </Surface>
  );
}
