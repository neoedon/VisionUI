"use client";

import * as React from "react";
import { InlineSelect } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { ComposedChart, Widget } from "@/components/ui/charts";
import { CellColorPicker, CellSelect, CellSlider, CellSwitch } from "@/components/ui/cells";
import { TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { KPIGroup, Meter } from "@/components/ui/metrics";
import { AlertDialog, Drawer, Toast, ToastProvider } from "@/components/ui/overlays";
import { ActionBar, Timeline } from "@/components/ui/surface";
import { DataGrid, Table, type Column } from "@/components/ui/table";
import { stateColors } from "@/design-system/tokens";

export const phases = ["New", "Trial", "Customer"].map((label) => ({ value: label, label }));
type Contact = { name: string; email: string; stage: string; score: number; active: boolean; color: string };
export const contacts: Contact[] = [
  "Alex Lee",
  "Ravi Park",
  "Morgan Wu",
  "Dani Tran",
  "Kei Rivera",
  "Cleo Diaz",
  "Sasha Reed",
  "Jo Ellis",
].map((name, i) => ({
  name,
  email: name.split(" ")[0].toLowerCase() + "@example.com",
  stage: phases[i % 3].value,
  score: [67, 81, 92, 32, 64, 89, 48, 74][i],
  active: i !== 3,
  color: Object.values(stateColors)[i % 6].base,
}));
export const simpleColumns: Column<Contact>[] = [
  { key: "name", header: "Contact", cell: (r) => r.name, sortValue: (r) => r.name },
  { key: "stage", header: "Stage", cell: (r) => r.stage, sortValue: (r) => r.stage },
  { key: "score", header: "Score", cell: (r) => r.score, numeric: true, sortValue: (r) => r.score },
];
export function Contacts({ page = false }: { page?: boolean }) {
  const [rows, set] = React.useState(contacts);
  const [selection, select] = React.useState<string[]>([]);
  const [open, show] = React.useState(false);
  const [removed, remember] = React.useState<Contact[]>([]);
  const [message, announce] = React.useState("");
  function patch(email: string, change: Partial<Contact>) {
    set((data) => data.map((row) => (row.email === email ? { ...row, ...change } : row)));
  }
  function create(data: FormData) {
    const name = String(data.get("name")).trim(),
      email = String(data.get("email")).trim().toLowerCase();
    if (!name || !email || rows.some((row) => row.email === email)) return;
    set([{ name, email, stage: "New", score: 0, active: true, color: stateColors.info.base }, ...rows]);
    show(false);
    remember([]);
    announce("Added " + name);
  }
  const columns: Column<Contact>[] = [
    simpleColumns[0],
    {
      ...simpleColumns[1],
      cell: (r) => (
        <CellSelect
          label={r.name + " stage"}
          value={r.stage}
          items={phases}
          onValueChange={(stage) => patch(r.email, { stage })}
        />
      ),
    },
    {
      ...simpleColumns[2],
      cell: (r) => (
        <CellSlider
          label={r.name + " score"}
          defaultValue={0}
          value={r.score}
          onValueChange={(score) => patch(r.email, { score })}
        />
      ),
    },
    {
      key: "status",
      header: "Active",
      cell: (r) => (
        <CellSwitch
          label={r.name + " active"}
          defaultValue={false}
          value={r.active}
          onValueChange={(active) => patch(r.email, { active })}
        />
      ),
    },
    {
      key: "color",
      header: "Label",
      cell: (r) => (
        <CellColorPicker
          label={r.name + " label"}
          defaultValue={r.color}
          value={r.color}
          onValueChange={(color) => patch(r.email, { color })}
        />
      ),
    },
  ];
  const active = rows.filter((row) => row.active).length;
  return (
    <ToastProvider>
      {page && (
        <KPIGroup
          label="Overview"
          items={[
            { label: "Contacts", value: rows.length },
            { label: "Active", value: active },
            { label: "Customers", value: rows.filter((r) => r.stage === "Customer").length },
          ]}
        />
      )}
      <Widget
        title="Contacts"
        description="Changes stay in this preview."
        action={
          <Drawer
            title="New contact"
            open={open}
            onOpenChange={show}
            trigger={<Button size="small">Add contact</Button>}
          >
            <Form onValidSubmit={create}>
              <TextField
                name="name"
                label="Full name"
                required
                validate={(v) => (v.trim() ? undefined : "Enter a name.")}
              />
              <TextField
                name="email"
                type="email"
                label="Email"
                required
                validate={(v) =>
                  rows.some((row) => row.email === v.trim().toLowerCase())
                    ? "This email is already in the list."
                    : undefined
                }
              />
              <Button type="submit">Create contact</Button>
            </Form>
          </Drawer>
        }
      >
        <ActionBar count={selection.length} label="Selected contacts" onClear={() => select([])}>
          <AlertDialog
            trigger={
              <Button type="button" size="small" variant="danger" mode="outline">
                Remove
              </Button>
            }
            title="Remove selected contacts?"
            description="This affects only the preview list."
            confirm="Remove contacts"
            destructive
            onConfirm={() => {
              remember(rows.filter((r) => selection.includes(r.email)));
              set(rows.filter((r) => !selection.includes(r.email)));
              announce("Removed " + selection.length + (selection.length === 1 ? " contact" : " contacts"));
              select([]);
            }}
          />
        </ActionBar>
        <DataGrid
          label="Contacts"
          rows={rows}
          rowKey={(r) => r.email}
          rowLabel={(r) => r.name}
          columns={columns}
          searchText={(r) => [r.name, r.email, r.stage].join(" ")}
          selection={selection}
          onSelectionChange={select}
        />
      </Widget>
      <Toast
        open={!!message}
        onOpenChange={(v) => {
          if (!v) announce("");
        }}
        title={message}
        action={
          removed.length
            ? {
                label: "Undo",
                onClick: () => {
                  set((data) => [...removed.filter((row) => !data.some((item) => item.email === row.email)), ...data]);
                  remember([]);
                },
              }
            : undefined
        }
      />
    </ToastProvider>
  );
}

export function Dashboard() {
  const [period, change] = React.useState("7");
  const week = period === "7";
  const data = week ? contacts.slice(0, 4) : contacts;
  const active = data.filter((c) => c.active).length;
  return (
    <>
      <KPIGroup
        label="Sales overview"
        items={[
          { label: "Leads", value: data.length, change: week ? 0.12 : 0.08 },
          { label: "Active leads", value: active, change: week ? -0.05 : 0.07 },
          {
            label: "Mean score",
            value: data.reduce((sum, item) => sum + item.score, 0) / data.length,
            format: { maximumFractionDigits: 1 },
          },
        ]}
      />
      <Widget
        title="Lead quality"
        action={
          <InlineSelect
            label="Report period"
            items={[
              { label: "Last 7 days", value: "7" },
              { label: "Last 30 days", value: "30" },
            ]}
            value={period}
            onValueChange={change}
          />
        }
      >
        <ComposedChart
          label="Lead scores"
          data={data.map((r) => ({ label: r.name, value: r.score, compare: 70 }))}
          series={["Score", "Target"]}
          max={100}
        />
      </Widget>
      <Widget title="Follow-up">
        <Meter label="Active contacts" value={active} max={data.length} />
        <Table
          label="Leads"
          columns={simpleColumns}
          rows={data}
          rowKey={(r) => r.email}
          defaultSort={{ key: "score", direction: "descending" }}
        />
      </Widget>
      <Widget title="Recent updates">
        <Timeline
          label="Sales updates"
          items={data.slice(-3).map((r, i) => ({
            title: r.name,
            time: ["Today", "Yesterday", "Last week"][i],
            description: r.stage,
            id: r.email,
          }))}
        />
      </Widget>
    </>
  );
}
