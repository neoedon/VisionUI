"use client";

import * as React from "react";
import { Check, ChevronLeft, ChevronRight, File } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { useComponentClass } from "./component-defaults";
import { type Action, InlineSelect } from "./action-menu";
import { Badge } from "./badge";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { Card, CardContent } from "./card";
import { SearchField } from "./field-controls";
import { ListBox } from "./list-box";
import { Pagination, Disclosure } from "./navigation";
import { Separator } from "./separator";
import { EmptyState, Typography } from "./surface";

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
}: React.PropsWithChildren<{ label: string; onPress?: () => void; disabled?: boolean }>) {
  const defaults = useComponentClass("Pressable feedback");
  const [active, activate] = React.useState(false);
  const release = () => activate(false);
  return (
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
        if (e.button === 0) {
          e.currentTarget.setPointerCapture(e.pointerId);
          activate(true);
        }
      }}
      onLostPointerCapture={release}
      onPointerUp={release}
      onBlur={release}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") activate(true);
      }}
      onKeyUp={release}
      onClick={onPress}
      className={cn("p-(--ds-space-2) data-[pressing=true]:bg-selected", defaults)}
    >
      {children}
    </Button>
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
  ...choice
}: Choice & { pageSize?: number; searchable?: boolean }) {
  const defaults = useComponentClass("List view");
  const [query, filter] = React.useState("");
  const [page, goto] = React.useState(1);
  const rows = items.filter((d) =>
    (d.label + " " + (d.description ?? "")).toLowerCase().includes(query.toLowerCase().trim()),
  );
  const size = Math.max(1, Math.floor(pageSize)),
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
      <ListBox {...choice} items={rows.slice((selected - 1) * size, selected * size)} />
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
}: Pick<Action, "label" | "description" | "icon" | "disabled"> & {
  selected?: boolean;
  onSelect?: () => void;
}) {
  const defaults = useComponentClass("Item card");
  return (
    <Card data-slot="item-card" className={cn("grid min-w-0", selected && "bg-selected")}>
      <Button
        type="button"
        layout="row"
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
function ItemCardGroup({ label, value, defaultValue = "", onValueChange, items }: Choice) {
  const defaults = useComponentClass("Item card group");
  const [selected, pick] = useControlState(value, defaultValue, onValueChange);
  return (
    <div role="group" aria-label={label} data-slot="item-card-group" className="@container/cards min-w-0">
      <div className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3) @sm/cards:grid-cols-2", defaults)}>
        {items.map((it) => (
          <ItemCard key={it.value} {...it} selected={it.value === selected} onSelect={() => pick(it.value)} />
        ))}
      </div>
    </div>
  );
}

type Branch = { id: string; name: string; children?: readonly Branch[]; disabled?: boolean };
function FileTree({
  nodes,
  label = "Files",
  onValueChange,
  value,
  defaultValue = "",
  expanded = false,
}: {
  nodes: readonly Branch[];
  label?: string;
  expanded?: boolean;
} & Pick<Choice, "onValueChange" | "value" | "defaultValue">) {
  const defaults = useComponentClass("File tree");
  const [selected, pick] = useControlState(value, defaultValue, onValueChange);
  const branch = (children: readonly Branch[]): React.ReactNode => (
    <ul className={cn("grid min-w-0 gap-(--ds-space-1)", defaults)}>
      {children.map((node) => (
        <li key={node.id}>
          {node.children ? (
            <Disclosure label={node.name} disabled={node.disabled} defaultOpen={expanded}>
              {node.children.length ? branch(node.children) : <Typography variant="caption">Empty folder</Typography>}
            </Disclosure>
          ) : (
            <Button
              type="button"
              disabled={node.disabled}
              variant="neutral"
              mode={selected === node.id ? "soft" : "ghost"}
              layout="row"
              aria-pressed={selected === node.id}
              onClick={() => pick(node.id)}
            >
              <File />
              {node.name}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div data-slot="file-tree" role="group" aria-label={label}>
      {branch(nodes)}
    </div>
  );
}

function Carousel({
  label,
  slides,
  loop = false,
  value,
  defaultValue = 0,
  onValueChange,
}: {
  label: string;
  slides: readonly React.ReactNode[];
  loop?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (i: number) => void;
}) {
  const defaults = useComponentClass("Carousel");
  const [index, move] = useControlState(value, defaultValue, onValueChange);
  const down = React.useRef<number | null>(null);
  const count = slides.length;
  if (!count) return <EmptyState title={"No slides for " + label} />;
  const current = Math.max(0, Math.min(count - 1, index));
  const step = (delta: number) =>
    move(loop ? (current + delta + count) % count : Math.max(0, Math.min(count - 1, current + delta)));
  return (
    <div
      data-slot="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={current + 1 + " of " + count}
        tabIndex={0}
        className={cn("touch-pan-y rounded-lg", focus)}
        onKeyDown={(e) => {
          if (e.currentTarget !== e.target) return;
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onPointerDown={(e) => {
          down.current = e.clientX;
        }}
        onPointerCancel={() => {
          down.current = null;
        }}
        onPointerUp={(e) => {
          if (down.current === null) return;
          const dx = e.clientX - down.current;
          if (Math.abs(dx) > e.currentTarget.clientWidth / 6) step(dx < 0 ? 1 : -1);
          down.current = null;
        }}
      >
        {slides[current]}
      </div>
      <ButtonGroup aria-label="Slides" className="items-center justify-center">
        <Button
          type="button"
          size="small"
          variant="neutral"
          mode="outline"
          iconOnly
          aria-label="Previous slide"
          disabled={count < 2 || (!loop && !current)}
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
          disabled={count < 2 || (!loop && current === count - 1)}
          onClick={() => step(1)}
        >
          <ChevronRight />
        </Button>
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
  function move(id: string, stage: string) {
    const task = rows.find((row) => row.id === id);
    if (!task || task.stage === stage) return;
    set(rows.map((row) => (row.id === id ? { ...row, stage } : row)));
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
              {cards.map((row) => (
                <Card
                  key={row.id}
                  draggable
                  onDragEnd={() => highlight("")}
                  onDragStart={(e) => e.dataTransfer.setData("application/x-visionui-task", row.id)}
                >
                  <CardContent className="grid min-w-0 grid-cols-1 gap-(--ds-space-2)">
                    <Typography variant="label">{row.title}</Typography>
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
