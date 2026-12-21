"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Kanban, ListView, Text } from "@/components/ui/collections";
import { Widget } from "@/components/ui/charts";
import { TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { AppLayout, Navbar, SplitView } from "@/components/ui/layout";
import { Textarea } from "@/components/ui/input";
import { ToastProvider, useToast } from "@/components/ui/overlays";
import { Surface, Typography } from "@/components/ui/surface";

const mail = [
  {
    id: "1",
    subject: "Studio booking",
    from: "Luca Stone",
    body: "The studio is free on Friday. Would you prefer a morning session or an afternoon session?",
  },
  {
    id: "2",
    subject: "New member checklist",
    from: "Avery Li",
    body: "Please confirm that the workspace welcome email now includes a link to onboarding.",
  },
  {
    id: "3",
    subject: "Draft illustrations",
    from: "Taylor Hill",
    body: "The third set has more contrast on dark surfaces. Which version do you prefer?",
  },
].map((row) => ({ ...row, folder: "Inbox" }));
export function Mailbox() {
  const [rows, set] = React.useState(mail);
  const [id, open] = React.useState("");
  const [folder, pick] = React.useState("Inbox");
  const [drafts, edit] = React.useState<Record<string, string>>({});
  const notice = useToast();
  const moves = React.useRef(new Map<string, number>());
  const selected = rows.find((r) => r.id === id && r.folder === folder);
  function archive() {
    const target = folder === "Inbox" ? "Archive" : "Inbox";
    set((old) => old.map((r) => (r.id === id ? { ...r, folder: target } : r)));
    open("");
    // A second move of this message supersedes its previous Undo action.
    const previous = moves.current.get(id);
    if (previous !== undefined) notice.dismiss(previous);
    const move = notice.show({
      status: "success",
      title: "Moved to " + target,
      action: {
        label: "Undo",
        onClick: () => {
          moves.current.delete(id);
          set((old) => old.map((r) => (r.id === id ? { ...r, folder } : r)));
          open((active) => active === id ? "" : active);
        },
      },
    });
    moves.current.set(id, move);
  }
  function reply() {
    if (!selected || !drafts[id]?.trim()) return;
    const item = {
      id: String(rows.length + 1),
      subject: "Re: " + selected.subject,
      from: "You",
      body: drafts[id].trim(),
      folder: "Sent",
    };
    set((old) => [item, ...old]);
    edit((old) => ({ ...old, [id]: "" }));
    notice.show({ status: "success", title: "Reply saved to Sent" });
  }
  return (
    <ToastProvider>
      <AppLayout
        header={
          <Navbar
            label="Mail folders"
            items={["Inbox", "Sent", "Archive"].map((label) => ({ label, value: label }))}
            value={folder}
            onValueChange={(f) => {
              pick(f);
              open("");
            }}
          />
        }
      >
        <SplitView
          open={!!selected}
          onBack={() => open("")}
          backLabel={"Back to " + folder}
          list={
            <ListView
              label="messages"
              items={rows
                .filter((r) => r.folder === folder)
                .map((r) => ({ value: r.id, label: r.subject, description: r.from }))}
              value={id}
              onValueChange={open}
            />
          }
          detail={
            <Surface>
              {selected ? (
                <>
                  <Typography variant="heading">{selected.subject}</Typography>
                  <Typography variant="caption">{selected.from}</Typography>
                  <Text>{selected.body}</Text>
                  {folder !== "Sent" && (
                    <>
                      <Textarea
                        aria-label="Reply"
                        placeholder="Write a reply"
                        value={drafts[id] ?? ""}
                        onChange={(e) => edit({ ...drafts, [id]: e.target.value })}
                      />
                      <ButtonGroup>
                        <Button size="small" disabled={!drafts[id]?.trim()} onClick={reply}>
                          Save reply
                        </Button>
                        <Button size="small" variant="neutral" mode="outline" onClick={archive}>
                          {folder === "Inbox" ? "Archive message" : "Move to inbox"}
                        </Button>
                      </ButtonGroup>
                    </>
                  )}
                </>
              ) : (
                <Typography>Choose a message to read it here.</Typography>
              )}
            </Surface>
          }
        />
      </AppLayout>
      {notice.toast}
    </ToastProvider>
  );
}

export function ProjectBoard() {
  const [tasks, update] = React.useState([
    { id: "1", stage: "Ready", title: "Prepare release notes" },
    { id: "2", stage: "Review", title: "Check keyboard navigation" },
  ]);
  return (
    <Widget title="Release checklist">
      <Form
        key={tasks.length}
        onValidSubmit={(data) =>
          update((old) => [
            ...old,
            { id: String(old.length + 1), stage: "Ready", title: String(data.get("title")).trim() },
          ])
        }
      >
        <TextField label="Task" name="title" required validate={(v) => (v.trim() ? undefined : "Enter a task")} />
        <Button type="submit" size="small">
          Add task
        </Button>
      </Form>
      <Kanban stages={["Ready", "Review", "Done"]} tasks={tasks} onTasksChange={update} />
    </Widget>
  );
}
