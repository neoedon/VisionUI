"use client";

import * as React from "react";
import { ArrowUp, FileText, Paperclip, Send, Smile, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { Button, CloseButton } from "./button";
import { ToggleButton } from "./button-group";
import { Dropdown, InlineSelect, type Action } from "./action-menu";
import { FieldError } from "./form";
import { Textarea } from "./input";
import { Typography } from "./surface";
import { Link } from "./navigation";
import { safeLink } from "./writing";

function DropZone({
  onFiles,
  accept,
  maxBytes,
  multiple = false,
  disabled = false,
  label = "Choose files",
  compact,
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  maxBytes?: number;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  compact?: boolean;
}) {
  const defaults = useComponentClass("Drop zone");
  const ref = React.useRef<HTMLInputElement>(null);
  const [over, hover] = React.useState(false);
  const [error, show] = React.useState("");
  function select(files: FileList | null) {
    hover(false);
    if (disabled || !files?.length) return;
    if (!multiple && files.length > 1) return show("Choose one file at a time.");
    const list = Array.from(files);
    const types = accept
      ?.toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const f of list) {
      if (maxBytes !== undefined && f.size > maxBytes) return show(f.name + " is too large.");
      if (
        types?.length &&
        !types.some((t) =>
          t.startsWith(".")
            ? f.name.toLowerCase().endsWith(t)
            : t.endsWith("/*")
              ? f.type.startsWith(t.slice(0, -1))
              : f.type === t,
        )
      )
        return show("Unsupported file type: " + f.name);
    }
    show("");
    onFiles(list);
  }
  return (
    <div
      data-slot="drop-zone"
      className={cn("grid min-w-0 gap-(--ds-space-1) rounded-lg", over && !disabled && "bg-selected", defaults)}
      onDragOver={(e) => {
        e.preventDefault();
        hover(true);
      }}
      onDragLeave={() => hover(false)}
      onDrop={(e) => {
        e.preventDefault();
        select(e.dataTransfer.files);
      }}
    >
      <input
        hidden
        type="file"
        disabled={disabled}
        ref={ref}
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          select(e.target.files);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        size="small"
        variant="neutral"
        mode={compact ? "ghost" : "outline"}
        iconOnly={compact}
        disabled={disabled}
        aria-label={label}
        tooltip={compact ? label : undefined}
        onClick={() => ref.current?.click()}
      >
        <Paperclip />
        {!compact && label}
      </Button>
      <FieldError>{error}</FieldError>
    </div>
  );
}

type Attachment = { name: string; size?: number; href?: string };
function ChatAttachment({ name, size, href, onRemove }: Attachment & { onRemove?: () => void }) {
  const defaults = useComponentClass("Chat attachment");
  return (
    <div
      data-slot="chat-attachment"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-(--ds-space-2) rounded-lg bg-subtle p-(--ds-space-2)",
        defaults,
      )}
    >
      <FileText className="size-(--ds-icon-size) shrink-0" aria-hidden />
      {href && safeLink(href) ? (
        <Link href={href} className="wrap-anywhere">
          {name}
        </Link>
      ) : (
        <Typography variant="label">{name}</Typography>
      )}
      {size !== undefined && <Typography variant="caption">{Math.ceil(size / 1024)} KB</Typography>}
      {onRemove && <CloseButton type="button" size="xsmall" aria-label={"Remove " + name} onClick={onRemove} />}
    </div>
  );
}
const emojiSet = [
  ["👍", "Thumbs up"],
  ["❤️", "Heart"],
  ["👏", "Clap"],
  ["🎉", "Celebrate"],
  ["💡", "Idea"],
  ["✅", "Done"],
  ["🙌", "Raised hands"],
  ["👀", "Looking"],
  ["⭐", "Star"],
  ["😊", "Smile"],
];
function EmojiPicker({
  label = "Choose emoji",
  onSelect,
  disabled,
}: {
  label?: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Emoji picker");
  return (
    <span data-slot="emoji-picker" className={cn("inline-flex", defaults)}>
      <Dropdown
        label={label}
        onAction={onSelect}
        disabled={disabled}
        items={emojiSet.map(([value, label]) => ({ value, label, icon: value }))}
      >
        <Button variant="neutral" type="button" size="small" iconOnly mode="ghost">
          <Smile />
        </Button>
      </Dropdown>
    </span>
  );
}
function EmojiReactionButton({
  emoji,
  count = 0,
  pressed,
  defaultPressed = false,
  onPressedChange,
}: {
  emoji: string;
  count?: number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (v: boolean) => void;
}) {
  const defaults = useComponentClass("Emoji reaction button");
  const [active, react] = useControlState(pressed, defaultPressed, onPressedChange);
  return (
    <ToggleButton pressed={active} onPressedChange={react} aria-label={"React " + emoji}>
      <span className={cn("inline-flex items-center gap-(--ds-space-1) tabular-nums", defaults)}>
        {emoji}
        <span>{count + Number(active)}</span>
      </span>
    </ToggleButton>
  );
}

function ModelSelector({
  models,
  label = "Model",
  ...props
}: Omit<React.ComponentProps<typeof InlineSelect>, "items" | "label"> & { models: Action[]; label?: string }) {
  const defaults = useComponentClass("Model selector");
  return (
    <div data-slot="model-selector" className={cn("inline-flex min-w-0 max-w-full", defaults)}>
      <InlineSelect label={label} items={models} {...props} />
    </div>
  );
}
function PromptSuggestion({
  text,
  onSelect,
  disabled,
}: {
  text: string;
  onSelect: (text: string) => void;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Prompt suggestion");
  return (
    <Button
      variant="neutral"
      type="button"
      mode="outline"
      size="small"
      layout="row"
      disabled={disabled}
      onClick={() => onSelect(text)}
    >
      <span className={defaults}>{text}</span>
    </Button>
  );
}

type Draft = { text: string; files: File[] };
function PromptInput({
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  placeholder = "Write a message",
  label = "Message",
  busy = false,
  onStop,
  disabled = false,
  attachments = true,
  files: controlledFiles, onFilesChange, reply, inputRef,
  actions,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onSend: (draft: Draft) => void | Promise<void>;
  placeholder?: string;
  label?: string;
  busy?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  attachments?: boolean;
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  reply?: { modifier?: boolean; onCollapse?: () => void; expanded?: boolean; send: string; attach: string; quote?: string; clear: string; onClear: () => void };
  actions?: React.ReactNode;
}) {
  const defaults = useComponentClass("Prompt input");
  const [text, edit] = useControlState(value, defaultValue, onValueChange);
  const [files, set] = useControlState<File[]>(controlledFiles, [], onFilesChange);
  const [error, notify] = React.useState("");
  const [pending, lock] = React.useState(false);
  const sending = busy || pending;
  const blocked = disabled || sending;
  const valid = !!text.trim() || files.length > 0;
  async function send() {
    if (!valid || blocked) return;
    lock(true);
    notify("");
    try {
      await onSend({ text: text.trim(), files });
      edit("");
      set([]);
    } catch {
      notify("Could not send. Your draft is still here.");
    } finally {
      lock(false);
    }
  }
  return (
    <div data-slot="prompt-input" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", reply && "rounded-xl bg-field p-(--ds-space-3) shadow-field ring-(length:--ds-stroke) ring-inset ring-field-line focus-within:ring-line-focus focus-within:outline-solid focus-within:outline-(length:--ds-focus-width) focus-within:outline-offset-(--ds-focus-offset) focus-within:outline-line-focus", defaults)}>
      {reply?.quote && <div data-slot="draft-quote" className="flex min-w-0 items-center justify-between gap-(--ds-space-2) text-body-xs text-fg-muted">
        <span className="truncate" title={reply.quote}>{reply.quote}</span>
        <CloseButton type="button" size="xsmall" aria-label={reply.clear} onClick={reply.onClear}/>
      </div>}
      {files.map((file, i) => (
        <ChatAttachment
          key={i}
          name={file.name}
          size={file.size}
          onRemove={blocked ? undefined : () => set(files.filter((_, j) => j !== i))}
        />
      ))}
      <Textarea
        ref={inputRef}
        rows={reply ? reply.expanded ? 6 : 2 : undefined}
        className={reply && "min-h-0 w-full rounded-none bg-transparent p-(--ds-space-1) shadow-none ring-0 focus-visible:outline-none placeholder:text-fg-muted"}
        value={text}
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={sending}
        onChange={(e) => edit(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
          if (e.key === "Escape" && reply?.expanded && reply.onCollapse) {
            e.preventDefault();
            reply.onCollapse();
            return;
          }
          if (e.key !== "Enter" || e.shiftKey || e.altKey) return;
          if (reply && !!reply.modifier !== (e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          if (!e.repeat) void send();
        }}
      />
      <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-2)">
        {attachments && (
          <DropZone
            compact
            label={reply?.attach ?? "Attach files"}
            multiple
            disabled={blocked}
            onFiles={(added) => set(files.concat(added))}
          />
        )}
        {!reply && <EmojiPicker disabled={blocked} onSelect={(value) => edit(text + value)} />}
        {actions}
        {busy && onStop ? (
          <Button type="button" className="ms-auto" iconOnly size="small" aria-label="Stop" onClick={onStop}>
            <Square />
          </Button>
        ) : (
          <Button
            type="button"
            className="ms-auto"
            iconOnly={!reply}
            size="small"
            disabled={!valid || blocked}
            aria-label={reply?.send ?? "Send message"}
            onClick={send}
          >
            {reply ? <><Send />{reply.send}</> : <ArrowUp />}
          </Button>
        )}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}
export { DropZone, EmojiPicker, EmojiReactionButton, ModelSelector, ChatAttachment, PromptSuggestion, PromptInput };
export type { Draft, Attachment };
