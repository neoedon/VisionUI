"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import {
  Text,
  PressableFeedback,
  Menu,
  ListGroup,
  ListView,
  ItemCard,
  ItemCardGroup,
  FileTree,
  Kanban,
  Carousel,
} from "@/components/ui/collections";
import { Navbar, Sidebar, AppLayout, Resizable, SplitView, FloatingTOC } from "@/components/ui/layout";
import { Surface, Typography } from "@/components/ui/surface";
import { Badge } from "@/components/ui/badge";

const destinations = ["Inbox", "Saved", "Archive"].map((label) => ({ label, value: label }));
const locked = destinations.map((d, i) => ({ ...d, disabled: i === 1 }));
const tickets = [
  { id: "a", title: "Review login", stage: "Ready" },
  { id: "b", title: "Prepare release", note: "Check mobile layouts", stage: "In progress" },
];
const stages = ["Ready", "In progress", "Done"];
const messages = [
  "Send the project notes",
  "Confirm your booking",
  "Weekly studio update",
  "Sample invoice",
  "Welcome",
  "Release plan",
].map((label, i) => ({ label, value: String(i), description: "Message " + (i + 1) }));
const tree = [
  {
    id: "src",
    name: "Project",
    children: [
      { id: "a", name: "README.md" },
      { id: "b", name: "Archive", children: [] },
    ],
  },
  { id: "c", name: "Notes.md" },
];
const slides = destinations.map((d) => (
  <Surface tone="subtle" key={d.value}>
    <Typography variant="heading">{d.label}</Typography>
    <Typography>Messages in {d.label.toLowerCase()}</Typography>
  </Surface>
));
function Details({ start = false }: { start?: boolean }) {
  const [id, view] = React.useState(start ? "0" : "");
  return (
    <SplitView
      open={!!id}
      onBack={() => view("")}
      list={<ListView label="Messages" items={messages} value={id} onValueChange={view} />}
      detail={
        <Surface tone="subtle">
          <Typography>{messages.find((d) => d.value === id)?.label ?? "Choose a message"}</Typography>
        </Surface>
      }
    />
  );
}
function ActionExample({ menu = false, disabled = false }: { menu?: boolean; disabled?: boolean }) {
  const [result, set] = React.useState("Ready");
  return (
    <ListGroup title={result}>
      {menu ? (
        <Menu label="Folders" items={disabled ? locked : destinations} onAction={set} />
      ) : (
        <PressableFeedback label="Save file" disabled={disabled} onPress={() => set("Saved")}>
          Save document
        </PressableFeedback>
      )}
    </ListGroup>
  );
}
function ItemDemo({ disabled = false }: { disabled?: boolean }) {
  const [picked, pick] = React.useState(false);
  return (
    <ItemCard
      label="Team"
      description="Up to 8 seats"
      disabled={disabled}
      selected={picked}
      onSelect={() => pick(!picked)}
    />
  );
}
function Contents({ label }: { label: string }) {
  const key = React.useId();
  const sections = destinations.map((d) => ({ id: key + d.value, title: d.label }));
  return (
    <Surface>
      <FloatingTOC label={label} sections={sections} />
      {sections.map((section) => (
        <Typography key={section.id} variant="heading" id={section.id}>
          {section.title}
        </Typography>
      ))}
    </Surface>
  );
}

export const workspaceKitSamples = {
  Text: {
    wide: true,
    usage: <Text>Review the invitation before sharing.</Text>,
    examples: [
      {
        label: "Read more",
        content: (
          <Text limit={25}>
            Your workspace invitation expires after seven days. Contact your administrator for a new link.
          </Text>
        ),
      },
    ],
  },
  "Pressable feedback": {
    wide: true,
    usage: <ActionExample />,
    examples: [{ label: "Disabled", content: <ActionExample disabled /> }],
  },
  Menu: {
    wide: true,
    usage: <ActionExample menu />,
    examples: [{ label: "Skip unavailable action", content: <ActionExample menu disabled /> }],
  },
  "List group": {
    wide: true,
    usage: <ListGroup title="Folders">{slides}</ListGroup>,
    examples: [
      {
        label: "Without dividers",
        content: (
          <ListGroup title="Labels" dividers={false}>
            <Badge>Open</Badge>
            <Badge>Assigned</Badge>
          </ListGroup>
        ),
      },
    ],
  },
  "List view": {
    wide: true,
    usage: <ListView label="Messages" items={messages} pageSize={3} />,
    examples: [
      {
        label: "Read through pages",
        content: <ListView label="Updates" searchable={false} items={messages} pageSize={2} />,
      },
    ],
  },
  "Item card": {
    wide: true,
    usage: <ItemDemo />,
    examples: [{ label: "Locked", content: <ItemDemo disabled /> }],
  },
  "Item card group": {
    wide: true,
    usage: <ItemCardGroup label="Folder" items={destinations} defaultValue="Saved" />,
    examples: [{ label: "Disabled item", content: <ItemCardGroup label="Folder" items={locked} /> }],
  },
  "File tree": {
    wide: true,
    usage: <FileTree nodes={tree} expanded />,
    examples: [{ label: "Start collapsed", content: <FileTree nodes={tree} defaultValue="c" /> }],
  },
  Carousel: {
    wide: true,
    usage: <Carousel label="Highlights" slides={slides} />,
    examples: [{ label: "Loop", content: <Carousel label="Folders" slides={slides} loop defaultValue={2} /> }],
  },
  Kanban: {
    wide: true,
    usage: <Kanban stages={stages} defaultTasks={tickets} />,
    examples: [{ label: "Empty board", content: <Kanban stages={stages} /> }],
  },
  Navbar: {
    wide: true,
    usage: <Navbar label="Mail" defaultValue="Inbox" items={destinations} />,
    examples: [{label:"Single-line segments",content:<Navbar segmented label="Queue" items={destinations} defaultValue="Inbox"/>},{ label: "Disabled destination", content: <Navbar label="Folders" items={locked} /> }],
  },
  Sidebar: {
    wide: true,
    usage: <Sidebar label="Mail" defaultValue="Inbox" items={destinations} />,
    examples: [{ label: "Disabled destination", content: <Sidebar label="Folders" items={locked} /> }],
  },
  "App layout": {
    wide: true,
    usage: (
      <AppLayout header="Workspace" sidebar={<Sidebar label="Folders" items={destinations} />}>
        <Details />
      </AppLayout>
    ),
    examples: [
      {
        label: "Header only",
        content: <AppLayout header={<Navbar label="Browse" items={destinations} />}>Messages</AppLayout>,
      },
    ],
  },
  "Floating TOC": {
    wide: true,
    usage: <Contents label="Contents" />,
    examples: [{ label: "Custom trigger label", content: <Contents label="Jump to folder" /> }],
  },
  Resizable: {
    wide: true,
    usage: <Resizable label="Adjust panes" first={slides[0]} second={slides[1]} />,
    examples: [
      {
        label: "Equal panes",
        content: <Resizable label="Adjust panes" defaultValue={50} first={slides[1]} second={slides[2]} />,
      },
    ],
  },
  "Split view": {
    wide: true,
    usage: <Details />,
    examples: [{ label: "Start with detail", content: <Details start /> }],
  },
} satisfies Record<string, Samples>;
