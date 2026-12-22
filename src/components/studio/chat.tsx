"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Widget } from "@/components/ui/charts";
import { ModelSelector, PromptInput, PromptSuggestion, type Draft } from "@/components/ui/composer";
import { AppLayout, SplitView } from "@/components/ui/layout";
import {
  AgentProgress,
  ApprovalCard,
  ChatConversation,
  ChatMessageActions,
  ChatListView,
  Reasoning,
  type Message,
} from "@/components/ui/messaging";
import { Surface, Typography } from "@/components/ui/surface";
import { RichTextEditor, Markdown } from "@/components/ui/writing";
import { useReplyPreview } from "./reply-preview";

const guideSteps = [
  { id: "question", phase: "thinking", title: "Reading the question" },
  { id: "match", phase: "researching", title: "Matching a local example" },
  { id: "reply", phase: "writing", title: "Writing a reply" },
] as const;

type Thread = { id: string; title: string; messages: (Message & { id: string })[] };
const starting: Thread[] = [
  {
    id: "palette",
    title: "Palette review",
    messages: [
      {
        id: "1",
        author: "Guide",
        text: "Open the color library to compare light and dark values.",
        source: { title: "Color library", href: "#foundations/color" },
      },
    ],
  },
  {
    id: "schedule",
    title: "Schedule a visit",
    messages: [
      {
        id: "2",
        author: "Guide",
        text: "Select a day, then choose a time in the scheduling preview.",
        source: { title: "Schedule", href: "#pages/schedule" },
      },
    ],
  },
];

export function ChatPage() {
  const [threads, set] = React.useState(starting);
  const [id, open] = React.useState("palette");
  const [drafts, update] = React.useState<Record<string, string>>({});
  const [model, select] = React.useState("short");
  const preview = useReplyPreview(guideSteps);
  const seq = React.useRef(2);
  const thread = threads.find((t) => t.id === id);
  function send({ text, files }: Draft) {
    const outgoing = {
      id: String(++seq.current),
      author: "You",
      text,
      outgoing: true,
      files: files.map((f) => ({ name: f.name, size: f.size })),
    };
    const aboutTime = /time|visit|date|calendar|schedule/i.test(text);
    const reference = aboutTime ? starting[1] : starting[0];
    const answer = {
      ...reference.messages[0],
      id: String(++seq.current),
      text: files.length
        ? "This preview lists local files by name and size."
        : model === "short"
          ? reference.messages[0].text
          : reference.messages[0].text +
            (aboutTime
              ? "\n- Compare the date and time fields.\n- Toggle the agenda to see visits."
              : "\n- Select a color role.\n- Compare both themes.\n- Copy the token name."),
    };
    preview.start(answer.id, answer.text);
    set((all) =>
      all.map((t) =>
        t.id === id
          ? {
              ...t,
              title: t.messages.length ? t.title : text.slice(0, 35) || "Files",
              messages: t.messages.concat([outgoing, answer]),
            }
          : t,
      ),
    );
  }
  function create() {
    const key = String(++seq.current);
    set((old) => [{ id: key, title: "New conversation", messages: [] }, ...old]);
    open(key);
  }
  return (
    <AppLayout
      header={
        <Typography variant="caption">
          Local demo with preset replies. Messages and files stay in this preview.
        </Typography>
      }
    >
      <SplitView
        open={!!thread}
        onBack={() => open("")}
        backLabel="Conversations"
        list={
          <Surface>
            <Button size="small" onClick={create}>
              New conversation
            </Button>
            <ChatListView
              threads={threads.map((t) => {
                const last = t.messages.at(-1);
                return {
                  id: t.id,
                  title: t.title,
                  preview: last && preview.visible(last.id, last.text).replace(/^([\s\S]{40})[\s\S]+$/, "$1…"),
                };
              })}
              value={id}
              onValueChange={open}
            />
          </Surface>
        }
        detail={
          thread ? (
            <Surface key={id}>
              <Typography variant="heading">{thread.title}</Typography>
              <ChatConversation
                label={thread.title}
                jumpToLatest
                messages={thread.messages.map((msg) => {
                  const reply = preview.response(msg.id, msg.text);
                  const text = reply?.text ?? msg.text;
                  return {
                    ...msg,
                    text,
                    progress: reply?.progress,
                    streaming: reply?.streaming,
                    source: reply && !reply.complete ? undefined : msg.source,
                    actions: text ? (
                      <ChatMessageActions
                        text={text}
                        feedback={reply?.feedback}
                        onFeedback={reply?.onFeedback}
                        onReply={() => update({ ...drafts, [id]: msg.author + ", " })}
                      />
                    ) : undefined,
                  };
                })}
              />
              <PromptSuggestion
                text="How do I schedule a visit?"
                onSelect={(text) => update({ ...drafts, [id]: text })}
              />
              <PromptInput
                value={drafts[id] ?? ""}
                onValueChange={(text) => update((prev) => ({ ...prev, [id]: text }))}
                onSend={send}
                actions={
                  <ModelSelector
                    models={[
                      { label: "Brief", value: "short" },
                      { label: "Detailed", value: "long" },
                    ]}
                    value={model}
                    onValueChange={select}
                  />
                }
              />
            </Surface>
          ) : (
            <Typography>Select a conversation</Typography>
          )
        }
      />
    </AppLayout>
  );
}

export function DraftReview() {
  const [note, edit] = React.useState("## Studio update\nThe first draft is **ready** for review.");
  const [review, submit] = React.useState(false);
  const [approved, save] = React.useState(false);
  return (
    <Widget title="Review an update">
      <AgentProgress
        steps={[
          { id: "draft", title: "Prepare draft", state: review || approved ? "done" : "running" },
          { id: "review", title: "Review changes", state: approved ? "done" : review ? "running" : "waiting" },
        ]}
      />
      {approved ? (
        <>
          <Markdown>{note}</Markdown>
          <Button
            onClick={() => {
              save(false);
              submit(false);
            }}
          >
            Edit draft
          </Button>
        </>
      ) : review ? (
        <>
          <Reasoning summary="Review the proposed text" defaultOpen>
            <Markdown>{note}</Markdown>
          </Reasoning>
          <ApprovalCard
            title="Approve this draft?"
            description="Approval applies to this preview only."
            onDecision={(yes) => {
              save(yes);
              submit(false);
            }}
          />
        </>
      ) : (
        <>
          <RichTextEditor label="Draft" value={note} onValueChange={edit} />
          <Button disabled={!note.trim()} onClick={() => submit(true)}>
            Request review
          </Button>
        </>
      )}
    </Widget>
  );
}
