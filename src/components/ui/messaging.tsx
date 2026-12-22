"use client";

import * as React from "react";
import {
  ArrowDown, ChartNoAxesColumn, CircleAlert, CircleCheck, CircleStop, Clock3, FileText,
  Headset, PenLine, Reply, RotateCcw, Search, Sparkles, Square, ThumbsDown, ThumbsUp, UserRound,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Avatar, AvatarGroup } from "./avatar";
import { HoverCard } from "./overlays";
import { Badge } from "./badge";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { ButtonGroup, ToggleButton } from "./button-group";
import { Card, CardHeader, CardContent } from "./card";
import { CopyButton } from "./copy-button";
import { type Attachment, ChatAttachment } from "./composer";
import { ListView } from "./collections";
import { Spinner } from "./loading";
import { Meter } from "./metrics";
import { Disclosure, Link } from "./navigation";
import { EmptyState, Surface, Timeline, Typography } from "./surface";
import { Markdown, safeLink } from "./writing";

function TextShimmer({ children, active = true }: { children: string; active?: boolean }) {
  const defaults = useComponentClass("Text shimmer");
  const band = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const el = band.current;
    if (!el || !active) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    const update = () => {
      animation?.cancel();
      // Reuse the loading animation's full cycle. Only the trajectory differs.
      const time = getComputedStyle(el).animationDuration;
      const duration = parseFloat(time) * (time.endsWith("ms") ? 1 : 1000);
      if (!motion.matches && duration > 0) {
        animation = el.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(300%)" }], {
          duration,
          iterations: Infinity,
        });
      }
    };
    update();
    motion.addEventListener("change", update);
    return () => {
      animation?.cancel();
      motion.removeEventListener("change", update);
    };
  }, [active]);
  return (
    <span data-slot="text-shimmer" className={cn("relative inline-grid min-w-0 text-body-sm text-fg-muted", defaults)}>
      {children}
      {active && (
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
          <span
            ref={band}
            className="block h-full w-1/3 bg-linear-to-r from-transparent via-surface to-transparent opacity-60 motion-safe:animate-pulse"
          />
        </span>
      )}
    </span>
  );
}

const phases = {
  waiting: { label: "Waiting", icon: Clock3 },
  thinking: { label: "Thinking", icon: Sparkles },
  researching: { label: "Researching", icon: Search },
  analyzing: { label: "Analyzing", icon: ChartNoAxesColumn },
  writing: { label: "Writing a reply", icon: PenLine },
  done: { label: "Complete", icon: CircleCheck },
  stopped: { label: "Stopped", icon: CircleStop },
  error: { label: "Could not finish", icon: CircleAlert },
};
type ChatPhase = keyof typeof phases;
type Stage = { phase: ChatPhase; label: string; detail?: string };

function StageLabel({ phase, label, detail, active }: Stage & { active: boolean }) {
  const Icon = phases[phase].icon;
  return (
    <>
      <Icon className={cn(
        "size-(--ds-icon-size) shrink-0 [stroke-width:var(--ds-icon-stroke)] motion-safe:animate-in",
        phase === "done" ? "text-success-fg" : phase === "error" ? "text-danger-fg" : "text-fg",
      )} />
      <span className="flex min-w-0 flex-wrap items-baseline gap-(--ds-space-2) wrap-anywhere">
        <TextShimmer active={active}>{label}</TextShimmer>
        {detail && <span data-slot="phase-detail" className="min-w-0 text-body-xs text-fg-muted">{detail}</span>}
      </span>
    </>
  );
}

// Keep the outgoing label for its fade only. Reuse the incoming node on
// interruption so a timer tick or a new detail never restarts its motion.
function StageTransition({ stage, active }: { stage: Stage; active: boolean }) {
  const [frames, setFrames] = React.useState<{ current: Stage; previous?: Stage }>({ current: stage });
  const { current, previous } = frames;
  const changed = current.phase !== stage.phase || current.label !== stage.label;
  if (changed || current.detail !== stage.detail) {
    setFrames({ current: stage, previous: changed ? current : previous });
  }
  const layout = "flex min-w-0 items-center gap-(--ds-space-2) motion-safe:transition-opacity";
  return (
    <span aria-hidden className="relative grid min-w-0 flex-1 grid-cols-1">
      {previous && (
        <span
          key={previous.phase + previous.label}
          className={cn(layout, "pointer-events-none absolute inset-x-0 top-0 opacity-0 motion-safe:duration-(--ds-duration-fast) motion-reduce:hidden")}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) setFrames((f) => f.previous === previous ? { current: f.current } : f);
          }}
        >
          <StageLabel {...previous} active={false} />
        </span>
      )}
      <span key={stage.phase + stage.label} className={cn(layout, "motion-safe:starting:opacity-0 motion-safe:duration-(--ds-duration-normal)")}>
        <StageLabel {...stage} active={active} />
      </span>
    </span>
  );
}

type ChatLoaderProps = {
  phase?: ChatPhase;
  label?: string;
  detail?: string;
  elapsed?: number;
  onStop?: () => void;
  onRetry?: () => void;
  defaultOpen?: boolean;
  children?: React.ReactNode;
};

function ChatLoader({
  phase = "writing", label = phases[phase].label, detail, elapsed, onStop, onRetry, children, defaultOpen,
}: ChatLoaderProps) {
  const defaults = useComponentClass("Chat loader");
  const active = phase !== "done" && phase !== "stopped" && phase !== "error";
  const handler = active ? onStop : onRetry;
  const actionName = active ? "Stop" : phase === "done" ? "Replay" : "Retry";
  const ActionIcon = active ? Square : RotateCcw;
  const action = handler && (
    <Button type="button" size="small" variant="neutral" mode="ghost" iconOnly={!!children}
      className="gap-(--ds-space-1) @max-3xs/status:w-full" aria-label={actionName} title={actionName} onClick={handler}>
      <ActionIcon key={actionName} aria-hidden className="motion-safe:animate-in" />
      <span aria-hidden className={children ? "hidden @max-3xs/status:grid @sm/status:grid" : "grid"}>
        <span className="invisible col-start-1 row-start-1">Replay</span>
        <span className="col-start-1 row-start-1">{actionName}</span>
      </span>
    </Button>
  );
  const summary = [label, detail].filter(Boolean).join(" · ");
  const status = (
    <span className={cn("flex min-w-0 flex-1 items-center gap-(--ds-space-2)", defaults)}>
      <StageTransition stage={{ phase, label, detail }} active={active} />
      {elapsed !== undefined && Number.isFinite(elapsed) && elapsed >= 0 && (
        <span aria-hidden className={cn("shrink-0 text-body-xs text-fg-muted tabular-nums", !!children && "@max-2xs/status:hidden")}>
          {Math.floor(elapsed)}s
        </span>
      )}
    </span>
  );
  return (
    <div data-slot="chat-loader" data-phase={phase}
      className={cn("min-w-0 motion-reduce:[&_*]:animate-none motion-reduce:[&_*]:transition-none", !!children && "@container/status")}>
      <span role="status" aria-atomic="true" className="sr-only">{summary}</span>
      {children ? (
        <Accordion type="single" collapsible defaultValue={defaultOpen ? "steps" : ""}>
          <AccordionItem value="steps" className="@max-3xs/status:[&>h3]:flex-col @max-3xs/status:[&>h3]:items-stretch">
            <AccordionTrigger aria-label={summary + ", task details"} action={action}>{status}</AccordionTrigger>
            <AccordionContent className="p-(--ds-space-2)">{children}</AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : (
        <div className={cn("flex min-w-0 items-center gap-(--ds-space-2)", defaults)}>{status}{action}</div>
      )}
    </div>
  );
}

type Citation = {
  title: string;
  href?: string;
  description?: string;
  faviconUrl?: string;
  sourceType?: "url" | "document";
  enablePreview?: boolean;
  children?: React.ReactNode;
};
type SourceGroup = { title: string; sources: readonly Citation[]; defaultOpen?: boolean };
function CitationIcon({ citation }: { citation: Citation }) {
  const image = citation.faviconUrl;
  return (
    <Avatar size="sm" aria-hidden src={image && safeLink(image) ? image : undefined} alt="">
      {citation.sourceType === "document" ? <FileText /> : citation.title.slice(0, 1)}
    </Avatar>
  );
}
function ChatSource(props: Citation | SourceGroup) {
  const defaults = useComponentClass("Chat source");
  const container = cn("grid min-w-0 gap-(--ds-space-1) wrap-anywhere", defaults);
  if ("sources" in props)
    return (
      <div data-slot="chat-source" className={container}>
        <AvatarGroup>
          {props.sources.map((citation, i) => (
            <CitationIcon key={i} citation={citation} />
          ))}
        </AvatarGroup>
        <Disclosure label={props.title} defaultOpen={props.defaultOpen}>
          <div className="grid min-w-0 gap-(--ds-space-2)">
            {props.sources.map((s, i) => (
              <ChatSource key={i} {...s} />
            ))}
          </div>
        </Disclosure>
      </div>
    );
  const { title, href, description, enablePreview, children } = props;
  const content = (
    <>
      {(props.faviconUrl || props.sourceType === "document") && <CitationIcon citation={props} />}
      {title}
    </>
  );
  const link =
    href && safeLink(href) ? (
      <Link href={href} external={/^https?:/i.test(href)}>
        {content}
      </Link>
    ) : null;
  const detail = (
    <>
      {description && <Typography variant="caption">{description}</Typography>}
      {children}
    </>
  );
  return (
    <div data-slot="chat-source" className={container}>
      {link && enablePreview ? (
        <HoverCard arrow trigger={link}>
          <Typography variant="label">{title}</Typography>
          {detail}
          <Typography variant="caption">{href}</Typography>
        </HoverCard>
      ) : (
        <>
          {link ?? <Typography>{content}</Typography>}
          {detail}
        </>
      )}
    </div>
  );
}

type ReplyLabels = { copy: string; quote: string };
const ratings = [
  { value: "up", label: "Good response", Icon: ThumbsUp },
  { value: "down", label: "Bad response", Icon: ThumbsDown },
] as const;
type ResponseFeedback = (typeof ratings)[number]["value"] | null;
function ChatMessageActions({
  text,
  onRetry,
  onReply,
  feedback,
  onFeedback,
  labels,
  minimal,
  retryIcon = <RotateCcw aria-hidden />,
  replyIcon = <Reply aria-hidden />,
  children,
}: {
  minimal?: boolean;
  /** @deprecated Message actions use the standard Like icon. */
  reaction?: string;
  retryIcon?: React.ReactNode;
  replyIcon?: React.ReactNode;
  children?: React.ReactNode;
  text: string;
  feedback?: ResponseFeedback;
  onFeedback?: (value: ResponseFeedback) => void;
  onRetry?: () => void;
  onReply?: () => void;
  labels?: ReplyLabels;
}) {
  const defaults = useComponentClass("Chat message actions");
  const [rating, rate] = useControlState(feedback, null, onFeedback);
  if (labels)
    return (
      <div
        data-slot="reply-actions"
        className={cn(
          "flex items-center gap-(--ds-space-1) pointer-fine:opacity-0 pointer-fine:group-hover/message:opacity-100 focus-within:opacity-100!",
          defaults,
        )}
      >
        <CopyButton
          text={text}
          iconOnly
          size="xsmall"
          variant="neutral"
          mode="ghost"
          label={labels.copy}
          tooltip={labels.copy}
        />
        {onReply && (
          <Button
            type="button"
            size="xsmall"
            iconOnly
            variant="neutral"
            mode="ghost"
            aria-label={labels.quote}
            tooltip={labels.quote}
            onClick={onReply}
          >
            <Reply />
          </Button>
        )}
      </div>
    );
  return (
    <ButtonGroup
      aria-label="Message actions"
      className={cn(
        "w-fit max-w-full gap-(--ds-space-1)",
        onFeedback && "motion-safe:animate-menu-fade-in",
        defaults,
      )}
    >
      <CopyButton text={text} variant="neutral" mode="ghost" size="small" iconOnly tooltip="Copy" />
      {onFeedback ? ratings.map(({ value, label, Icon }) => (
        <ToggleButton
          key={value}
          iconOnly
          aria-label={label}
          tooltip={label}
          pressed={rating === value}
          onPressedChange={(pressed) => rate(pressed ? value : null)}
        >
          <Icon className={rating === value ? "fill-current" : undefined} />
        </ToggleButton>
      )) : !minimal && (
        <ToggleButton
          iconOnly
          aria-label="Like"
          tooltip={rating === "up" ? "Unlike (1)" : "Like"}
          pressed={rating === "up"}
          onPressedChange={(pressed) => rate(pressed ? "up" : null)}
        >
          <ThumbsUp aria-hidden className={rating === "up" ? "fill-current" : undefined} />
        </ToggleButton>
      )}
      {onReply && (
        <Button type="button" size="small" variant="neutral" mode="ghost" iconOnly aria-label="Reply" tooltip="Reply" onClick={onReply}>
          {replyIcon}
        </Button>
      )}
      {onRetry && (
        <Button type="button" size="small" variant="neutral" mode="ghost" iconOnly aria-label="Retry" tooltip="Retry" onClick={onRetry}>
          {retryIcon}
        </Button>
      )}
      {children}
    </ButtonGroup>
  );
}
function ThreadAvatar({ name, agent, large }: { name?: string; agent?: boolean; large?: boolean }) {
  return (
    <Avatar
      aria-hidden
      size={large ? "lg" : "default"}
      className="bg-canvas text-fg ring-(length:--ds-stroke) ring-inset ring-line [&_svg]:size-(--ds-icon-size)"
    >
      {name ? Array.from(name)[0] : agent ? <Headset /> : <UserRound />}
    </Avatar>
  );
}

function ConversationIdentity({
  name,
  avatar,
  info,
  status,
  photo,
}: {
  name: string;
  avatar?: string;
  photo?: string;
  info?: React.ReactNode;
  status?: React.ReactNode;
}) {
  return (
    <>
      {photo ? (
        <Avatar size="default" src={photo} alt={name} />
      ) : (
        <ThreadAvatar name={avatar ?? name} large={!avatar} />
      )}
      <div className="grid min-w-0 grid-cols-1">
        <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-2)">
          <span className="truncate text-ui-md">{name}</span>
          {status}
        </div>
        {info && (
          <div className="flex items-center gap-(--ds-space-1) text-body-xs text-fg-muted tabular-nums">{info}</div>
        )}
      </div>
    </>
  );
}

function QueueFilters({ children, summary }: React.PropsWithChildren<{ summary: string }>) {
  return (
    <div className="flex min-w-0 items-center gap-(--ds-space-2) px-(--ds-space-2)">
      {children}
      <span className="shrink-0 text-body-xs text-fg-muted tabular-nums">{summary}</span>
    </div>
  );
}

type Message = {
  reply?: { photo?: string; quote?: string; receipt?: string; labels: ReplyLabels; onQuote?: () => void };
  author: string;
  text: string;
  outgoing?: boolean;
  files?: readonly Attachment[];
  time?: string;
  actions?: React.ReactNode;
  source?: React.ComponentProps<typeof ChatSource>;
  sources?: readonly React.ComponentProps<typeof ChatSource>[];
  loading?: boolean;
  streaming?: boolean;
  progress?: Omit<AgentProgressProps, "inline">;
};
function ChatMessage({ author, text, outgoing, files, time, actions, source, sources, loading, streaming, progress, reply }: Message) {
  const defaults = useComponentClass("Chat message");
  if (reply)
    return (
      <article
        data-slot="chat-message"
        aria-label={author}
        className={cn("group/message flex min-w-0 items-start gap-(--ds-space-3)", defaults)}
      >
        {reply.photo ? (
          <Avatar size="default" src={reply.photo} alt={author}>
            {Array.from(author)[0]}
          </Avatar>
        ) : (
          <ThreadAvatar agent={outgoing} />
        )}
        <div className="grid min-w-0 grid-cols-1 gap-(--ds-space-1)">
          <div className="flex flex-wrap items-baseline gap-(--ds-space-2)">
            <span className="text-ui-sm wrap-anywhere">{author}</span>
            <span className="text-body-xs text-fg-muted tabular-nums">{time}</span>
          </div>
          <div className="flex min-w-0 items-start gap-(--ds-space-2)">
            <div
              data-slot="bubble"
              className={cn(
                "grid min-w-0 grid-cols-1 gap-(--ds-space-2) rounded-xl px-(--ds-space-3) py-(--ds-space-2) text-body-sm whitespace-pre-wrap wrap-anywhere ring-(length:--ds-stroke) ring-inset ring-line",
                outgoing ? "bg-primary-subtle" : "bg-surface",
              )}
            >
              {reply.quote && <span className="text-body-xs text-fg-muted">{reply.quote}</span>}
              {text}
              {files?.map((file, i) => (
                <ChatAttachment key={i} {...file} />
              ))}
            </div>
            <div
              className={cn(
                "grid shrink-0 items-start justify-items-start gap-(--ds-space-1)",
                reply.receipt &&
                  "self-stretch pointer-fine:[&>*]:col-start-1 pointer-fine:[&>*]:row-start-1 [&>[data-slot=receipt]]:self-end pointer-fine:[&>[data-slot=receipt]]:group-hover/message:invisible pointer-fine:[&>[data-slot=receipt]]:group-focus-within/message:invisible",
              )}
            >
              <ChatMessageActions
                text={text || files?.map((f) => f.name).join(", ") || ""}
                labels={reply.labels}
                onReply={reply.onQuote}
              />
              {reply.receipt && (
                <span data-slot="receipt" className="text-overline-2xs text-fg-muted">
                  {reply.receipt}
                </span>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  return (
    <article
      data-slot="chat-message"
      aria-label={author}
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", defaults)}
    >
      <div className={cn("flex flex-wrap items-center gap-(--ds-space-2)", outgoing && "justify-end")}>
        <Typography variant="label">{author}</Typography>
        {time && <Typography variant="caption">{time}</Typography>}
      </div>
      <Surface
        tone={outgoing ? "subtle" : "surface"}
        className={cn(
          "max-w-full grid-cols-1",
          outgoing ? "justify-self-end" : "justify-self-start ring-(length:--ds-stroke) ring-inset ring-line",
          progress && "w-full gap-(--ds-space-2) p-(--ds-space-2)",
          progress && "[&>[data-slot=markdown]]:p-(--ds-space-2)",
          progress && streaming === undefined && "motion-safe:[&>[data-slot=markdown]]:animate-menu-fade-in",
        )}
      >
        {progress && <AgentProgress {...progress} inline />}
        {text && (outgoing ? <Typography>{text}</Typography> : <Markdown streaming={streaming}>{text}</Markdown>)}
        {files?.map((file, i) => (
          <ChatAttachment key={i} {...file} />
        ))}
        {loading && !progress && <ChatLoader />}
        {!streaming && sources?.map((item, i) => (
          <ChatSource key={i} {...item} />
        ))}
        {!streaming && source && <ChatSource {...source} />}
        {!streaming && actions}
      </Surface>
    </article>
  );
}
type ThreadRow = {
  id: string;
  title: string;
  preview?: string;
  time?: string;
  detail?: string;
  owner?: string;
  unread?: number;
  wait?: string;
  section?: string;
};
function ThreadQueue({
  threads,
  label,
  value,
  defaultValue = "",
  onValueChange,
  empty,
  unreadLabel,
}: {
  threads: readonly ThreadRow[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  empty: string;
  unreadLabel?: string;
}) {
  const [selected, choose] = useControlState(value, defaultValue, onValueChange);
  const defaults = useComponentClass("Chat list view");
  return (
    <nav
      data-slot="chat-list-view"
      aria-label={label}
      className={cn("grid min-w-0 grid-cols-1 content-start gap-(--ds-space-1) p-(--ds-space-2)", defaults)}
    >
      {!threads.length && <EmptyState title={empty} />}
      {threads.map((t, index) => (
        <React.Fragment key={t.id}>
          {t.section && t.section !== threads[index - 1]?.section && (
            <span className="p-(--ds-space-2) text-ui-xs text-fg-muted">{t.section}</span>
          )}
          <Button
            type="button"
            variant="neutral"
            mode="ghost"
            layout="row"
            data-slot="thread-row"
            aria-current={selected === t.id || undefined}
            onClick={() => choose(t.id)}
            onKeyDown={(e) => {
              if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
              e.preventDefault();
              const rows = e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>("[data-slot=thread-row]");
              const next =
                e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : index + (e.key === "ArrowUp" ? -1 : 1);
              rows[next]?.focus();
            }}
            className="items-start gap-(--ds-space-2) rounded-xl p-(--ds-space-3) text-start text-fg active:bg-selected aria-current:bg-raised aria-current:shadow-sm aria-current:ring-(length:--ds-stroke) aria-current:ring-inset aria-current:ring-line-strong"
          >
            <ThreadAvatar name={t.title} />
            <span className="grid min-w-0 flex-1 grid-cols-1 gap-(--ds-space-1)">
              <span className="flex min-w-0 items-center gap-(--ds-space-2)">
                <span className="truncate text-ui-md">{t.title}</span>
                {!!t.unread && (
                  // Size single digits from the padded line height, then allow longer counts to widen.
                  <span className="flex shrink-0 flex-col">
                    <Badge
                      status="primary"
                      variant="solid"
                      size="small"
                      className={cn("min-w-max px-(--ds-space-1)", t.unread < 10 && "aspect-square")}
                    >
                      <span className="sr-only">{unreadLabel} </span>
                      {t.unread}
                    </Badge>
                  </span>
                )}
                <span className="ms-auto shrink-0 text-body-xs text-fg-muted tabular-nums">{t.time}</span>
              </span>
              {t.preview && <span className="truncate text-body-sm text-fg-muted">{t.preview}</span>}
              {t.detail && (
                <span className="flex flex-wrap items-center gap-(--ds-space-2) pt-(--ds-space-1) text-body-xs text-fg-muted">
                  {t.detail}
                  {t.wait && (
                    <Badge status="warning" variant="soft" size="small" className="text-ui-xs">
                      {t.wait}
                    </Badge>
                  )}
                  {t.owner && (
                    <span className="ms-auto inline-flex items-center gap-(--ds-space-1)">
                      <UserRound className="size-(--ds-icon-size)" />
                      {t.owner}
                    </span>
                  )}
                </span>
              )}
            </span>
          </Button>
        </React.Fragment>
      ))}
    </nav>
  );
}

function ChatListView({
  threads,
  label = "Conversations",
  queue,
  compact,
  ...props
}: {
  compact?: boolean;
  threads: readonly ThreadRow[];
  queue?: { empty: string; unreadLabel?: string };
} & Omit<React.ComponentProps<typeof ListView>, "items" | "label"> & { label?: string }) {
  const defaults = useComponentClass("Chat list view");
  if (queue) return <ThreadQueue label={label} threads={threads} {...queue} {...props} />;
  return (
    <div data-slot="chat-list-view" className={cn("grid min-w-0 grid-cols-1", defaults)}>
      <ListView
        label={label}
        items={threads.map((t) => ({ value: t.id, label: t.title, description: compact ? undefined : t.preview }))}
        {...props}
      />
    </div>
  );
}
function ChatConversation({
  label = "Conversation",
  jumpToLatest = false,
  threadId,
  introduction,
  empty,
  messages,
  busy,
  onStop,
  children,
}: React.PropsWithChildren<{
  label?: string;
  threadId?: string;
  empty?: string;
  introduction?: React.ReactNode;
  jumpToLatest?: boolean;
  messages: readonly (Message & { id: string })[];
  busy?: boolean;
  onStop?: () => void;
}>) {
  const defaults = useComponentClass("Chat conversation");
  const ref = React.useRef<HTMLDivElement>(null);
  const stick = React.useRef(true);
  const [readingHistory, setReadingHistory] = React.useState(false);
  const previous = React.useRef(threadId);
  const measured = React.useRef({ width: 0, height: 0, contentHeight: 0 });
  React.useLayoutEffect(() => {
    const host = ref.current;
    if (!host || !threadId) return;
    // The log can be mounted but hidden behind a narrow list or inspector.
    // Preserve an intentional history position across reflow.
    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height, scrollHeight: contentHeight } = host;
      measured.current = { width, height, contentHeight };
      if (height && stick.current) host.scrollTop = contentHeight;
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [threadId]);
  React.useLayoutEffect(() => {
    if (previous.current !== threadId) {
      previous.current = threadId;
      stick.current = true;
    }
  }, [threadId]);
  React.useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (threadId) measured.current.contentHeight = host.scrollHeight;
    if (stick.current) host.scrollTop = host.scrollHeight;
  }, [messages, busy, threadId]);
  const log = (
    <div
      ref={ref}
      role="log"
      aria-label={label}
      data-slot="chat-conversation"
      tabIndex={0}
      onKeyDown={(event) => {
        // A browser's animated Home scroll can outlive a click on Jump to latest.
        if (!jumpToLatest || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        const host = event.currentTarget;
        host.scrollTo({ top: event.key === "Home" ? 0 : host.scrollHeight, behavior: "instant" });
      }}
      onScroll={(e) => {
        const el = e.currentTarget;
        // Scroll anchoring can fire before ResizeObserver when a hidden pane reopens.
        // Only a scroll within the current geometry changes the reader’s intent.
        const { width, height, contentHeight } = measured.current;
        if (threadId && (width !== el.clientWidth || height !== el.clientHeight || contentHeight !== el.scrollHeight))
          return;
        if (el.clientHeight) {
          stick.current = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
          if (jumpToLatest) setReadingHistory(!stick.current);
        }
      }}
      className={cn(
        "grid max-h-96 min-w-0 grid-cols-1 gap-(--ds-space-4) overflow-y-auto overscroll-contain scrollbar-gutter-stable p-(--ds-space-2)",
        threadId &&
          "@container/log min-h-0 max-h-none flex-1 content-start gap-(--ds-space-7) bg-subtle p-(--ds-space-4)",
        defaults,
        // Overlay scrollbars ignore scrollbar-gutter, even with compact padding.
        "pe-(--ds-space-5)",
      )}
    >
      {messages.length > 0 && introduction}
      {!busy && !messages.length && <EmptyState title={empty ?? "Start a conversation"} />}
      {messages.map(({ id, ...item }) => (
        <ChatMessage key={id} {...item} />
      ))}
      {busy && <ChatLoader onStop={onStop} />}
      {children}
    </div>
  );
  if (!jumpToLatest) return log;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-(--ds-space-2)">
      {log}
      {readingHistory && (
        <Button
          type="button"
          size="small"
          variant="neutral"
          mode="outline"
          onClick={() => {
            const host = ref.current;
            if (!host) return;
            stick.current = true;
            host.scrollTop = host.scrollHeight;
            host.focus({ preventScroll: true });
            setReadingHistory(false);
          }}
        >
          <ArrowDown aria-hidden />
          Jump to latest
        </Button>
      )}
    </div>
  );
}

type Activity = {
  icon?: React.ReactNode;
  content?: React.ReactNode;
  id: string;
  title: string;
  description?: string;
  state: "waiting" | "running" | "done" | "failed" | "stopped";
  phase?: "thinking" | "researching" | "analyzing" | "writing";
};
function ChainOfThought({
  steps,
  label = "Activity",
  streaming,
}: {
  steps: Activity[];
  label?: string;
  streaming?: boolean;
}) {
  const defaults = useComponentClass("Chain of thought");
  return (
    <div
      data-slot="chain-of-thought"
      aria-live={streaming ? "polite" : undefined}
      className={cn("grid min-w-0", defaults)}
    >
      <Timeline
        label={label}
        items={steps.map(({ state, ...s }) => ({
          ...s,
          time: state,
          current: state === "running",
          status:
            state === "failed" ? "danger" : state === "done" ? "success" : state === "running" ? "info" : "neutral",
        }))}
      />
    </div>
  );
}
function Reasoning({
  summary,
  children,
  defaultOpen = false,
}: React.PropsWithChildren<{ summary: string; defaultOpen?: boolean }>) {
  const defaults = useComponentClass("Reasoning");
  return (
    <Disclosure label={summary} defaultOpen={defaultOpen}>
      <div data-slot="reasoning" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
        {children}
      </div>
    </Disclosure>
  );
}
type AgentProgressProps = {
  label?: string;
  steps: Activity[];
  inline?: boolean;
  defaultOpen?: boolean;
  elapsed?: number;
  onCancel?: () => void;
  onRetry?: () => void;
};
function AgentProgress({ label = "Task progress", steps, inline, defaultOpen, elapsed, onCancel, onRetry }: AgentProgressProps) {
  const defaults = useComponentClass("Agent progress");
  const complete = steps.filter((s) => s.state === "done").length;
  const running = steps.find((s) => s.state === "running");
  const halted = steps.find((s) => s.state === "failed" || s.state === "stopped");
  const phase = halted ? (halted.state === "failed" ? "error" : "stopped")
    : running ? (running.phase ?? "thinking")
    : steps.length && complete === steps.length ? "done" : "waiting";
  const details = (
    <>
      <Meter label={label} max={steps.length} value={complete} />
      <ChainOfThought steps={steps} />
    </>
  );
  return (
    <div data-slot="agent-progress" className={cn(
      "grid min-w-0 gap-(--ds-space-3)", defaults,
      inline && "@max-3xs/status:[&_[data-slot=phase-detail]]:hidden @max-3xs/status:[&_[data-slot=timeline]>li]:flex-col",
    )}>
      {inline ? (
        <ChatLoader
          phase={phase}
          label={halted ? undefined : running?.title}
          detail={halted?.title ?? running?.description}
          defaultOpen={defaultOpen}
          elapsed={elapsed}
          onStop={running && onCancel}
          onRetry={onRetry}
        >
          {steps.length > 0 && details}
        </ChatLoader>
      ) : details}
      {!inline && onCancel && running && (
        <Button type="button" variant="neutral" mode="outline" size="small" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </div>
  );
}
function ChatTool({
  name,
  state,
  output,
  approval,
  children,
  onRetry,
}: {
  name: string;
  state: Activity["state"];
  output?: string;
  approval?: React.ComponentProps<typeof ApprovalCard>;
  children?: React.ReactNode;
  onRetry?: () => void;
}) {
  const defaults = useComponentClass("Chat tool");
  return (
    <Surface data-slot="chat-tool" tone="subtle" className={cn("grid-cols-1", defaults)}>
      <Typography variant="label">
        {name} · {state}
      </Typography>
      {state === "running" && <Spinner label={name} />}
      {children}
      {approval && <ApprovalCard {...approval} />}
      {output && (
        <Reasoning summary="Result" defaultOpen={state === "failed"}>
          <Typography>{output}</Typography>
        </Reasoning>
      )}
      {state === "failed" && onRetry && (
        <Button type="button" variant="neutral" mode="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </Surface>
  );
}
function ApprovalCard({
  title,
  description,
  onDecision,
  disabled,
}: {
  title: string;
  description: string;
  onDecision: (accepted: boolean) => void | Promise<void>;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Approval card");
  const [state, set] = React.useState<"pending" | "saving" | "approved" | "declined" | "error">("pending");
  async function decide(yes: boolean) {
    if (state === "saving") return;
    set("saving");
    try {
      await onDecision(yes);
      set(yes ? "approved" : "declined");
    } catch {
      set("error");
    }
  }
  return (
    <Card data-slot="approval-card">
      <CardHeader title={title} description={description} />
      <CardContent className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
        {state !== "pending" && (
          <Typography role="status">{state === "error" ? "Could not save. Try again." : state}</Typography>
        )}
        {state !== "approved" && state !== "declined" && (
          <ButtonGroup>
            <Button
              type="button"
              size="small"
              disabled={disabled || state === "saving"}
              variant="neutral"
              mode="outline"
              onClick={() => decide(false)}
            >
              Decline
            </Button>
            <Button type="button" size="small" disabled={disabled || state === "saving"} onClick={() => decide(true)}>
              Approve
            </Button>
          </ButtonGroup>
        )}
      </CardContent>
    </Card>
  );
}
export {
  ConversationIdentity,
  QueueFilters,
  ThreadAvatar,
  ChatLoader,
  TextShimmer,
  ChatConversation,
  ChatListView,
  ChatMessage,
  ChatMessageActions,
  ChatSource,
  ChatTool,
  ChainOfThought,
  Reasoning,
  ApprovalCard,
  AgentProgress,
};
export type { Activity, ChatPhase, Message, ResponseFeedback };
