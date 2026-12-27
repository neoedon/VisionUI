"use client";

import * as React from "react";
import { BookOpen, CodeXml, FileText, ImagePlus, Languages, Lightbulb, PenLine, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Samples } from "../component-samples";
import { useReplyPreview } from "../reply-preview";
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
  type ResponseFeedback,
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
const catalog = [
  { ...models[0], icon: <Zap />, description: "Short answers to everyday questions.", keywords: ["fast"] },
  { ...models[1], icon: <BookOpen />, description: "Step-by-step explanations with examples." },
  { label: "Writing", value: "writing", icon: <PenLine />, description: "Rewrite a draft or adjust its tone." },
  { label: "Code", value: "code", icon: <CodeXml />, description: "Review code and explain test failures.", keywords: ["debug"] },
  { label: "Vision", value: "vision", icon: <ImagePlus />, description: "Read text and diagrams in images.", disabled: true },
  { label: "Translate", value: "translate", icon: <Languages />, description: "Translate text while preserving tone." },
  { label: "Reasoning", value: "reasoning", icon: <Lightbulb />, description: "Compare trade-offs across several constraints." },
  { label: "Long context", value: "long", icon: <FileText />, description: "Summarize reports and compare documents." },
];
const message = { id: "a", author: "Jules", text: "Can we move the review to **Friday**?" };
const messages = [message, { id: "b", author: "You", outgoing: true, text: "Friday at ten works." }];
const history = [
  "Have you had a chance to review the new calendar?",
  "Yes. I booked a session that crosses midnight.",
  "Did it show up on both days?",
  "It did. The end time is clear now.",
  "Can you also check the room availability?",
  "Studio B is open until noon.",
  "Could we invite the research team?",
  "Sure. I sent them the agenda and the booking link.",
].map((text, index) => ({ ...messages[index % 2], id: String(index), text }));
const threads = messages.map((m) => ({ id: m.id, title: m.author, preview: m.text }));
function EditDocument() {
  const [doc, update] = React.useState<import("@tiptap/react").JSONContent>({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "Select a few words to format them." }] }],
  });
  return (
    <Surface>
      <RichTextEditor
        label="Visual notes"
        mode="rich"
        value={doc}
        onValueChange={update}
        maxLength={280}
        showCount
        placeholder="Write a note…"
      />
      <CopyButton text={JSON.stringify(doc, null, 2)} label="Copy document JSON" mode="outline" variant="neutral" />
    </Surface>
  );
}
function QueueDemo() {
  const [busy, run] = React.useState(true);
  const [out, send] = React.useState<string[]>([]);
  return (
    <Surface>
      <PromptInput
        label="Follow-up"
        queue
        busy={busy}
        onStop={() => run(false)}
        compact
        tokens={["@Project", "@Calendar"]}
        suggestions={["Summarize the review", "List the next steps"]}
        onSend={({ text, tokens, files }) =>
          send((prev) => [
            ...prev,
            [...(tokens ?? []), text, ...files.map((file) => file.name)].filter(Boolean).join(" "),
          ])
        }
      />
      <Button type="button" mode="outline" size="small" variant="neutral" onClick={() => run(!busy)}>
        {busy ? "Finish current run" : "Start another run"}
      </Button>
      {out.map((text, i) => (
        <Typography key={i} role="status">
          {text}
        </Typography>
      ))}
    </Surface>
  );
}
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
function Files({ limited = false, photos = false }: { limited?: boolean; photos?: boolean }) {
  const [files, set] = React.useState<File[]>([]);
  return (
    <Surface>
      <DropZone
        label={photos ? "Add up to three images" : limited ? "Choose a PNG" : "Add files"}
        icon={photos ? <ImagePlus /> : undefined}
        maxBytes={photos ? 1024 * 1024 : undefined}
        maxFiles={photos ? 3 : undefined}
        multiple={!limited}
        onFiles={set}
        accept={photos ? "image/*" : limited ? "image/png" : undefined}
      />
      {files.map((f, i) => (
        <ChatAttachment key={i} name={f.name} size={f.size} onRemove={() => set(files.filter((_, j) => j !== i))} />
      ))}
    </Surface>
  );
}
function ReactionDemo() {
  const [emoji, setEmoji] = React.useState("👍");
  return <EmojiReactionButton emoji={emoji} count={emoji === "👍" ? 3 : 0} onEmojiChange={setEmoji} />;
}
function Suggest({ emoji = false }: { emoji?: boolean }) {
  const [result, set] = React.useState("");
  return (
    <Surface flow={emoji ? "summary" : undefined}>
      {emoji ? <EmojiPicker onSelect={set} /> : <PromptSuggestion text="Summarize the brief" onSelect={set} />}
      <Typography role="status">{result || "Choose an option"}</Typography>
    </Surface>
  );
}
function TraceDemo() {
  const [step, next] = React.useState(0);
  const [running, run] = React.useState(false);
  React.useEffect(() => {
    if (!running || step >= steps.length) return;
    const timer = setTimeout(() => next(step + 1), 1200);
    return () => clearTimeout(timer);
  }, [step, running]);
  const ended = step >= steps.length;
  return (
    <Surface>
      <ChainOfThought
        label="Live activity"
        streaming
        steps={steps
          .slice(0, step + 1)
          .map((item, i) => ({ ...item, state: i < step ? "done" : running ? "running" : "waiting" }))}
      />
      <Button
        size="small"
        variant="neutral"
        mode="outline"
        type="button"
        onClick={() => {
          if (ended) next(0);
          run(ended || !running);
        }}
      >
        {ended ? "Replay" : running ? "Pause activity" : "Start activity"}
      </Button>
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

const recapSteps = [
  { id: "request", phase: "thinking", title: "Thinking" },
  { id: "notes", phase: "researching", title: "Reading notes", description: "Design review" },
  { id: "owners", phase: "analyzing", title: "Finding action items" },
  { id: "reply", phase: "writing", title: "Writing the recap" },
] as const;

const replySteps = [recapSteps[0], recapSteps[3]];
const review = [
  "We’ll test **live captions** on Friday. The team agreed on two checks.",
  "- **Maya** will compare speaker names with the recording.\n- **Leo** will switch from `en-US` to `zh-CN` during the call.",
  "I’ve added both checks to the [review agenda](#pages/schedule).",
].join("\n\n");

function useSampleReply(source: string, steps: typeof recapSteps | typeof replySteps, failed = false) {
  const preview = useReplyPreview(steps, source, failed);
  const { text, streaming, progress, feedback, onFeedback } = preview.response("sample", source)!;
  return {
    text, streaming, progress,
    actions: text && <ChatMessageActions text={text} feedback={feedback} onFeedback={onFeedback} />,
  };
}

function RecapPreview({ failed = false, defaultOpen = false }: { failed?: boolean; defaultOpen?: boolean }) {
  const reply = useSampleReply("**Maya** will share the prototype today. **Leo** will test it on Friday.", recapSteps, failed);
  return <ChatMessage author="Meeting recap" {...reply} progress={{ ...reply.progress, defaultOpen }} />;
}

function StreamingReply() {
  const reply = useSampleReply(review, replySteps);
  return <ChatMessage author="Meeting assistant" {...reply} />;
}

function StreamingConversation() {
  const reply = useSampleReply(
    "周五评审时，我们会一起测试**实时字幕**。\n\n- **小林**负责核对发言人姓名。\n- **小陈**会在通话中切换中英文，检查字幕能否跟上。\n\n测试结束后，请把有偏差的时间点记在[评审日程](#pages/schedule)里。",
    replySteps,
  );
  return (
    <ChatConversation label="字幕评审" jumpToLatest messages={[
      { id: "question", author: "You", outgoing: true, text: "周五评审要准备什么？" },
      { id: "answer", author: "Meeting assistant", ...reply },
    ]} />
  );
}

function FeedbackPreview() {
  const [feedback, rate] = React.useState<ResponseFeedback>(null);
  return <ChatMessageActions text="Ready for review." feedback={feedback} onFeedback={rate} />;
}

function StreamingDocument() {
  const parts = [
    "### Review checklist\n\n- [x] Test both themes\n- [ ] Review the release notes",
    "| Step | Owner |\n| --- | --- |\n| Layout | Mina |\n| Copy | Alex |",
    "\u0060\u0060\u0060ts\nconst ready = true\n\u0060\u0060\u0060",
  ];
  const [count, advance] = React.useState(1);
  const more = count < parts.length;
  return (
    <>
      <Markdown streaming={more}>{parts.slice(0, count).join("\n\n")}</Markdown>
      <Button type="button" variant="neutral" mode="outline" size="small" onClick={() => advance(more ? count + 1 : 1)}>
        {more ? "Append block" : "Restart"}
      </Button>
    </>
  );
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
      { label: "Streaming blocks", content: <StreamingDocument /> },
      { label: "Quoted text", content: <Markdown>{"> Review on Friday\n[See agenda](#pages/schedule)"}</Markdown> },
    ],
  },
  "Rich text editor": {
    wide: true,
    usage: <RichTextEditor label="Notes" defaultValue="Review the draft" />,
    examples: [
      { label: "Visual editing and selection menu", content: <EditDocument /> },
      {
        label: "Character limit",
        content: <RichTextEditor label="Summary" placeholder="Add a summary" maxLength={140} showCount />,
      },
      { label: "Read only", content: <RichTextEditor label="Notes" defaultValue="This is **ready**" readOnly /> },
    ],
  },
  "Drop zone": {
    wide: true,
    usage: <Files />,
    examples: [
      { label: "One PNG", content: <Files limited /> },
      { label: "Images up to 1 MB each", content: <Files photos /> },
      { label: "Disabled", content: <DropZone disabled onFiles={() => {}} /> },
    ],
  },
  "Prompt input": {
    wide: true,
    usage: <Composer />,
    examples: [
      { label: "Queue follow-ups with context", content: <QueueDemo /> },
      { label: "Retry with the original draft", content: <Composer fail /> },
    ],
  },
  "Prompt suggestion": {
    wide: true,
    usage: <Suggest />,
    examples: [{ label: "Unavailable", content: <PromptSuggestion text="Try later" disabled onSelect={() => {}} /> }],
  },
  "Model selector": {
    usage: <ModelSelector models={catalog} defaultValue="quick" />,
    examples: [
      { label: "Two choices", content: <ModelSelector models={models} defaultValue="quick" /> },
      { label: "Locked", content: <ModelSelector models={catalog} defaultValue="detail" disabled /> },
    ],
  },
  "Emoji picker": {
    wide: true,
    usage: <Suggest emoji />,
    examples: [{ label: "Disabled", content: <EmojiPicker disabled onSelect={() => {}} /> }],
  },
  "Emoji reaction button": {
    usage: <ReactionDemo />,
    examples: [
      { label: "Read only", content: <EmojiReactionButton emoji="🙌" count={12} readOnly /> },
      { label: "Already reacted", content: <EmojiReactionButton emoji="🎉" count={2} defaultPressed /> },
    ],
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
      {
        label: "Grouped references",
        content: (
          <ChatSource
            title="Design references"
            sources={[
              { title: "Brand guide", sourceType: "document", description: "Local document" },
              {
                title: "Type scale",
                description: "Headings and body text",
                href: "#foundations/typography",
                enablePreview: true,
              },
              { title: "Color tokens", href: "#foundations/color" },
            ]}
          />
        ),
      },
    ],
  },
  "Chat message actions": {
    wide: true,
    usage: <ChatMessageActions text="Review the draft" />,
    examples: [
      { label: "Response feedback", content: <FeedbackPreview /> },
      {
        label: "With a response",
        content: <ChatMessage {...message} actions={<ChatMessageActions text={message.text} />} />,
      },
    ],
  },
  "Chat message": {
    wide: true,
    usage: <StreamingReply />,
    examples: [
      { label: "Incoming", content: <ChatMessage {...message} /> },
      {
        label: "Reply with receipt",
        content: (
          <ChatMessage
            author="Alex"
            time="09:42"
            text="I’ll check the repair status."
            outgoing
            reply={{ receipt: "Read", labels: { copy: "Copy message", quote: "Quote" } }}
          />
        ),
      },
      { label: "Outgoing with file", content: <ChatMessage {...messages[1]} files={[{ name: "Review.pdf" }]} /> },
    ],
  },
  "Chat list view": {
    wide: true,
    usage: <ChatListView threads={threads} defaultValue="b" />,
    examples: [
      { label: "Compact", content: <ChatListView compact threads={threads} searchable={false} /> },
      { label: "No results", content: <ChatListView threads={[]} /> },
      {
        label: "Service queue",
        content: (
          <ChatListView
            queue={{ empty: "No conversations", unreadLabel: "Unread" }}
            defaultValue="a"
            threads={[
              {
                id: "a",
                title: "Mina Chen",
                time: "09:42",
                unread: 2,
                preview: "Can I pair both devices?",
                detail: "App · Open",
                owner: "Alex",
              },
              {
                id: "b",
                title: "Jacob Zhou",
                time: "09:37",
                preview: "Checking my repair status",
                detail: "App · Waiting",
                wait: "5 min",
              },
            ]}
          />
        ),
      },
    ],
  },
  "Chat conversation": {
    wide: true,
    usage: <StreamingConversation />,
    examples: [
      {
        label: "Scroll up to read earlier messages",
        content: <ChatConversation label="Booking discussion" messages={history} jumpToLatest />,
      },
      { label: "Waiting for a reply", content: <ChatConversation messages={messages} busy /> },
      { label: "Empty", content: <ChatConversation messages={[]} /> },
    ],
  },
  "Chat loader": {
    wide: true,
    usage: <RecapPreview />,
    examples: [
      { label: "Cancellable", content: <StopLoader /> },
      { label: "Retry after a failed step", content: <RecapPreview failed /> },
    ],
  },
  "Text shimmer": {
    wide: true,
    usage: <TextShimmer>Preparing preview</TextShimmer>,
    examples: [{ label: "Settled", content: <TextShimmer active={false}>Ready</TextShimmer> }],
  },
  "Agent progress": {
    wide: true,
    usage: <RecapPreview defaultOpen />,
    examples: [
      { label: "All steps visible", content: <AgentProgress steps={steps} /> },
      { label: "Complete", content: <AgentProgress steps={done} /> },
    ],
  },
  "Chain of thought": {
    wide: true,
    usage: <ChainOfThought steps={steps} />,
    examples: [
      { label: "Live updates", content: <TraceDemo /> },
      { label: "Complete", content: <ChainOfThought steps={done} /> },
    ],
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
    examples: [
      {
        label: "Request permission",
        content: (
          <ChatTool
            name="Publish draft"
            state="waiting"
            approval={{
              title: "Publish now?",
              description: "Review the draft before publishing.",
              onDecision: () => {},
            }}
          />
        ),
      },
      { label: "Recover after failure", content: <Retry /> },
    ],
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
