"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { Button } from "@/components/ui/button";
import { CellColorPicker, CellSelect, CellSlider, CellSwitch } from "@/components/ui/cells";
import { DialogClose } from "@/components/ui/dialog";
import { Description, Fieldset } from "@/components/ui/form";
import { TextField } from "@/components/ui/field-controls";
import { Link } from "@/components/ui/navigation";
import { AlertDialog, BottomSheet, Drawer, Sheet, HoverCard, Toast, ToastProvider } from "@/components/ui/overlays";
import { Table, DataGrid } from "@/components/ui/table";
import { contacts, simpleColumns, phases } from "../data-workspace";

function Confirm({ error = false }: { error?: boolean }) {
  const [archived, set] = React.useState(false);
  if (archived)
    return (
      <Button onClick={() => set(false)} variant="neutral" mode="outline">
        Restore project
      </Button>
    );
  return (
    <AlertDialog
      title="Archive project?"
      description="The project will leave your active list."
      confirm="Archive"
      destructive
      trigger={
        <Button variant="neutral" mode="outline">
          Archive project
        </Button>
      }
      onConfirm={() => {
        if (error) throw Error("This project is locked.");
        set(true);
      }}
    />
  );
}

function Notify({ undo = false }: { undo?: boolean }) {
  const [open, show] = React.useState(false);
  const [sent, set] = React.useState(false);
  return (
    <ToastProvider>
      <Button
        onClick={() => {
          show(true);
          set(true);
        }}
        variant="neutral"
        mode="outline"
      >
        {undo ? (sent ? "Move again" : "Move file") : "Notify me"}
      </Button>
      <Toast
        open={open}
        onOpenChange={show}
        title={undo ? "File moved" : "Your export is ready"}
        description={undo ? "The file is in your archive." : "Saved to this preview."}
        action={undo ? { label: "Undo move", onClick: () => set(false) } : undefined}
      />
    </ToastProvider>
  );
}

function Grid() {
  const [selection, select] = React.useState<string[]>([]);
  return (
    <Fieldset>
      <DataGrid
        label="Team"
        rows={contacts}
        rowKey={(r) => r.email}
        rowLabel={(r) => r.name}
        searchText={(r) => r.name + " " + r.stage}
        columns={simpleColumns}
        pageSize={3}
        selection={selection}
        onSelectionChange={select}
      />
      <Description>{selection.length} selected</Description>
    </Fieldset>
  );
}

const edit = <TextField label="Workspace" defaultValue="Studio" />;
const done = (
  <DialogClose asChild>
    <Button>Done</Button>
  </DialogClose>
);
const trigger = (
  <Button type="button" variant="neutral" mode="outline">
    Edit workspace
  </Button>
);
const second = (
  <Button type="button" size="small" variant="neutral" mode="outline">
    Show details
  </Button>
);

export const dataSamples = {
  "Alert dialog": {
    usage: <Confirm />,
    examples: [{ label: "Inline failure", content: <Confirm error /> }],
  },
  Sheet: {
    usage: (
      <Sheet title="Workspace" description="Edit the current draft." footer={done} trigger={trigger}>
        {edit}
      </Sheet>
    ),
    examples: [
      {
        label: "Top",
        content: (
          <Sheet title="Details" side="top" trigger={second}>
            {edit}
          </Sheet>
        ),
      },
      {
        label: "Bottom",
        content: (
          <Sheet title="Details" side="bottom" trigger={second}>
            {edit}
          </Sheet>
        ),
      },
    ],
  },
  Drawer: {
    usage: (
      <Drawer title="Workspace" footer={done} trigger={trigger}>
        {edit}
      </Drawer>
    ),
    examples: [
      {
        label: "Left drawer",
        content: (
          <Drawer side="left" title="Details" trigger={second}>
            <Link href="#components/button">Button</Link>
          </Drawer>
        ),
      },
    ],
  },
  "Bottom sheet": {
    usage: (
      <BottomSheet trigger={trigger} title="Workspace" footer={done}>
        {edit}
      </BottomSheet>
    ),
    examples: [
      {
        label: "With description",
        content: (
          <BottomSheet trigger={second} title="Review" description="Use the handle to dismiss.">
            A short update
          </BottomSheet>
        ),
      },
    ],
  },
  "Hover card": {
    usage: <HoverCard trigger={<Link href="#components/avatar">Project owner</Link>}>Maya Lin · Design lead</HoverCard>,
    examples: [
      {
        label: "Right placement",
        content: (
          <HoverCard side="right" openDelay={150} trigger={<Link href="#components/card">Workspace</Link>}>
            12 members
          </HoverCard>
        ),
      },
    ],
  },
  Toast: {
    usage: <Notify undo />,
    examples: [{ label: "Informational", content: <Notify /> }],
  },
  Table: {
    wide: true,
    usage: <Table label="Team" rows={contacts.slice(0, 3)} columns={simpleColumns} rowKey={(r) => r.email} />,
    examples: [
      {
        label: "Initial sort",
        content: (
          <Table
            label="Ranked"
            rows={contacts.slice(0, 4)}
            columns={simpleColumns}
            rowKey={(r) => r.email}
            defaultSort={{ key: "score", direction: "descending" }}
          />
        ),
      },
      {
        label: "No rows",
        content: <Table label="Missing" rows={contacts.slice(0, 0)} columns={simpleColumns} rowKey={(r) => r.email} />,
      },
    ],
  },
  "Data grid": {
    wide: true,
    usage: <Grid />,
    examples: [
      {
        label: "Edit individual values",
        content: (
          <Table
            label="Review"
            rows={contacts.slice(0, 2)}
            rowKey={(r) => r.email}
            columns={[
              simpleColumns[0],
              { key: "active", header: "Active", cell: (r) => <CellSwitch label={r.name} defaultValue={r.active} /> },
            ]}
          />
        ),
      },
    ],
  },
  "Cell select": {
    usage: <CellSelect label="Stage" items={phases} defaultValue="Trial" />,
    examples: [{ label: "Locked", content: <CellSelect label="Stage" items={phases} defaultValue="New" disabled /> }],
  },
  "Cell slider": {
    wide: true,
    usage: <CellSlider label="Lead score" defaultValue={67} />,
    examples: [
      { label: "Fine steps", content: <CellSlider label="Weight" min={0} max={10} defaultValue={1} step={0.5} /> },
      { label: "Disabled", content: <CellSlider label="Lead score" defaultValue={37} disabled /> },
    ],
  },
  "Cell switch": {
    usage: <CellSwitch label="Active" defaultValue={true} />,
    examples: [{ label: "Locked", content: <CellSwitch label="Archived" disabled defaultValue={false} /> }],
  },
  "Cell color picker": {
    wide: true,
    usage: <CellColorPicker label="Project color" defaultValue={contacts[0].color} />,
    examples: [
      { label: "Second row", content: <CellColorPicker label="Team color" defaultValue={contacts[1].color} /> },
    ],
  },
} satisfies Record<string, Samples>;
