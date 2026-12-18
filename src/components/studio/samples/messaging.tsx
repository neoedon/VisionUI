"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { CopyButton } from "@/components/ui/copy-button";
import { CodeBlock, Markdown, RichTextEditor } from "@/components/ui/writing";
import {
  DropZone,
  ChatAttachment,
  EmojiPicker,
  EmojiReactionButton,
  ModelSelector,
  PromptInput,
  PromptSuggestion,
} from "@/components/ui/composer";
import {
  AgentProgress,
  ApprovalCard,
  ChainOfThought,
  ChatConversation,
  ChatListView,
  ChatLoader,
  ChatMessage,
  ChatMessageActions,
  ChatSource,
  ChatTool,
  Reasoning,
  TextShimmer,
  type Activity,
} from "@/components/ui/messaging";
import { Typography, Surface } from "@/components/ui/surface";

const steps: Activity[] = [
  { id: "one", title: "Load the draft", state: "done" },
  { id: "two", title: "Prepare preview", state: "running" },
];
const done: Activity[] = steps.map((step) => ({ ...step, state: "done" }));
const models = [
  { label: "Quick", value: "quick" },
  { label: "Detailed", value: "detail" },
];
const message = { id: "a", author: "Jules", text: "Can we move the review to **Friday**?" };
const messages = [message, { id: "b", author: "You", outgoing: true, text: "Friday at ten works." }];
const threads = messages.map((m) => ({ id: m.id, title: m.author, preview: m.text }));
function Composer({ fail = false }: { fail?: boolean }) {
  const [result, set] = React.useState("");
  return (
    <Surface>
      <PromptInput
        onSend={(d) => {
          if (fail) throw Error("Offline");
          set(d.text || d.files[0].name);
        }}
      />
      {result && <Typography role="status">{result}</Typography>}
    </Surface>
  );
}
function Files({ limited = false }: { limited?: boolean }) {
  const [files, set] = React.useState<File[]>([]);
  return (
    <Surface>
      <DropZone
        label={limited ? "Choose a PNG" : "Add files"}
        multiple={!limited}
        onFiles={set}
        accept={limited ? "image/png" : undefined}
      />
      {files.map((f, i) => (
        <ChatAttachment key={i} name={f.name} size={f.size} onRemove={() => set(files.filter((_, j) => j !== i))} />
      ))}
    </Surface>
  );
}
function Suggest({ emoji = false }: { emoji?: boolean }) {
  const [result, set] = React.useState("");
  return (
    <Surface>
      {emoji ? <EmojiPicker onSelect={set} /> : <PromptSuggestion text="Summarize the brief" onSelect={set} />}
      <Typography role="status">{result || "Choose an option"}</Typography>
    </Surface>
  );
}
function Retry() {
  const [ready, set] = React.useState(false);
  return (
    <ChatTool
      name="Read document"
      output={ready ? "Quarterly review" : "Document unavailable"}
      state={ready ? "done" : "failed"}
      onRetry={() => set(true)}
    />
  );
}
function StopLoader() {
  const [stopped, set] = React.useState(false);
  return stopped ? <Typography>Stopped</Typography> : <ChatLoader onStop={() => set(true)} />;
}

export const messagingSamples = {
  "Copy button": {
    wide: true,
    usage: <CopyButton text="Hello" label="Copy text" />,
    examples: [{ label: "Disabled", content: <CopyButton text="" disabled /> }],
  },
  "Code block": {
    wide: true,
    usage: <CodeBlock code="const a = 24" language="TypeScript" />,
    examples: [
      {
        label: "No copy",
        content: <CodeBlock copy={false} code="export default function run() { return true }" wrap={false} />,
      },
    ],
  },
  Markdown: {
    wide: true,
    usage: <Markdown>{"## Schedule\n- **Friday**\n- _Monday_"}</Markdown>,
    examples: [
      { label: "Quoted text", content: <Markdown>{"> Review on Friday\n[See agenda](#pages/schedule)"}</Markdown> },
    ],
  },
  "Rich text editor": {
    wide: true,
    usage: <RichTextEditor label="Notes" defaultValue="Review the draft" />,
    examples: [
      { label: "Read only", content: <RichTextEditor label="Notes" defaultValue="This is **ready**" readOnly /> },
    ],
  },
  "Drop zone": {
    wide: true,
    usage: <Files />,
    examples: [{ label: "One PNG", content: <Files limited /> }],
  },
  "Prompt input": {
    wide: true,
    usage: <Composer />,
    examples: [{ label: "Retry with the original draft", content: <Composer fail /> }],
  },
  "Prompt suggestion": {
    wide: true,
    usage: <Suggest />,
    examples: [{ label: "Unavailable", content: <PromptSuggestion text="Try later" disabled onSelect={() => {}} /> }],
  },
  "Model selector": {
    wide: true,
    usage: <ModelSelector models={models} defaultValue="quick" />,
    examples: [{ label: "Locked", content: <ModelSelector models={models} defaultValue="detail" disabled /> }],
  },
  "Emoji picker": {
    wide: true,
    usage: <Suggest emoji />,
    examples: [{ label: "Disabled", content: <EmojiPicker disabled onSelect={() => {}} /> }],
  },
  "Emoji reaction button": {
    wide: true,
    usage: <EmojiReactionButton emoji="👍" count={3} />,
    examples: [{ label: "Already reacted", content: <EmojiReactionButton emoji="🎉" count={2} defaultPressed /> }],
  },
  "Chat attachment": {
    wide: true,
    usage: <ChatAttachment name="Preview.png" size={92000} />,
    examples: [{ label: "Remove a local file", content: <Files /> }],
  },
  "Chat source": {
    wide: true,
    usage: <ChatSource title="Palette" href="#foundations/color" />,
    examples: [
      {
        label: "With context",
        content: <ChatSource title="Button" description="Variants and states" href="#components/button" />,
      },
    ],
  },
  "Chat message actions": {
    wide: true,
    usage: <ChatMessageActions text="Review the draft" />,
    examples: [
      {
        label: "With a response",
        content: <ChatMessage {...message} actions={<ChatMessageActions text={message.text} />} />,
      },
    ],
  },
  "Chat message": {
    wide: true,
    usage: <ChatMessage {...message} />,
    examples: [
      { label: "Reply with receipt", content: <ChatMessage author="Alex" time="09:42" text="I’ll check the repair status." outgoing reply={{ receipt:"Read", labels:{copy:"Copy message",quote:"Quote"} }}/> },
      { label: "Outgoing with file", content: <ChatMessage {...messages[1]} files={[{ name: "Review.pdf" }]} /> },
    ],
  },
  "Chat list view": {
    wide: true,
    usage: <ChatListView threads={threads} defaultValue="b" />,
    examples: [{ label: "No results", content: <ChatListView threads={[]} /> },
      { label:"Service queue", content:<ChatListView queue={{empty:"No conversations",unreadLabel:"Unread"}} defaultValue="a" threads={[
        {id:"a",title:"Mina Chen",time:"09:42",unread:2,preview:"Can I pair both devices?",detail:"App · Open",owner:"Alex"},
        {id:"b",title:"Jacob Zhou",time:"09:37",preview:"Checking my repair status",detail:"App · Waiting",wait:"5 min"}
      ]}/> }],
  },
  "Chat conversation": {
    wide: true,
    usage: <ChatConversation messages={messages} />,
    examples: [
      { label: "Waiting for a reply", content: <ChatConversation messages={messages} busy /> },
      { label: "Empty", content: <ChatConversation messages={[]} /> },
    ],
  },
  "Chat loader": {
    wide: true,
    usage: <ChatLoader />,
    examples: [{ label: "Cancellable", content: <StopLoader /> }],
  },
  "Text shimmer": {
    wide: true,
    usage: <TextShimmer>Preparing preview</TextShimmer>,
    examples: [{ label: "Settled", content: <TextShimmer active={false}>Ready</TextShimmer> }],
  },
  "Agent progress": {
    wide: true,
    usage: <AgentProgress steps={steps} />,
    examples: [{ label: "Complete", content: <AgentProgress steps={done} /> }],
  },
  "Chain of thought": {
    wide: true,
    usage: <ChainOfThought steps={steps} />,
    examples: [{ label: "Complete", content: <ChainOfThought steps={done} /> }],
  },
  Reasoning: {
    wide: true,
    usage: <Reasoning summary="Why Friday?">The studio is available.</Reasoning>,
    examples: [
      {
        label: "Expanded",
        content: (
          <Reasoning summary="Schedule" defaultOpen>
            Both teams are available.
          </Reasoning>
        ),
      },
    ],
  },
  "Chat tool": {
    wide: true,
    usage: <ChatTool name="Check draft" state="running" />,
    examples: [{ label: "Recover after failure", content: <Retry /> }],
  },
  "Approval card": {
    wide: true,
    usage: <ApprovalCard title="Archive draft?" description="Example decision" onDecision={() => {}} />,
    examples: [
      {
        label: "Failed save",
        content: (
          <ApprovalCard title="Share preview?" description="Offline example" onDecision={() => Promise.reject()} />
        ),
      },
    ],
  },
} satisfies Record<string, Samples>;
