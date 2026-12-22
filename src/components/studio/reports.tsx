"use client";

import * as React from "react";
import { InlineSelect } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { AreaChart, BarChart, PieChart, LineChart, RadialChart, Widget } from "@/components/ui/charts";
import { TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { KPIGroup, NumberValue } from "@/components/ui/metrics";
import { NumberField, NumberStepper } from "@/components/ui/number-field";
import { AlertDialog } from "@/components/ui/overlays";
import { Timeline, Typography } from "@/components/ui/surface";
import { Switch } from "@/components/ui/switch";
import { DataGrid, Table } from "@/components/ui/table";

const money = { style: "currency", currency: "USD" } as const;
const dollars = new Intl.NumberFormat("en-US", money).format;
const items = (names: string[]) => names.map((label) => ({ label, value: label }));
const expenses = [
  { id: 1, title: "Train tickets", value: 78, month: "March" },
  { id: 2, title: "Groceries", value: 124, month: "March" },
  { id: 3, title: "Rent", value: 880, month: "March" },
  { id: 4, title: "Rent", value: 880, month: "February" },
  { id: 5, title: "Furniture", value: 320, month: "February" },
  { id: 6, title: "Dinner", value: 69, month: "January" },
  { id: 7, title: "Rent", value: 880, month: "January" },
];

export function Finances() {
  const [transactions, set] = React.useState(expenses);
  const [month, filter] = React.useState("March");
  const id = React.useRef(expenses.length);
  const months = ["January", "February", "March"];
  const totals = months.map((label) => ({
    label,
    value: transactions.filter((t) => t.month === label).reduce((sum, t) => sum + t.value, 0),
  }));
  const spent = totals.find((d) => d.label === month)!.value;
  const [version, reset] = React.useState(0);
  return (
    <>
      <KPIGroup
        label="Budget"
        items={[
          { id: "spending", label: month + " spending", value: spent, format: money },
          { label: "Budget left", value: 1500 - spent, format: money },
        ]}
      />
      <Widget
        title="Household expenses"
        description="Sample ledger · Changes stay in this preview."
        action={<InlineSelect label="Month" items={items(months)} value={month} onValueChange={filter} />}
      >
        <BarChart label="Monthly spending" data={totals} format={dollars} />
        <DataGrid
          label="Expenses"
          rowKey={(r) => String(r.id)}
          searchText={(r) => r.title}
          rows={transactions.filter((t) => t.month === month)}
          columns={[
            { key: "title", header: "Expense", cell: (r) => r.title, sortValue: (r) => r.title },
            {
              key: "amount",
              header: "Amount",
              numeric: true,
              cell: (r) => <NumberValue format={money} value={r.value} />,
              sortValue: (r) => r.value,
            },
            {
              key: "actions",
              header: "Actions",
              cell: (r) => (
                <AlertDialog
                  title={"Delete " + r.title + "?"}
                  description="The monthly report will update."
                  confirm="Delete"
                  destructive
                  onConfirm={() => set((prev) => prev.filter((t) => t.id !== r.id))}
                  trigger={
                    <Button variant="neutral" mode="ghost" size="small" aria-label={"Delete " + r.title}>
                      Delete
                    </Button>
                  }
                />
              ),
            },
          ]}
        />
      </Widget>
      <Widget title={"Add a " + month + " expense"}>
        <Form
          key={version}
          onValidSubmit={(data) => {
            const row = {
              month,
              title: String(data.get("title")).trim(),
              value: Number(data.get("amount")),
              id: ++id.current,
            };
            set((prev) => [row, ...prev]);
            reset((prev) => prev + 1);
          }}
        >
          <TextField
            label="Expense name"
            name="title"
            required
            validate={(v) => (v.trim() ? undefined : "Enter a name")}
          />
          <NumberField label="Amount" name="amount" required min={0.01} step={0.01} prefix="$" hideControls />
          <Button type="submit">Add expense</Button>
        </Form>
      </Widget>
    </>
  );
}

const balances = [
  { label: "Bitcoin", value: 6180, units: 0.1 },
  { label: "Ether", value: 3450, units: 1.25 },
  { label: "USDC", value: 2100, units: 2100 },
].map((asset, colorIndex) => ({ ...asset, colorIndex }));
export function Portfolio() {
  const [hidden, conceal] = React.useState(false);
  const [asset, select] = React.useState("All assets");
  const data = balances.filter((d) => asset === "All assets" || asset === d.label);
  const total = data.reduce((acc, d) => acc + d.value, 0);
  return (
    <>
      <Widget
        title="Portfolio"
        description="Simulated balances and price history"
        action={
          <InlineSelect
            label="Asset"
            value={asset}
            onValueChange={select}
            items={items(["All assets", ...balances.map((d) => d.label)])}
          />
        }
      >
        <Typography variant="heading">
          {hidden ? "Balance hidden" : <NumberValue animated value={total} format={money} />}
        </Typography>
        <Typography variant="label">Hide values</Typography>
        <Switch aria-label="Hide values" checked={hidden} onCheckedChange={conceal} />
        {!hidden && (
          <AreaChart
            label="Portfolio value"
            format={dollars}
            data={[0.84, 0.82, 0.91, 0.95, 0.92, 0.98, 1].map((v, i) => ({
              label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
              value: asset === "USDC" ? total : v * total,
            }))}
          />
        )}
      </Widget>
      <Widget title="Holdings">
        {!hidden && <PieChart data={data} label="Allocation" format={dollars} />}
        <Table
          label="Holdings"
          rows={data}
          rowKey={(d) => d.label}
          columns={[
            { key: "asset", header: "Asset", cell: (d) => d.label, sortValue: (d) => d.label },
            {
              key: "units",
              header: "Units",
              numeric: true,
              cell: (d) => (hidden ? "•••" : <NumberValue value={d.units} />),
            },
            {
              key: "usd",
              header: "USD",
              numeric: true,
              cell: (d) => (hidden ? "•••" : <NumberValue value={d.value} format={money} />),
            },
          ]}
        />
      </Widget>
    </>
  );
}

export function Fitness() {
  const [period, filter] = React.useState("This week");
  const [minutes, adjust] = React.useState(15);
  const [log, record] = React.useState<number[]>([]);
  const total = log.reduce((sum, t) => sum + t, 0);
  const current = period === "This week";
  const active = current ? [33, 18, 41, 17, 37, 27, 12 + total] : [14, 25, 8, 58, 29, 13, 22];
  const weekly = active.reduce((sum, n) => sum + n, 0);
  const days = active.filter((n) => n >= 30).length;
  return (
    <>
      <Widget
        title="Activity"
        action={
          <InlineSelect
            label="Activity period"
            items={items(["This week", "Last week"])}
            value={period}
            onValueChange={filter}
          />
        }
      >
        <RadialChart
          label="Weekly goals"
          max={100}
          format={(n) => Math.round(n) + "%"}
          data={[
            { label: "Minutes", value: Math.min(100, (100 * weekly) / 210) },
            { label: "Active days", value: (100 * days) / 7 },
          ]}
        />
        <KPIGroup
          label="Week totals"
          items={[
            { label: "Minutes", value: weekly },
            { label: "Days above 30 min", value: days },
          ]}
        />
        <LineChart
          label="Daily exercise"
          data={active.map((value, i) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], value }))}
        />
      </Widget>
      {current && (
        <Widget title="Log a walk" description="Add minutes to Sunday in this preview.">
          <NumberStepper label="Minutes" value={minutes} onValueChange={adjust} step={5} min={5} max={120} />
          <Button onClick={() => record((prev) => [minutes, ...prev])}>Add walk</Button>
          <Timeline
            label="Walks"
            items={log.map((m, i) => ({ id: String(i), time: "Sunday", title: "Walk · " + m + " minutes" }))}
          />
        </Widget>
      )}
    </>
  );
}
