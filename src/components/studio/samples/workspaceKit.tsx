"use client";

import * as React from "react";
import { Archive, Bookmark, Inbox } from "lucide-react";
import { Artboard } from "@/components/ui/artboard";
import { firstEdition } from "../print-edition";
import { Switch } from "@/components/ui/switch";
import { ButtonGroup } from "@/components/ui/button-group";
import { Button } from "@/components/ui/button";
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
const folders = [{ label: "Folders", items: destinations.slice(1) }];
const mailbox = destinations.map((item, index) => ({ ...item, messages: messages.slice(index * 2, index * 2 + 2) }));

const navigation = destinations.map((item, i) => ({
  ...item,
  icon: [<Inbox key="inbox" />, <Bookmark key="saved" />, <Archive key="archive" />][i],
}));
function MailWorkspace({ variant }: { variant?: "floating" | "inset" }) {
  const [folder, change] = React.useState(mailbox[0]);
  const [message, select] = React.useState(folder.messages[0].value);
  return (
    <AppLayout
      panels={
        variant && {
          sidebarVariant: variant,
          sidebarCollapsible: variant === "floating" ? "compact" : "offcanvas",
          sidebarResizable: true,
          asideResizable: true,
          scrollMode: "content",
          storageKey: "visionui.mail." + variant,
        }
      }
      header={<Typography variant="heading">Mail</Typography>}
      sidebar={
        <Sidebar
          label="Mailbox"
          items={navigation.slice(0, 1)}
          groups={[{ ...folders[0], items: navigation.slice(1) }]}
          value={folder.value}
          onValueChange={(key) => {
            const next = mailbox.find((item) => item.value === key);
            if (!next) return;
            change(next);
            select(next.messages[0].value);
          }}
        />
      }
      aside={
        <Surface tone="subtle">
          <Typography variant="label">{folder.label}</Typography>
          <Typography>{folder.messages.find((item) => item.value === message)?.label}</Typography>
        </Surface>
      }
    >
      <ListView label="Messages" items={folder.messages} value={message} onValueChange={select} />
    </AppLayout>
  );
}

function SplitExample() {
  const controls = React.useRef<{
    collapse: (side?: "first" | "second") => void;
    expand: () => void;
    resize: (size: number) => void;
  }>(null);
  return (
    <Surface>
      <ButtonGroup aria-label="Panel controls">
        <Button
          type="button"
          variant="neutral"
          mode="outline"
          size="small"
          onClick={() => controls.current?.collapse("first")}
        >
          Hide first
        </Button>
        <Button type="button" variant="neutral" mode="outline" size="small" onClick={() => controls.current?.expand()}>
          Restore
        </Button>
        <Button
          type="button"
          variant="neutral"
          mode="outline"
          size="small"
          onClick={() => controls.current?.collapse("second")}
        >
          Hide second
        </Button>
      </ButtonGroup>
      <Resizable
        label="Saved split"
        panelRef={controls}
        storageKey="visionui.example.split"
        collapsible="both"
        handle="pill"
        first={slides[0]}
        second={slides[1]}
      />
      <Button size="small" type="button" variant="neutral" mode="outline" onClick={() => controls.current?.resize(50)}>
        Equal widths
      </Button>
    </Surface>
  );
}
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
function ProjectFiles() {
  const [nodes, set] = React.useState<React.ComponentProps<typeof FileTree>["nodes"]>(tree);
  return <FileTree nodes={nodes} label="Project files" multiple expanded onNodesChange={set} />;
}
function HoldExample() {
  const [count, confirm] = React.useState(0);
  return (
    <ListGroup title={"Confirmed " + count + " times"}>
      <PressableFeedback label="Hold to confirm" holdDuration={1000} onPress={() => confirm((n) => n + 1)}>
        Hold for one second
      </PressableFeedback>
    </ListGroup>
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
  Artboard: { wide: true, usage: <Artboard artwork={firstEdition} />,
    examples: [{ label: "Single ink plate", content: <Artboard artwork={{ ...firstEdition, layers: firstEdition.layers.filter(layer => layer.kind === "type") }} /> }] },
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
    examples: [
      { label: "Hold to confirm", content: <HoldExample /> },
      { label: "Disabled", content: <ActionExample disabled /> },
    ],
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
        label: "Virtualized inbox",
        content: (
          <ListView
            label="Inbox results"
            virtualized
            items={Array.from({ length: 500 }, (_, i) => ({ label: "Message " + (i + 1), value: String(i) }))}
          />
        ),
      },
      {
        label: "Select across pages",
        content: <ListView label="Tasks" items={messages} multiple pageSize={3} />,
      },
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
    wide: "full",
    usage: <ItemCardGroup label="Folder" items={destinations} defaultValue="Saved" />,
    examples: [
      {
        label: "Notification settings",
        content: (
          <ItemCardGroup
            label="Alerts"
            items={destinations}
            layout="list"
            renderAction={(it) => <Switch aria-label={it.label + " alerts"} defaultChecked={it.value === "Inbox"} />}
          />
        ),
      },
      { label: "Multiple folders", content: <ItemCardGroup label="Labels" items={destinations} multiple /> },
      { label: "List with a disabled item", content: <ItemCardGroup label="Folder" layout="list" items={locked} /> },
      {
        label: "Responsive columns",
        content: (
          <ItemCardGroup
            label="Move to"
            title="Move to"
            description="Select a destination folder."
            items={destinations}
            defaultValue="Inbox"
            layout="three-columns"
          />
        ),
      },
    ],
  },
  "File tree": {
    wide: true,
    usage: <FileTree nodes={tree} expanded />,
    examples: [
      { label: "Select and move files", content: <ProjectFiles /> },
      { label: "Start collapsed", content: <FileTree nodes={tree} defaultValue="c" /> },
    ],
  },
  Carousel: {
    wide: true,
    usage: <Carousel label="Highlights" slides={slides} />,
    examples: [
      {
        label: "Two slides with autoplay and expanded view",
        content: <Carousel label="Mail preview" slides={slides} loop perView={2} autoPlay={5000} modal />,
      },
      { label: "Loop", content: <Carousel label="Folders" slides={slides} loop defaultValue={2} /> },
    ],
  },
  Kanban: {
    wide: true,
    usage: <Kanban stages={stages} defaultTasks={tickets} />,
    examples: [
      {
        label: "Reorder tasks",
        content: (
          <Kanban stages={stages} defaultTasks={[...tickets, { id: "c", title: "Release notes", stage: "Ready" }]} />
        ),
      },
      { label: "Empty board", content: <Kanban stages={stages} /> },
    ],
  },
  Navbar: {
    wide: true,
    usage: <Navbar label="Mail" defaultValue="Inbox" items={destinations} />,
    examples: [
      {
        label: "Responsive menu",
        content: (
          <Navbar
            menu
            label="Workspace menu"
            brand={<Typography variant="label">Workspace</Typography>}
            items={[navigation[0], { label: "Folders", value: "folders", items: folders[0].items }]}
          />
        ),
      },
      {
        label: "Single-line segments",
        content: <Navbar segmented label="Queue" items={destinations} defaultValue="Inbox" />,
      },
      { label: "Disabled destination", content: <Navbar label="Folders" items={locked} /> },
    ],
  },
  Sidebar: {
    wide: true,
    usage: <Sidebar label="Mail" defaultValue="Inbox" items={destinations} />,
    examples: [
      {
        label: "Compact navigation · Ctrl or ⌘ + B",
        content: (
          <Sidebar
            label="Personal mail"
            items={navigation}
            collapsible
            storageKey="visionui.sample.sidebar"
            defaultValue="Inbox"
          />
        ),
      },
      {
        label: "Collapsible groups",
        content: <Sidebar label="Mailbox" items={destinations.slice(0, 1)} groups={folders} defaultValue="Inbox" />,
      },
      { label: "Disabled destination", content: <Sidebar label="Folders" items={locked} /> },
    ],
  },
  "App layout": {
    wide: "full",
    usage: <MailWorkspace />,
    examples: [
      {
        label: "Floating sidebar and resizable inspector",
        content: <MailWorkspace variant="floating" />,
      },
      { label: "Inset content with offcanvas navigation", content: <MailWorkspace variant="inset" /> },
      {
        label: "Header only",
        content: (
          <AppLayout header={<Typography variant="heading">Messages</Typography>}>
            <Details />
          </AppLayout>
        ),
      },
    ],
  },
  "Floating TOC": {
    wide: true,
    usage: <Contents label="Contents" />,
    examples: [{ label: "Custom trigger label", content: <Contents label="Jump to folder" /> }],
  },
  Resizable: {
    wide: "full",
    usage: <Resizable label="Adjust panes" first={slides[0]} second={slides[1]} />,
    examples: [
      {
        label: "Collapse and restore",
        content: <SplitExample />,
      },
      {
        label: "Nested panels",
        content: (
          <Resizable
            label="Nested columns"
            handle="line"
            withIndicator
            first={slides[0]}
            second={
              <Resizable
                orientation="vertical"
                handle="handle"
                label="Nested rows"
                first={slides[1]}
                second={slides[2]}
              />
            }
          />
        ),
      },
      {
        label: "Equal panes",
        content: <Resizable label="Adjust panes" defaultValue={50} first={slides[1]} second={slides[2]} />,
      },
      {
        label: "Stacked panes",
        content: <Resizable label="Adjust height" orientation="vertical" first={slides[0]} second={slides[2]} />,
      },
    ],
  },
  "Split view": {
    wide: "full",
    usage: <Details />,
    examples: [
      { label: "Start with detail", content: <Details start /> },
      {
        label: "Vertical split",
        content: (
          <SplitView
            orientation="vertical"
            label="Resize stacked panes"
            header={<Typography variant="label">Compare folders</Typography>}
            first={slides[0]}
            second={slides[1]}
          />
        ),
      },
    ],
  },
} satisfies Record<string, Samples>;
