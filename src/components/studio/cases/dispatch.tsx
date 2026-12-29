"use client";

import * as React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckboxGroup } from "@/components/ui/choice-group";
import { SearchField, TextField } from "@/components/ui/field-controls";
import { SplitView } from "@/components/ui/layout";
import { KPIGroup } from "@/components/ui/metrics";
import { LinkButton } from "@/components/ui/navigation";
import { Surface, Timeline, Typography } from "@/components/ui/surface";
import { Table, type Column } from "@/components/ui/table";
import { textMap, textList, useTemplateDocument } from "../template-store";
import { Download, Filter, money, options, Panel } from "./shared";

const editions = [
  { name: "Estuary · field atlas", price: 38 },
  { name: "Margins · print journal", price: 24 },
  { name: "Night index · folio", price: 52 },
];
const orders = [
  {
    id: "FS-1804",
    buyer: "Low Tide Books",
    region: "West",
    carrier: "Ground",
    freight: 12,
    units: [6, 8, 0],
    state: "Picking",
  },
  {
    id: "FS-1803",
    buyer: "Index Reading Room",
    region: "East",
    carrier: "Express",
    freight: 26,
    units: [3, 0, 2],
    state: "Packed",
  },
  {
    id: "FS-1802",
    buyer: "Canal Press",
    region: "Europe",
    carrier: "Air",
    freight: 42,
    units: [4, 6, 3],
    state: "Picking",
  },
  {
    id: "FS-1801",
    buyer: "Pine Street Editions",
    region: "West",
    carrier: "Ground",
    freight: 12,
    units: [0, 12, 2],
    state: "Dispatched",
  },
  {
    id: "FS-1800",
    buyer: "Northbank Library",
    region: "Europe",
    carrier: "Air",
    freight: 34,
    units: [2, 4, 1],
    state: "Packed",
  },
  {
    id: "FS-1799",
    buyer: "Studio Relay",
    region: "East",
    carrier: "Ground",
    freight: 14,
    units: [5, 3, 0],
    state: "Dispatched",
  },
];
type Order = (typeof orders)[number];
const regions = ["West", "East", "Europe"];
const stages = ["Picking", "Packed", "Dispatched"];
const subtotal = (row: Order) => row.units.reduce((sum, n, i) => sum + n * editions[i].price, 0);
const total = (row: Order) => subtotal(row) + row.freight;
function useDispatch() {
  const [states, setState] = useTemplateDocument("field-order-states", {}, textMap);
  const [id, pick] = useTemplateDocument(
    "field-order-id",
    orders[0].id,
    (v): v is string => typeof v === "string",
  );
  const row = orders.find((r) => r.id === id) ?? orders[0];
  const status = (r: Order) => (stages.includes(states[r.id]) ? states[r.id] : r.state);
  return {
    status,
    advance: () =>
      setState((prev) => ({
        ...prev,
        [row.id]:
          stages[Math.min(2, stages.indexOf(stages.includes(prev[row.id]) ? prev[row.id] : row.state) + 1)],
      })),
    row,
    pick,
  };
}
const matches = (r: Order, query: string) =>
  [r.buyer, r.id, r.region, r.carrier].join(" ").toLowerCase().includes(query.trim().toLowerCase());

export function SearchableTable() {
  const { status } = useDispatch();
  const [query, search] = React.useState("");
  const [region, choose] = React.useState("All regions");
  const [state, filter] = React.useState("All states");
  const rows = orders.filter(
    (r) =>
      (region === "All regions" || region === r.region) &&
      (state === "All states" || state === status(r)) &&
      matches(r, query),
  );
  const columns: Column<Order>[] = [
    { key: "buyer", header: "Account", cell: (r) => r.buyer, sortValue: (r) => r.buyer, pinned: "start" },
    { key: "id", header: "Order", cell: (r) => r.id, sortValue: (r) => r.id },
    { key: "state", header: "Fulfillment", cell: status, sortValue: status },
    { key: "total", header: "Invoice", numeric: true, cell: (r) => money(total(r)), sortValue: total },
  ];
  return (
    <Panel title="Dispatch ledger" description="Spring edition · wholesale invoices in USD">
      <KPIGroup
        label="Filtered ledger totals"
        items={[
          { label: "Orders in view", value: rows.length },
          { label: "Copies", value: rows.reduce((sum, r) => sum + r.units.reduce((a, b) => a + b, 0), 0) },
          { label: "Invoiced · USD", value: rows.reduce((sum, r) => sum + total(r), 0) },
        ]}
      />
      <SearchField
        aria-label="Search dispatch ledger"
        placeholder="Find an account, carrier or order"
        value={query}
        onValueChange={search}
      />
      <Surface flow="split">
        <Filter label="Region" values={["All regions", ...regions]} value={region} onChange={choose} />
        <Filter label="Fulfillment" values={["All states", ...stages]} value={state} onChange={filter} />
      </Surface>
      <Table
        label="Dispatch ledger"
        rows={rows}
        rowKey={(r) => r.id}
        columns={columns}
        emptyText="No matching shipments"
        resizable
        renderDetails={(r) => (
          <Typography>
            {r.id} · {r.region} · {r.carrier} · Freight {money(r.freight)}
          </Typography>
        )}
      />
      <Download
        file="dispatch-ledger.csv"
        content={[
          "Order,Account,Region,State,Total USD",
          ...rows.map((r) => [r.id, r.buyer, r.region, status(r), total(r)].join(",")),
        ].join("\n")}
      >
        Export matching orders
      </Download>
    </Panel>
  );
}

export function GroupedTable() {
  const { row, pick, status } = useDispatch();
  const [query, search] = React.useState("");
  const [open, inspect] = React.useState(false);
  const rows = orders.filter((r) => matches(r, query));
  return (
    <Panel
      title="Dispatch manifest"
      description="Regional consignments · open an account to inspect its packing instructions."
    >
      <SearchField
        aria-label="Search manifest"
        placeholder="Search accounts and consignments"
        value={query}
        onValueChange={(v) => {
          search(v);
          inspect(false);
        }}
      />
      <SplitView
        open={open}
        onBack={() => inspect(false)}
        list={
          <Accordion type="multiple" defaultValue={regions}>
            {regions.map((region) => {
              const group = rows.filter((r) => r.region === region);
              return (
                group.length > 0 && (
                  <AccordionItem value={region} key={region}>
                    <AccordionTrigger>
                      {region} · {group.length} orders
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table
                        label={region + " manifest"}
                        rowKey={(r) => r.id}
                        rows={group}
                        columns={[
                          {
                            key: "account",
                            header: "Account",
                            cell: (r) => (
                              <Button
                                size="small"
                                variant="neutral"
                                mode="ghost"
                                onClick={() => {
                                  pick(r.id);
                                  inspect(true);
                                }}
                              >
                                {r.buyer}
                              </Button>
                            ),
                          },
                          { key: "state", header: "Dispatch", cell: status },
                        ]}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )
              );
            })}
            {!rows.length && <Typography>No matching consignments.</Typography>}
          </Accordion>
        }
        detail={
          rows.some((r) => r.id === row.id) ? (
            <Surface tone="subtle">
              <Typography variant="heading">{row.buyer}</Typography>
              <Typography>
                {row.id} · {row.carrier}
              </Typography>
              <Typography>
                {row.units.reduce((a, b) => a + b, 0)} copies · Invoice {money(total(row))}
              </Typography>
              <LinkButton href="#templates/order-detail">Inspect order</LinkButton>
            </Surface>
          ) : (
            <Typography>Select an account to inspect its order.</Typography>
          )
        }
      />
    </Panel>
  );
}
export function OrderDetail() {
  const { row, pick, status, advance } = useDispatch();
  const [notes, write] = useTemplateDocument("field-packing-notes", {}, textMap);
  const [draft, edit] = React.useState("");
  const state = status(row);
  const step = stages.indexOf(state);
  const lines = editions.map((e, i) => ({ ...e, qty: row.units[i] })).filter((l) => l.qty > 0);
  const slip = [
    row.id,
    row.buyer,
    row.region + " · " + row.carrier,
    state,
    ...lines.map((l) => l.qty + " × " + l.name + " · " + money(l.price * l.qty)),
    "Merchandise " + money(subtotal(row)),
    "Freight " + money(row.freight),
    "Total " + money(total(row)),
    notes[row.id],
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <Surface flow="section">
      <Filter
        label="Order number"
        values={orders.map((r) => r.id)}
        value={row.id}
        onChange={(id) => {
          pick(id);
          edit("");
        }}
      />
      <Surface flow="columns">
        <Panel title={row.buyer} description={row.id + " · " + row.region + " wholesale"}>
          <Badge status={step === 2 ? "success" : "info"}>{state}</Badge>
          <Table
            label="Order lines"
            rows={lines}
            rowKey={(l) => l.name}
            columns={[
              { key: "sku", header: "Edition", cell: (l) => l.name },
              { key: "qty", header: "Qty", cell: (l) => l.qty, numeric: true },
              { key: "value", header: "Extended", cell: (l) => money(l.qty * l.price), numeric: true },
            ]}
          />
          <Typography>
            Merchandise {money(subtotal(row))} · {row.carrier} freight {money(row.freight)}
          </Typography>
          <Typography variant="metric">Total {money(total(row))}</Typography>
          {step < 2 && (
            <Button onClick={advance}>{step === 0 ? "Confirm packed" : "Confirm dispatch"}</Button>
          )}
        </Panel>
        <Panel title="Packing history" description="Local fulfillment record">
          <Timeline
            label="Fulfillment events"
            items={stages.slice(0, step + 1).map((s, i) => ({ id: s, title: s, time: "Stage " + (i + 1) }))}
          />
          {notes[row.id]?.split("\n").map((note, i) => (
            <Typography key={i}>{note}</Typography>
          ))}
          <TextField label="Packing note" value={draft} onChange={(e) => edit(e.target.value)} />
          <Button
            variant="neutral"
            mode="outline"
            disabled={!draft.trim()}
            onClick={() => {
              write((prev) => ({
                ...prev,
                [row.id]: [prev[row.id], draft.trim()].filter(Boolean).join("\n"),
              }));
              edit("");
            }}
          >
            Add packing note
          </Button>
          <Download file={row.id + "-packing-slip.txt"} content={slip}>
            Download packing slip
          </Download>
        </Panel>
      </Surface>
    </Surface>
  );
}

const quotes = [
  { name: "Alder", cost: 3.8, days: 12, waste: 2.1 },
  { name: "Millstone", cost: 4.15, days: 8, waste: 1.4 },
  { name: "Orchard", cost: 3.62, days: 16, waste: 2.8 },
  { name: "Canal", cost: 4.3, days: 10, waste: 0.9 },
];
const criteria = [
  { label: "Unit price", key: "cost", unit: "USD" },
  { label: "Lead time", key: "days", unit: "days" },
  { label: "Spoilage", key: "waste", unit: "%" },
] as const;
export function ComparisonTable() {
  const [picked, set] = useTemplateDocument(
    "print-shortlist",
    quotes.slice(0, 3).map((q) => q.name),
    textList,
  );
  const [mark, highlight] = React.useState<string[]>(["Mark best terms"]);
  const visible = quotes.filter((q) => picked.includes(q.name));
  const columns: Column<(typeof criteria)[number]>[] = [
    { key: "metric", header: "Terms", cell: (c) => c.label, pinned: "start" },
    ...visible.map((q) => ({
      key: q.name,
      header: q.name,
      cell: (c: (typeof criteria)[number]) => {
        const best = mark.length > 0 && q[c.key] === Math.min(...visible.map((v) => v[c.key]));
        const value = c.key === "cost" ? money(q.cost) : q[c.key] + " " + c.unit;
        return best ? <Badge status="success">{value} · Best</Badge> : value;
      },
    })),
  ];
  return (
    <Panel
      title="Short-run print bids"
      description="2,000 copies · uncoated stock · comparable delivered quotes. Shortlist changes are saved locally."
    >
      <CheckboxGroup
        label="Suppliers in shortlist"
        options={options(quotes.map((q) => q.name))}
        value={picked}
        onValueChange={set}
      />
      <CheckboxGroup
        label="Comparison display"
        options={options(["Mark best terms"])}
        value={mark}
        onValueChange={highlight}
      />
      {visible.length ? (
        <Table label="Supplier comparison" rows={[...criteria]} rowKey={(c) => c.key} columns={columns} />
      ) : (
        <Typography>Select suppliers to compare their bids.</Typography>
      )}
      {visible.length > 0 && (
        <Download
          file="supplier-shortlist.csv"
          content={[
            "Supplier,Unit USD,Lead days,Spoilage percent",
            ...visible.map((q) => [q.name, q.cost, q.days, q.waste].join(",")),
          ].join("\n")}
        >
          Download shortlist
        </Download>
      )}
    </Panel>
  );
}
