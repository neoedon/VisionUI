"use client";

import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  File,
  FolderInput,
  Pause,
  Play,
  Maximize2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState, useHorizontalSwipe } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody } from "./dialog";
import { type Action, Dropdown, InlineSelect } from "./action-menu";
import { Progress } from "./misc";
import { Badge } from "./badge";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { Card, CardContent } from "./card";
import { SearchField } from "./field-controls";
import { ListBox } from "./list-box";
import { Pagination, Disclosure } from "./navigation";
import { Separator } from "./separator";
import { ActionBar, EmptyState, Typography } from "./surface";

type Choice = {
  label: string;
  items: readonly Action[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};

function Text({
  children,
  selectable = true,
  variant = "body",
  limit,
}: {
  children: string;
  selectable?: boolean;
  variant?: React.ComponentProps<typeof Typography>["variant"];
  limit?: number;
}) {
  const defaults = useComponentClass("Text");
  const [expanded, toggle] = React.useState(false);
  const chars = Array.from(children),
    fold = limit !== undefined && limit > 0 && chars.length > limit;
  return (
    <div
      data-slot="text"
      className={cn(
        "grid min-w-0 justify-items-start gap-(--ds-space-1) whitespace-pre-wrap",
        selectable ? "select-text" : "select-none",
        defaults,
      )}
    >
      <Typography variant={variant}>{fold && !expanded ? chars.slice(0, limit).join("") + "…" : children}</Typography>
      {fold && (
        <Button
          size="small"
          type="button"
          variant="neutral"
          mode="ghost"
          aria-expanded={expanded}
          onClick={() => toggle((v) => !v)}
        >
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </div>
  );
}

function PressableFeedback({
  children,
  onPress,
  disabled = false,
  label,
  holdDuration,
  onProgress,
  resetOnRelease = true,
}: React.PropsWithChildren<{
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  holdDuration?: number;
  onProgress?: (percent: number) => void;
  resetOnRelease?: boolean;
}>) {
  const defaults = useComponentClass("Pressable feedback");
  const [active, activate] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const pressing = React.useRef(false);
  const duration = holdDuration && Number.isFinite(holdDuration) && holdDuration > 0 ? holdDuration : 0;
  function begin() {
    if (disabled || pressing.current) return;
    pressing.current = true;
    activate(true);
    if (duration) {
      setProgress(0);
      onProgress?.(0);
    }
  }
  function release() {
    if (!pressing.current) return;
    pressing.current = false;
    activate(false);
    if (duration && resetOnRelease) {
      setProgress(0);
      onProgress?.(0);
    }
  }
  const cancel = React.useEffectEvent(release);
  const report = React.useEffectEvent((percent: number) => {
    setProgress(percent);
    onProgress?.(percent);
    if (percent === 100) onPress?.();
  });
  React.useEffect(() => {
    if (!active) return;
    if (disabled) {
      const frame = requestAnimationFrame(() => cancel());
      return () => cancelAnimationFrame(frame);
    }
    const blur = () => cancel();
    window.addEventListener("blur", blur);
    let frame: number;
    if (duration) {
      const start = performance.now();
      const tick = (time: number) => {
        if (!pressing.current) return;
        const percent = Math.min(100, Math.max(0, Math.floor(((time - start) * 100) / duration)));
        report(percent);
        if (percent < 100) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      window.removeEventListener("blur", blur);
      cancelAnimationFrame(frame);
    };
  }, [active, duration, disabled]);
  const trigger = (
    <Button
      type="button"
      variant="neutral"
      mode="ghost"
      layout="content"
      disabled={disabled}
      aria-label={label}
      data-slot="pressable-feedback"
      data-pressing={!disabled && active}
      onPointerDown={(e) => {
        if (e.button === 0 && e.isPrimary) {
          e.currentTarget.setPointerCapture(e.pointerId);
          begin();
        }
      }}
      onPointerMove={(e) => {
        if (!duration || !pressing.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
          release();
      }}
      onLostPointerCapture={release}
      onPointerCancel={release}
      onPointerUp={release}
      onBlur={release}
      onKeyDown={(e) => {
        if (e.key === "Escape") release();
        if (e.key === " " || e.key === "Enter") {
          if (duration) e.preventDefault();
          if (!e.repeat) begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") release();
      }}
      onClick={duration ? undefined : onPress}
      className={cn("p-(--ds-space-2) data-[pressing=true]:bg-selected", defaults)}
    >
      {children}
    </Button>
  );
  return duration ? (
    <div className="grid min-w-0 gap-(--ds-space-2)">
      {trigger}
      <Progress aria-label={label + " progress"} value={progress} />
    </div>
  ) : (
    trigger
  );
}

function Menu({
  label,
  items,
  onAction,
}: {
  label: string;
  items: readonly Action[];
  onAction?: (key: string) => void;
}) {
  const defaults = useComponentClass("Menu");
  const [current, set] = React.useState("");
  const valid = items.filter((item) => !item.disabled);
  const active = valid.find((a) => a.value === current) ?? valid[0];
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  return (
    <div
      data-slot="menu"
      role="menu"
      aria-label={label}
      className={cn("grid min-w-0 gap-(--ds-space-1)", defaults)}
      onKeyDown={(e) => {
        const i = valid.indexOf(active);
        const choices: Record<string, number> = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: valid.length - 1 };
        if (!valid.length || !Object.hasOwn(choices, e.key)) return;
        e.preventDefault();
        refs.current.get(valid[(choices[e.key] + valid.length) % valid.length].value)?.focus();
      }}
    >
      {items.map((item) => (
        <Button
          key={item.value}
          variant="neutral"
          mode="ghost"
          type="button"
          layout="row"
          role="menuitem"
          disabled={item.disabled}
          tabIndex={active === item ? 0 : -1}
          ref={(el) => {
            if (el) refs.current.set(item.value, el);
            else refs.current.delete(item.value);
          }}
          onFocus={() => set(item.value)}
          onClick={() => onAction?.(item.value)}
        >
          {item.icon}
          {item.label}
        </Button>
      ))}
    </div>
  );
}

function ListGroup({
  title,
  children,
  dividers = true,
}: React.PropsWithChildren<{ title: string; dividers?: boolean }>) {
  const defaults = useComponentClass("List group");
  return (
    <div
      className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}
      role="group"
      aria-label={title}
      data-slot="list-group"
    >
      <Typography variant="label">{title}</Typography>
      {React.Children.toArray(children).map((child, i) => (
        <React.Fragment key={React.isValidElement(child) ? child.key : i}>
          {!!i && dividers && <Separator />}
          {child}
        </React.Fragment>
      ))}
    </div>
  );
}

function ListView({
  items,
  pageSize = 5,
  searchable = true,
  multiple,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  selectionActions,
  virtualized,
  ...choice
}: Choice & {
  pageSize?: number;
  searchable?: boolean;
  multiple?: boolean;
  virtualized?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  selectionActions?: React.ReactNode;
}) {
  const [selection, select] = useControlState(selectedKeys, defaultSelectedKeys, onSelectionChange);
  const defaults = useComponentClass("List view");
  const [query, filter] = React.useState("");
  const [page, goto] = React.useState(1);
  const rows = items.filter((d) =>
    (d.label + " " + (d.description ?? "")).toLowerCase().includes(query.toLowerCase().trim()),
  );
  const size = virtualized ? Math.max(1, rows.length) : Math.max(1, Math.floor(pageSize)),
    pages = Math.ceil(rows.length / size);
  const selected = Math.max(1, Math.min(pages, page));
  return (
    <div data-slot="list-view" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
      {searchable && (
        <SearchField
          aria-label={"Search " + choice.label}
          placeholder={"Search " + choice.label}
          value={query}
          onValueChange={(v) => {
            filter(v);
            goto(1);
          }}
        />
      )}
      {multiple ? (
        <>
          <ActionBar label={choice.label + " selection"} count={selection.length} onClear={() => select([])}>
            {selectionActions}
          </ActionBar>
          <ListBox
            virtualized={virtualized}
            label={choice.label}
            items={rows.slice((selected - 1) * size, selected * size)}
            multiple
            value={selection}
            onValueChange={select}
          />
        </>
      ) : (
        <ListBox virtualized={virtualized} {...choice} items={rows.slice((selected - 1) * size, selected * size)} />
      )}
      {pages > 1 && (
        <Pagination label={choice.label + " pages"} compact value={selected} total={pages} onValueChange={goto} />
      )}
    </div>
  );
}

function ItemCard({
  label,
  description,
  icon,
  selected,
  disabled,
  onSelect,
  action,
  children,
}: Pick<Action, "label" | "description" | "icon" | "disabled"> & {
  selected?: boolean;
  action?: React.ReactNode;
  children?: React.ReactNode;
  onSelect?: () => void;
}) {
  const defaults = useComponentClass("Item card");
  if (action || children)
    return (
      <Card data-slot="item-card">
        <CardContent className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
          <div className="flex min-w-0 flex-wrap items-center gap-(--ds-space-2)">
            {icon}
            <div className="min-w-0 flex-1 wrap-anywhere">
              <Typography variant="label">{label}</Typography>
              {description && <Typography variant="caption">{description}</Typography>}
            </div>
            {action}
          </div>
          {children}
        </CardContent>
      </Card>
    );
  return (
    <Card data-slot="item-card" className={cn("grid min-w-0 rounded-lg", selected && "bg-selected")}>
      <Button
        type="button"
        layout="row"
        className="rounded-[inherit]"
        mode="ghost"
        variant="neutral"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onSelect}
      >
        <span className={cn("flex min-w-0 flex-1 items-center gap-(--ds-space-2)", defaults)}>
          {icon}
          <span className="grid min-w-0 flex-1 gap-(--ds-space-1)">
            <Typography variant="label">{label}</Typography>
            {description && (
              <Typography as="span" variant="caption">
                {description}
              </Typography>
            )}
          </span>
          {selected && <Check aria-hidden />}
        </span>
      </Button>
    </Card>
  );
}
function ItemCardGroup({
  label,
  value,
  defaultValue = "",
  onValueChange,
  items,
  title,
  description,
  layout = "grid",
  renderAction,
  multiple,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
}: Choice & {
  renderAction?: (item: Action) => React.ReactNode;
  multiple?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  title?: string;
  description?: string;
  layout?: "list" | "grid" | "three-columns";
}) {
  const defaults = useComponentClass("Item card group");
  const [selection, select] = useControlState(selectedKeys, defaultSelectedKeys, onSelectionChange);
  const [selected, pick] = useControlState(value, defaultValue, onValueChange);
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="item-card-group"
      className={cn("@container/cards grid min-w-0 gap-(--ds-space-3)", defaults)}
    >
      {(title || description) && (
        <div className="grid min-w-0 gap-(--ds-space-1)">
          {title && <Typography variant="label">{title}</Typography>}
          {description && <Typography variant="caption">{description}</Typography>}
        </div>
      )}
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-(--ds-space-3)",
          layout !== "list" && "@sm/cards:grid-cols-2",
          layout === "three-columns" && "@xl/cards:grid-cols-3",
          defaults,
        )}
      >
        {items.map((it) => (
          <ItemCard
            key={it.value}
            {...it}
            action={renderAction?.(it)}
            selected={multiple ? selection.includes(it.value) : it.value === selected}
            onSelect={() =>
              multiple
                ? select(
                    selection.includes(it.value) ? selection.filter((k) => k !== it.value) : [...selection, it.value],
                  )
                : pick(it.value)
            }
          />
        ))}
      </div>
    </div>
  );
}

type Branch = { id: string; name: string; icon?: React.ReactNode; children?: readonly Branch[]; disabled?: boolean };
function FileTree({
  nodes,
  label = "Files",
  onValueChange,
  value,
  defaultValue = "",
  expanded = false,
  multiple,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  onNodesChange,
  expandedKeys,
  onExpandedChange,
  renderIndicator,
}: {
  nodes: readonly Branch[];
  label?: string;
  expanded?: boolean;
  multiple?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (ids: string[]) => void;
  expandedKeys?: string[];
  onExpandedChange?: (ids: string[]) => void;
  onNodesChange?: (nodes: Branch[]) => void;
  renderIndicator?: (node: Branch, selected: boolean) => React.ReactNode;
} & Pick<Choice, "onValueChange" | "value" | "defaultValue">) {
  const defaults = useComponentClass("File tree");
  const [selected, pick] = useControlState(value, defaultValue, onValueChange);
  const [selection, select] = useControlState(selectedKeys, defaultSelectedKeys, onSelectionChange);
  const folders: Branch[] = [];
  const parents = new Map<string, string>();
  const byId = new Map<string, Branch>();
  function index(list: readonly Branch[], parent = "") {
    for (const node of list) {
      byId.set(node.id, node);
      parents.set(node.id, parent);
      if (node.children) {
        folders.push(node);
        index(node.children, node.id);
      }
    }
  }
  index(nodes);
  const [opened, open] = useControlState(expandedKeys, expanded ? folders.map((f) => f.id) : [], onExpandedChange);
  const [moving, move] = React.useState<string[]>([]);
  const [target, over] = React.useState<string | null>(null);
  const [message, announce] = React.useState("");
  function movable(id: string) {
    return (multiple && selection.includes(id) ? selection : [id]).filter((x) => {
      if (!byId.has(x)) return false;
      for (let key = x; key; key = parents.get(key) ?? "") if (byId.get(key)?.disabled) return false;
      return true;
    });
  }
  function accepts(ids: string[], dest: string) {
    if (!ids.length || (dest && !byId.get(dest)?.children)) return false;
    for (let id = dest; id; id = parents.get(id) ?? "") if (ids.includes(id) || byId.get(id)?.disabled) return false;
    return ids.some((id) => parents.get(id) !== dest);
  }
  function transfer(ids: string[], dest: string) {
    if (!onNodesChange || !accepts(ids, dest)) return;
    const taken: Branch[] = [];
    function remove(list: readonly Branch[]): Branch[] {
      return list.flatMap((node) => {
        if (ids.includes(node.id)) {
          taken.push(node);
          return [];
        }
        return [node.children ? { ...node, children: remove(node.children) } : node];
      });
    }
    function insert(list: readonly Branch[]): Branch[] {
      return list.map((n) =>
        !n.children ? n : { ...n, children: n.id === dest ? [...n.children, ...taken] : insert(n.children) },
      );
    }
    const rest = remove(nodes);
    onNodesChange(dest ? insert(rest) : [...rest, ...taken]);
    if (dest && !opened.includes(dest)) open([...opened, dest]);
    announce("Moved " + taken.length + " to " + (byId.get(dest)?.name ?? label));
    move([]);
    over(null);
  }
  const drop = (id: string) => ({
    onDragOver: (e: React.DragEvent) => {
      e.stopPropagation();
      if (accepts(moving, id)) {
        e.preventDefault();
        over(id);
      } else over(null);
    },
    onDrop: (e: React.DragEvent) => {
      e.stopPropagation();
      e.preventDefault();
      transfer(moving, id);
    },
  });
  const branch = (children: readonly Branch[], parentLocked = false): React.ReactNode => (
    <ul className={cn("grid min-w-0 gap-(--ds-space-1)", defaults)}>
      {children.map((node) => {
        const checked = multiple ? selection.includes(node.id) : selected === node.id;
        const locked = parentLocked || node.disabled;
        const keys = movable(node.id);
        const choices = onNodesChange
          ? [{ id: "", name: label }, ...folders]
              .filter((f) => accepts(keys, f.id))
              .map((f) => ({ value: f.id, label: f.name }))
          : [];
        const file = (
          <Button
            type="button"
            disabled={locked}
            variant="neutral"
            mode={checked ? "soft" : "ghost"}
            layout="row"
            aria-pressed={checked}
            onClick={() => {
              if (multiple) select(checked ? selection.filter((x) => x !== node.id) : [...selection, node.id]);
              else pick(node.id);
            }}
          >
            {node.icon ?? <File />}
            {node.name}
            {renderIndicator ? renderIndicator(node, checked) : multiple && checked && <Check />}
          </Button>
        );
        return (
          <li
            key={node.id}
            data-node={node.id}
            className={cn("min-w-0 rounded-lg", target === node.id && "bg-selected")}
            {...(node.children ? drop(node.id) : {})}
          >
            <div className="flex min-w-0 items-start gap-(--ds-space-1)">
              <div
                className="min-w-0 flex-1"
                draggable={!!onNodesChange && !locked}
                onDragStart={(e) => {
                  e.stopPropagation();
                  e.dataTransfer.setData("text/plain", node.name);
                  move(keys);
                }}
                onDragEnd={() => {
                  move([]);
                  over(null);
                }}
              >
                {node.children ? (
                  <Disclosure
                    label={node.name}
                    disabled={locked}
                    open={opened.includes(node.id)}
                    onOpenChange={(v) => open(v ? [...opened, node.id] : opened.filter((k) => k !== node.id))}
                  >
                    {node.children.length ? (
                      branch(node.children, locked)
                    ) : (
                      <Typography variant="caption">Empty folder</Typography>
                    )}
                  </Disclosure>
                ) : (
                  file
                )}
              </div>
              {!!choices.length && !locked && (
                <Dropdown label={"Move " + node.name} items={choices} onAction={(dest) => transfer(keys, dest)}>
                  <Button type="button" size="small" variant="neutral" mode="ghost" iconOnly>
                    <FolderInput />
                  </Button>
                </Dropdown>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div
      data-slot="file-tree"
      role="group"
      aria-label={label}
      className="min-w-0"
      onKeyDown={(e) => {
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) || !e.currentTarget.contains(e.target as Node))
          return;
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled:not([aria-haspopup])"),
        ).filter((el) => el.getClientRects().length > 0);
        const index = buttons.indexOf(e.target as HTMLButtonElement);
        if (index < 0) return;
        e.preventDefault();
        e.stopPropagation();
        buttons[
          e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : index + (e.key === "ArrowDown" ? 1 : -1)
        ]?.focus();
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) over(null);
      }}
    >
      {onNodesChange && (
        <div {...drop("")} className={cn("rounded-lg p-(--ds-space-2)", target === "" && "bg-selected")}>
          <Typography variant="label">{label}</Typography>
        </div>
      )}
      {branch(nodes)}
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
}

export type CarouselAPI = {
  next: () => void;
  previous: () => void;
  goTo: (index: number) => void;
  play: () => void;
  pause: () => void;
  index: number;
};
function Carousel({
  label,
  slides,
  loop = false,
  autoPlay,
  perView = 1,
  modal,
  apiRef,
  value,
  defaultValue = 0,
  onValueChange,
}: {
  label: string;
  slides: readonly React.ReactNode[];
  loop?: boolean;
  autoPlay?: number;
  perView?: number;
  modal?: boolean;
  apiRef?: React.Ref<CarouselAPI>;
  value?: number;
  defaultValue?: number;
  onValueChange?: (i: number) => void;
}) {
  const defaults = useComponentClass("Carousel");
  const [index, move] = useControlState(value, defaultValue, onValueChange);
  const count = slides.length;
  const visible = Math.max(1, Math.min(count, Math.floor(perView) || 1));
  const last = Math.max(0, loop && visible < count ? count - 1 : count - visible);
  const current = Math.max(0, Math.min(last, index));
  const [playing, play] = React.useState(!!autoPlay);
  const [paused, pause] = React.useState(false);
  const [open, expand] = React.useState(false);
  const [focused, setFocus] = React.useState(false);
  const step = (delta: number) => {
    if (count > visible) move(loop ? (current + delta + count) % count : Math.max(0, Math.min(last, current + delta)));
  };
  const swipe = useHorizontalSwipe(step, { disabled: count <= visible });
  React.useImperativeHandle(apiRef, () => ({
    next: () => step(1),
    previous: () => step(-1),
    index: current,
    goTo: (position: number) => {
      if (Number.isInteger(position) && count) move(Math.max(0, Math.min(last, position)));
    },
    play: () => {
      if (!loop && current === last) move(0);
      play(true);
    },
    pause: () => play(false),
  }));
  React.useEffect(() => {
    if (
      !autoPlay ||
      autoPlay <= 0 ||
      !playing ||
      paused ||
      open ||
      focused ||
      visible >= count ||
      (!loop && current === last)
    )
      return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => move((current + 1) % count), autoPlay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [autoPlay, playing, paused, open, focused, current, loop, count, last, move, visible]);
  if (!count) return <EmptyState title={"No slides for " + label} />;
  return (
    <div
      data-slot="carousel"
      role="region"
      aria-roledescription="carousel"
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
      aria-label={label}
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={current + 1 + " of " + count}
        tabIndex={0}
        className={cn("flex min-w-0 touch-pan-y gap-(--ds-space-2) rounded-lg", focus)}
        onKeyDown={(e) => {
          if (e.currentTarget !== e.target) return;
          if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            move(e.key === "Home" ? 0 : last);
          }
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            step((e.key === "ArrowRight") !== rtl ? 1 : -1);
          }
        }}
        {...swipe}
      >
        {Array.from({ length: visible }, (_, i) => (
          <div className="min-w-0 flex-1" key={(current + i) % count}>
            {slides[(current + i) % count]}
          </div>
        ))}
      </div>
      <ButtonGroup aria-label="Slides" className="flex-wrap items-center justify-center">
        <Button
          type="button"
          size="small"
          variant="neutral"
          mode="outline"
          iconOnly
          aria-label="Previous slide"
          disabled={count <= visible || (!loop && !current)}
          onClick={() => step(-1)}
        >
          <ChevronLeft />
        </Button>
        <Typography as="span" variant="caption" aria-live="polite">
          {current + 1} / {count}
        </Typography>
        <Button
          type="button"
          size="small"
          variant="neutral"
          mode="outline"
          iconOnly
          aria-label="Next slide"
          disabled={count <= visible || (!loop && current === last)}
          onClick={() => step(1)}
        >
          <ChevronRight />
        </Button>
        {!!autoPlay && visible < count && (
          <Button
            type="button"
            size="small"
            variant="neutral"
            mode="outline"
            iconOnly
            aria-label={playing ? "Pause slides" : "Play slides"}
            onClick={() => {
              if (!loop && current === last) move(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
        )}
        {modal && (
          <Dialog open={open} onOpenChange={expand}>
            <DialogTrigger asChild>
              <Button type="button" size="small" variant="neutral" mode="outline" iconOnly aria-label="Expand slides">
                <Maximize2 />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader title={label} description="Browse slides with the arrow keys." />
              <DialogBody>
                <Carousel label={label} slides={slides} loop={loop} value={current} onValueChange={move} />
              </DialogBody>
            </DialogContent>
          </Dialog>
        )}
      </ButtonGroup>
    </div>
  );
}

type Task = { id: string; title: string; stage: string; note?: string };
function Kanban({
  stages,
  tasks,
  defaultTasks = [],
  onTasksChange,
  label = "Board",
}: {
  label?: string;
  stages: readonly string[];
  tasks?: Task[];
  defaultTasks?: Task[];
  onTasksChange?: (tasks: Task[]) => void;
}) {
  const defaults = useComponentClass("Kanban");
  const [rows, set] = useControlState(tasks, defaultTasks, onTasksChange);
  const [over, highlight] = React.useState("");
  const [message, announce] = React.useState("");
  function move(id: string, stage: string, target?: string) {
    const task = rows.find((row) => row.id === id);
    if (!task || target === id || !stages.includes(stage)) return;
    const next = rows.filter((r) => r.id !== id);
    const at = target ? rows.findIndex((r) => r.id === target) : next.length;
    next.splice(at, 0, { ...task, stage });
    set(next);
    announce(task.title + " moved to " + stage);
  }
  return (
    <div data-slot="kanban" role="group" aria-label={label} className="@container/board min-w-0">
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-(--ds-space-3) @xl/board:grid-cols-2 @3xl/board:grid-cols-3",
          defaults,
        )}
      >
        {stages.map((stage) => {
          const cards = rows.filter((row) => row.stage === stage);
          return (
            <section
              key={stage}
              aria-label={stage}
              onDragOver={(e) => {
                e.preventDefault();
                highlight(stage);
              }}
              onDragLeave={(e) => {
                if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) highlight("");
              }}
              onDrop={(e) => {
                e.preventDefault();
                move(e.dataTransfer.getData("application/x-visionui-task"), stage);
                highlight("");
              }}
              className={cn(
                "grid min-w-0 content-start gap-(--ds-space-3) rounded-xl p-(--ds-space-3)",
                over === stage ? "bg-selected" : "bg-subtle",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
                <Typography variant="label">{stage}</Typography>
                <Badge>{cards.length}</Badge>
              </div>
              {cards.map((row, index) => (
                <Card
                  key={row.id}
                  draggable
                  onDrop={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    move(e.dataTransfer.getData("application/x-visionui-task"), stage, row.id);
                    highlight("");
                  }}
                  onDragEnd={() => highlight("")}
                  onDragStart={(e) => e.dataTransfer.setData("application/x-visionui-task", row.id)}
                >
                  <CardContent className="grid min-w-0 grid-cols-1 gap-(--ds-space-2)">
                    <Typography variant="label">{row.title}</Typography>
                    {cards.length > 1 && (
                      <ButtonGroup aria-label={"Order " + row.title}>
                        <Button
                          type="button"
                          iconOnly
                          size="small"
                          mode="ghost"
                          variant="neutral"
                          disabled={!index}
                          aria-label={"Move up " + row.title}
                          onClick={() => move(row.id, stage, cards[index - 1].id)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          iconOnly
                          size="small"
                          mode="ghost"
                          variant="neutral"
                          disabled={index === cards.length - 1}
                          aria-label={"Move down " + row.title}
                          onClick={() => move(row.id, stage, cards[index + 1].id)}
                        >
                          <ArrowDown />
                        </Button>
                      </ButtonGroup>
                    )}
                    {row.note && <Typography variant="caption">{row.note}</Typography>}
                    <InlineSelect
                      label={"Move " + row.title}
                      items={stages.map((label) => ({ label, value: label }))}
                      value={stage}
                      onValueChange={(v) => move(row.id, v)}
                    />
                  </CardContent>
                </Card>
              ))}
              {!cards.length && <Typography variant="caption">No tasks</Typography>}
            </section>
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
}

export { Text, PressableFeedback, Menu, ListGroup, ListView, ItemCard, ItemCardGroup, FileTree, Carousel, Kanban };
export type { Task, Choice, Branch };
