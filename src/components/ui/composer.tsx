"use client";

import * as React from "react";
import { ArrowUp, ChevronDown, FileText, Paperclip, Send, Smile, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { Button, CloseButton } from "./button";
import { ToggleButton } from "./button-group";
import { Dropdown, InlineSelect, type Action } from "./action-menu";
import { NumberValue } from "./metrics";
import { Menu } from "./collections";
import { SearchField } from "./field-controls";
import { FieldError, useFormReset } from "./form";
import { Input, Textarea } from "./input";
import { Options } from "./list-box";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover";
import { MenuSurface, menuItemCorners, menuItemStyles, menuTriggerStyles, menuViewportStyles } from "./select";
import { useMatches } from "./suggestions";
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
  icon,
  trigger,
  onReject,
  maxFiles,
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  maxBytes?: number;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  compact?: boolean;
  icon?: React.ReactNode;
  trigger?: React.ReactNode;
  onReject?: (reason: string) => void;
  maxFiles?: number;
}) {
  const defaults = useComponentClass("Drop zone");
  const ref = React.useRef<HTMLInputElement>(null);
  const [over, hover] = React.useState(false);
  const [error, show] = React.useState("");
  function reject(reason: string) {
    show(reason);
    onReject?.(reason);
  }
  function select(files: FileList | null) {
    hover(false);
    if (disabled || !files?.length) return;
    if (!multiple && files.length > 1) return reject("Choose one file at a time.");
    if (maxFiles !== undefined && files.length > maxFiles) return reject("Choose up to " + maxFiles + " files.");
    const list = Array.from(files);
    const types = accept
      ?.toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const f of list) {
      if (maxBytes !== undefined && f.size > maxBytes) return reject(f.name + " is too large.");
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
        return reject("Unsupported file type: " + f.name);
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
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) hover(false);
      }}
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
        className={compact ? undefined : "min-w-0 max-w-full whitespace-normal wrap-anywhere"}
        disabled={disabled}
        aria-label={label}
        tooltip={compact ? label : undefined}
        onClick={() => ref.current?.click()}
      >
        {icon ?? <Paperclip />}
        {!compact && (trigger ?? label)}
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

type ReactionTrigger = {
  "aria-expanded": boolean;
  "aria-haspopup": "menu";
  "aria-controls"?: string;
};

// Keep capture on the original button while the menu opens in a portal.
// A hold owns the entire gesture, including the browser's trailing click.
function ReactionMenu({ label, onSelect, toggle, children }: {
  label: string;
  onSelect: (value: string) => void;
  toggle?: boolean;
  children: (props: ReactionTrigger) => React.ReactElement;
}) {
  const id = React.useId();
  const anchor = React.useRef<HTMLSpanElement>(null);
  const tray = React.useRef<HTMLDivElement>(null);
  const press = React.useRef<{ pointer: number; timer: number; held: boolean } | null>(null);
  const suppress = React.useRef(false);
  const last = React.useRef(false);
  const restore = React.useRef(true);
  const [open, show] = React.useState(false);
  const [hovered, highlight] = React.useState<string>();
  const clear = React.useCallback(() => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  }, []);
  React.useEffect(() => clear, [clear]);

  function close() {
    clear();
    highlight(undefined);
    show(false);
  }
  function pick(emoji?: string) {
    close();
    if (emoji) onSelect(emoji);
  }
  function hit(e: React.PointerEvent) {
    const item = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-reaction]");
    return item && tray.current?.contains(item) ? item.dataset.reaction : undefined;
  }
  function move(e: React.KeyboardEvent, index: number) {
    const row = 5;
    const targets: Record<string, number> = {
      Home: 0, End: emojiSet.length - 1,
      ArrowRight: index + 1, ArrowLeft: index - 1,
      ArrowUp: index - row, ArrowDown: index + row,
    };
    if (!Object.hasOwn(targets, e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const next = (targets[e.key] + emojiSet.length) % emojiSet.length;
    highlight(undefined);
    tray.current?.querySelectorAll("button")[next]?.focus();
  }
  return (
    <Popover open={open} onOpenChange={(next) => next ? show(true) : close()}>
      <PopoverAnchor asChild>
        <span
          ref={anchor}
          className="inline-flex touch-none select-none"
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            e.stopPropagation();
            last.current = e.key === "ArrowUp";
            show(true);
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            suppress.current = false;
            const button = anchor.current?.querySelector("button");
            if (!button || button.disabled || open) return;
            button.setPointerCapture(e.pointerId);
            const timer = window.setTimeout(() => {
              if (!press.current) return;
              press.current.held = true;
              suppress.current = true;
              show(true);
            }, 400);
            press.current = { pointer: e.pointerId, timer, held: false };
          }}
          onPointerMove={(e) => {
            const current = press.current;
            if (!current || current.pointer !== e.pointerId) return;
            if (current.held) highlight(hit(e));
            else if (!e.currentTarget.contains(document.elementFromPoint(e.clientX, e.clientY))) {
              suppress.current = true;
              clear();
            }
          }}
          onPointerUp={(e) => {
            const current = press.current;
            if (!current || current.pointer !== e.pointerId) return;
            if (current.held) pick(hit(e));
            else clear();
          }}
          onLostPointerCapture={(e) => { if (press.current?.pointer === e.pointerId) close(); }}
          onPointerCancel={close}
          onClickCapture={(e) => {
            if (suppress.current && e.detail) {
              e.preventDefault();
              e.stopPropagation();
              suppress.current = false;
            } else if (open) {
              e.preventDefault();
              e.stopPropagation();
              close();
            } else if (!toggle) show(true);
          }}
        >
          {children({
            "aria-haspopup": "menu",
            "aria-expanded": open,
            "aria-controls": open ? id : undefined,
          })}
        </span>
      </PopoverAnchor>
      <PopoverContent
        asChild side="top" align="center" aria-label={label} className="overflow-hidden p-0"
        onInteractOutside={(e) => {
          if (anchor.current?.contains(e.target as Node)) e.preventDefault();
          else restore.current = false;
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          restore.current = true;
          if (!press.current?.held) {
            tray.current?.querySelector<HTMLButtonElement>(last.current ? "button:last-child" : "button")?.focus();
          }
          last.current = false;
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (restore.current) anchor.current?.querySelector("button")?.focus({ preventScroll: true });
        }}
      >
        <MenuSurface>
          <div id={id} ref={tray} data-slot="menu-viewport" role="menu" aria-label={label}
            className={cn(menuViewportStyles, "grid grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-1 overflow-auto overscroll-contain")}
            onPointerLeave={() => highlight(undefined)}
          >
            {emojiSet.map(([value, name], index) => (
              <button
                key={value} type="button" role="menuitem" tabIndex={-1} aria-label={name}
                data-reaction={value} data-highlighted={hovered === value || undefined}
                onPointerMove={() => highlight(value)} onKeyDown={(e) => move(e, index)}
                onClick={() => pick(value)}
                className={cn(menuItemStyles, menuItemCorners, "justify-center not-first:mt-0")}
              >
                <span aria-hidden className={cn("text-body-lg motion-safe:transition-transform motion-safe:duration-(--ds-duration-fast) motion-safe:ease-tactile",
                  hovered === value && "motion-safe:-translate-y-1",
                )}>{value}</span>
              </button>
            ))}
          </div>
        </MenuSurface>
      </PopoverContent>
    </Popover>
  );
}

function EmojiPicker({
  label = "Choose emoji",
  inline,
  categories,
  onSelect,
  disabled,
}: {
  label?: string;
  onSelect: (value: string) => void;
  inline?: boolean;
  categories?: readonly { label: string; emoji: readonly [string, string][] }[];
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Emoji picker");
  if (!inline && !categories?.length && !disabled) return (
    <span data-slot="emoji-picker" className={cn("inline-flex", defaults)}>
      <ReactionMenu label={label} onSelect={onSelect}>
        {(props) => (
          <Button variant="neutral" type="button" size="small" iconOnly mode="ghost" aria-label={label} {...props}>
            {props["aria-expanded"] ? <X /> : <Smile />}
          </Button>
        )}
      </ReactionMenu>
    </span>
  );
  const groups = categories?.length ? categories : [{ label, emoji: emojiSet }];
  const groupsWithItems = groups.map((group) => ({
    value: group.label,
    label: group.label,
    items: group.emoji.map(([value, name]) => ({ value, label: name, icon: value, disabled })),
  }));
  if (inline)
    return (
      <div data-slot="emoji-picker" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
        {groupsWithItems.map((group) => (
          <React.Fragment key={group.value}>
            <Typography variant="label">{group.label}</Typography>
            <Menu label={group.label} items={group.items} onAction={onSelect} />
          </React.Fragment>
        ))}
      </div>
    );
  return (
    <span data-slot="emoji-picker" className={cn("inline-flex", defaults)}>
      <Dropdown
        label={label}
        onAction={onSelect}
        disabled={disabled}
        items={groupsWithItems.length > 1 ? groupsWithItems : groupsWithItems[0].items}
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
  onEmojiChange,
  disabled,
  readOnly,
}: {
  disabled?: boolean;
  readOnly?: boolean;
  emoji: string;
  count?: number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onEmojiChange?: (emoji: string) => void;
  onPressedChange?: (v: boolean) => void;
}) {
  const defaults = useComponentClass("Emoji reaction button");
  const [active, react] = useControlState(pressed, defaultPressed, onPressedChange);
  const trigger = (props?: ReactionTrigger) => (
    <ToggleButton
      {...props}
      disabled={disabled}
      aria-disabled={readOnly}
      pressed={active}
      onPressedChange={readOnly ? undefined : react}
      aria-label={"React " + emoji}
      aria-description={String(count + Number(active))}
    >
      <span className={cn("inline-flex items-center gap-(--ds-space-1) tabular-nums", defaults)}>
        <span key={emoji} className="motion-safe:animate-in">{emoji}</span>
        <NumberValue value={count + Number(active)} animated />
      </span>
    </ToggleButton>
  );
  if (!onEmojiChange || disabled || readOnly) return trigger();
  return (
    <ReactionMenu label="Choose reaction" toggle onSelect={(next) => {
      if (emoji !== next) onEmojiChange(next);
      if (!active) react(true);
    }}>
      {trigger}
    </ReactionMenu>
  );
}

type ModelSelectorProps = Omit<
  Extract<React.ComponentProps<typeof InlineSelect>, { multiple?: false }>, "items" | "label" | "multiple"
> & {
  models: readonly Action[];
  label?: string;
  searchable?: boolean;
};

function ModelSearch({
  models,
  label = "Model",
  value,
  onValueChange,
  disabled,
  indicator: Indicator = ChevronDown,
  placeholder = "Choose",
  renderValue,
  name,
  emptyText = "No matching models",
  side,
}: ModelSelectorProps) {
  const [open, show] = React.useState(false);
  const [query, edit] = React.useState("");
  const [keyboard, setKeyboard] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const tabbing = React.useRef(false);
  const summary = React.useId();
  const current = models.find((item) => item.value === value);
  const { inputProps, navigate, move, options } = useMatches({
    items: models,
    selected: value,
    query,
    open,
    choose(key) {
      if (disabled) return;
      if (key !== value) onValueChange?.(key);
      show(false);
    },
  });
  const active = options.items.find((item) => item.value === options.active);
  const previewId = active?.description ? options.id + "-preview" : undefined;
  function changeOpen(next: boolean) {
    if (next) {
      tabbing.current = false;
      edit("");
      move("");
      setKeyboard(false);
    }
    show(next);
  }
  useFormReset(trigger, () => show(false));
  return (
    <Popover open={open && !disabled} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={trigger}
          type="button"
          role="combobox"
          aria-label={label}
          aria-describedby={summary}
          disabled={disabled}
          variant="neutral"
          mode="outline"
          size="xsmall"
          className={cn(menuTriggerStyles, "min-w-0 shrink pr-3 text-body-sm active:scale-100")}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              changeOpen(true);
              setKeyboard(true);
            }
          }}
        >
          {!renderValue && current?.icon}
          <span key={value} className="min-w-0 truncate motion-safe:animate-menu-fade-in">
            {current && renderValue ? renderValue([current]) : current?.label ?? placeholder}
          </span>
          <Indicator aria-hidden className="motion-safe:transition-transform motion-safe:duration-(--ds-duration-fast) motion-safe:ease-tactile group-data-[state=open]:rotate-180" />
        </Button>
      </PopoverTrigger>
      <span hidden id={summary}>{current?.label ?? placeholder}</span>
      {name && current && <Input type="hidden" name={name} value={value} disabled={disabled || current.disabled} />}
      <PopoverContent
        asChild
        aria-label={label}
        {...(side && { side })}
        onEscapeKeyDown={(event) => {
          if (event.isComposing) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          // Keep the clear button reachable, then resume tab order at the trigger outside the portal.
          const inSearch = event.target instanceof HTMLInputElement;
          if (event.shiftKey ? !inSearch : inSearch && query) return;
          tabbing.current = true;
          show(false);
          trigger.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={(event) => {
          if (tabbing.current) event.preventDefault();
        }}
      >
        {/* Only the list scrolls. Leave the field's shared focus outline free to extend past the inset. */}
        <MenuSurface className="flex w-80 min-w-0 origin-(--radix-popover-content-transform-origin) flex-col gap-0 overflow-visible">
          <div className="min-w-0 shrink-0 p-1">
            <SearchField
              {...inputProps}
              size="small"
              wrapperClassName="rounded-concentric-1"
              aria-label="Search models"
              placeholder="Search models"
              autoComplete="off"
              value={query}
              onValueChange={(text) => {
                edit(text);
                move("");
              }}
              onKeyDown={(event) => {
                navigate(event);
                if (event.defaultPrevented) setKeyboard(true);
              }}
            />
          </div>
          <Options
            {...options}
            label={label}
            emptyText={emptyText}
            preview={keyboard ? "keyboard" : "pointer"}
            previewId={previewId}
            onHighlight={(key) => {
              setKeyboard(false);
              move(key);
            }}
          />
          {/* Share a grid cell so wrapped descriptions never move an upward-opening menu. */}
          {active && options.items.some((item) => item.description) && (
            <div className="grid min-w-0 grid-cols-1 px-3 py-2">
              {options.items.map((item) => item.description && (
                <div
                  key={item.value}
                  id={active === item ? previewId : undefined}
                  data-slot={active === item ? "model-preview" : undefined}
                  aria-hidden={active !== item}
                  className={cn(
                    "col-start-1 row-start-1 min-w-0 motion-safe:transition-[opacity,visibility] motion-safe:duration-(--ds-duration-fast) motion-safe:ease-tactile",
                    active !== item && "invisible opacity-0",
                  )}
                >
                  <Typography variant="caption">{item.description}</Typography>
                </div>
              ))}
            </div>
          )}
        </MenuSurface>
      </PopoverContent>
    </Popover>
  );
}

function ModelSelector({
  models,
  label = "Model",
  searchable = models.length > 2,
  value,
  defaultValue = "",
  onValueChange,
  ...props
}: ModelSelectorProps) {
  const defaults = useComponentClass("Model selector");
  // Keep the same value when a live catalog grows or shrinks across the search threshold.
  const [selected, change] = useControlState(value, defaultValue, onValueChange);
  const host = React.useRef<HTMLDivElement>(null);
  useFormReset(host, () => {
    if (value === undefined) change(defaultValue);
  });
  const control = { ...props, label, value: selected, onValueChange: change };
  return (
    <div ref={host} data-slot="model-selector" className={cn("inline-flex min-w-0 max-w-full", defaults)}>
      {searchable ? <ModelSearch models={models} {...control} /> : <InlineSelect items={models} {...control} />}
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

type Draft = { text: string; files: File[]; tokens?: string[] };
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
  files: controlledFiles,
  onFilesChange,
  reply,
  inputRef,
  actions,
  queue = false,
  suggestions,
  tokens,
  compact,
  review,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onSend: (draft: Draft) => void | Promise<void>;
  queue?: boolean;
  suggestions?: readonly string[];
  tokens?: readonly string[];
  compact?: boolean;
  review?: React.ReactNode;
  placeholder?: string;
  label?: string;
  busy?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  attachments?: boolean;
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  reply?: {
    modifier?: boolean;
    onCollapse?: () => void;
    expanded?: boolean;
    send: string;
    attach: string;
    quote?: string;
    clear: string;
    onClear: () => void;
  };
  actions?: React.ReactNode;
}) {
  const defaults = useComponentClass("Prompt input");
  const [text, edit] = useControlState(value, defaultValue, onValueChange);
  const [files, set] = useControlState<File[]>(controlledFiles, [], onFilesChange);
  const [error, notify] = React.useState("");
  const [pending, lock] = React.useState(false);
  const sending = busy || pending;
  const [waiting, enqueue] = React.useState<Draft[]>([]);
  const [references, tag] = React.useState<string[]>([]);
  const [failed, markFailed] = React.useState(false);
  const active = React.useRef(false);
  const blocked = disabled || (sending && !queue);
  const valid = !!text.trim() || files.length > 0 || !!references.length;
  const deliver = React.useEffectEvent(async (draft: Draft) => {
    active.current = true;
    lock(true);
    notify("");
    try {
      await onSend(draft);
      enqueue((prev) => prev.filter((d) => d !== draft));
    } catch {
      notify("Could not send. Retry the queued message.");
      markFailed(true);
    } finally {
      active.current = false;
      lock(false);
    }
  });
  React.useEffect(() => {
    if (queue && !sending && !disabled && !failed && waiting.length && !active.current) void deliver(waiting[0]);
  }, [queue, sending, disabled, failed, waiting]);
  function resetDraft() {
    edit("");
    set([]);
    tag([]);
  }
  async function send() {
    if (!valid || blocked) return;
    const draft = { text: text.trim(), files, ...(references.length && { tokens: references }) };
    if (queue) {
      enqueue((prev) => [...prev, draft]);
      resetDraft();
      return;
    }
    if (active.current) return;
    active.current = true;
    lock(true);
    notify("");
    try {
      await onSend(draft);
      resetDraft();
    } catch {
      notify("Could not send. Your draft is still here.");
    } finally {
      active.current = false;
      lock(false);
    }
  }
  return (
    <div
      data-slot="prompt-input"
      className={cn(
        "grid min-w-0 grid-cols-1 gap-(--ds-space-2)",
        reply &&
          "rounded-xl bg-field p-(--ds-space-3) shadow-field ring-(length:--ds-stroke) ring-inset ring-field-line focus-within:ring-line-focus focus-within:outline-solid focus-within:outline-(length:--ds-focus-width) focus-within:outline-offset-(--ds-focus-offset) focus-within:outline-line-focus",
        defaults,
      )}
    >
      {review}
      {waiting.map((draft, i) => (
        <div key={i} className="flex min-w-0 items-center gap-(--ds-space-2)">
          <div className="min-w-0 flex-1 wrap-anywhere">
            <Typography role="status" variant="caption">
              {i === 0 && pending ? "Sending" : "Queued"} ·{" "}
              {[...(draft.tokens ?? []), draft.text, ...draft.files.map((file) => file.name)].filter(Boolean).join(" ")}
            </Typography>
          </div>
          {i === 0 && failed && (
            <Button type="button" size="small" variant="neutral" mode="outline" onClick={() => markFailed(false)}>
              Retry
            </Button>
          )}
          <CloseButton
            type="button"
            aria-label={"Remove queued message " + (i + 1)}
            disabled={disabled || (!i && pending)}
            onClick={() => {
              enqueue((prev) => prev.filter((item) => item !== draft));
              if (!i) {
                markFailed(false);
                notify("");
              }
            }}
          />
        </div>
      ))}
      {tokens?.length ? (
        <div className="flex flex-wrap gap-(--ds-space-2)">
          {tokens.map((token) => (
            <ToggleButton
              key={token}
              disabled={blocked}
              pressed={references.includes(token)}
              onPressedChange={(v) => tag(v ? [...references, token] : references.filter((t) => t !== token))}
            >
              {token}
            </ToggleButton>
          ))}
        </div>
      ) : null}
      {!text && suggestions?.map((s) => <PromptSuggestion key={s} text={s} disabled={blocked} onSelect={edit} />)}
      {reply?.quote && (
        <div
          data-slot="draft-quote"
          className="flex min-w-0 items-center justify-between gap-(--ds-space-2) text-body-xs text-fg-muted"
        >
          <span className="truncate" title={reply.quote}>
            {reply.quote}
          </span>
          <CloseButton type="button" size="xsmall" aria-label={reply.clear} onClick={reply.onClear} />
        </div>
      )}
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
        rows={reply ? (reply.expanded ? 6 : 2) : compact ? 1 : undefined}
        className={
          reply &&
          "min-h-0 w-full rounded-none bg-transparent p-(--ds-space-1) shadow-none ring-0 focus-visible:outline-none placeholder:text-fg-muted"
        }
        value={text}
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={sending && !queue}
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
        {busy && onStop && !(queue && valid) ? (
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
            aria-label={reply?.send ?? (queue && sending ? "Queue message" : "Send message")}
            onClick={send}
          >
            {reply ? (
              <>
                <Send />
                {reply.send}
              </>
            ) : (
              <ArrowUp />
            )}
          </Button>
        )}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}
export { DropZone, EmojiPicker, EmojiReactionButton, ModelSelector, ChatAttachment, PromptSuggestion, PromptInput };
export type { Draft, Attachment };
