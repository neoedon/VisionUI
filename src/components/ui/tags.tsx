"use client";

import * as React from "react";
import { Check, Star } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { Badge, type Status } from "./badge";
import { Button, CloseButton } from "./button";
import { ToggleButton } from "./button-group";
import { useComponentClass } from "./component-defaults";
import { Description } from "./form";
import { RadioGroup } from "./radio";
import { RadioGroup as Radio } from "radix-ui";

type ChipProps = {
  label: string;
  status?: Status;
  icon?: React.ReactNode;
  disabled?: boolean;
  selected?: boolean;
  onSelectedChange?: (next: boolean) => void;
  onRemove?: () => void;
};
function Chip({ label, status, icon, disabled, selected, onSelectedChange, onRemove }: ChipProps) {
  const defaults = useComponentClass("Chip");
  return (
    <Badge
      data-slot="chip"
      status={selected ? "primary" : status}
      className={cn("h-auto min-w-0 shrink py-(--ds-space-1) whitespace-normal wrap-anywhere", defaults)}
      onKeyDown={(e) => {
        if (!disabled && onRemove && e.key === "Delete") {
          e.preventDefault();
          onRemove();
        }
      }}
    >
      {icon}
      {onSelectedChange ? (
        <ToggleButton size="xxsmall" disabled={disabled} pressed={selected} onPressedChange={onSelectedChange}>
          {selected && <Check />}
          {label}
        </ToggleButton>
      ) : (
        label
      )}
      {onRemove && <CloseButton size="xxsmall" aria-label={"Remove " + label} disabled={disabled} onClick={onRemove} />}
    </Badge>
  );
}

type Tag = { label: string; value: string; disabled?: boolean };
function TagGroup({
  label,
  items,
  value,
  defaultValue = [],
  onValueChange,
  onRemove,
  readOnly,
  emptyText = "No tags",
}: {
  label: string;
  items: readonly Tag[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  onRemove?: (key: string) => void;
  readOnly?: boolean;
  emptyText?: string;
}) {
  const defaults = useComponentClass("Tag group");
  const [selected, change] = useControlState(value, defaultValue, onValueChange);
  const ref = React.useRef<HTMLDivElement>(null);
  function remove(key: string, index: number) {
    if (selected.includes(key)) change(selected.filter((k) => k !== key));
    onRemove?.(key);
    requestAnimationFrame(() => {
      const group = ref.current;
      if (!group) return;
      const nodes = group.querySelectorAll<HTMLElement>("[data-slot=chip]");
      const target = [...Array.from(nodes).slice(index), ...Array.from(nodes).slice(0, index).reverse()].find((el) =>
        el.querySelector("button:enabled"),
      );
      (target?.querySelector<HTMLButtonElement>("button:enabled") ?? group).focus();
    });
  }
  return (
    <div
      data-slot="tag-group"
      role="group"
      aria-label={label}
      tabIndex={-1}
      ref={ref}
      className={cn("flex min-w-0 flex-wrap items-center gap-(--ds-space-2)", defaults)}
    >
      {items.map(({ value: key, label, disabled }, i) => (
        <Chip
          key={key}
          label={label}
          disabled={disabled}
          selected={selected.includes(key)}
          onSelectedChange={
            readOnly ? undefined : (next) => change(next ? [...selected, key] : selected.filter((k) => k !== key))
          }
          onRemove={onRemove && !readOnly ? () => remove(key, i) : undefined}
        />
      ))}
      {!items.length && <Description role="status">{emptyText}</Description>}
    </div>
  );
}

function Rating({
  label,
  count = 5,
  value,
  defaultValue = 0,
  onValueChange,
  disabled,
  readOnly,
}: {
  label: string;
  count?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const defaults = useComponentClass("Rating");
  const [n, change] = useControlState(value, defaultValue, onValueChange);
  const [preview, hover] = React.useState<number>();
  const options = Array.from({ length: count }, (_, i) => i + 1);
  const star = (i: number) => (
    <Star
      className={cn("size-(--ds-icon-size)", i <= (preview ?? n) ? "fill-current text-fg" : "text-fg-subtle")}
      aria-hidden
    />
  );
  if (readOnly)
    return (
      <span
        data-slot="rating"
        role="img"
        aria-label={label + " " + n + " of " + count}
        className={cn("inline-flex flex-wrap gap-(--ds-space-1)", defaults)}
      >
        {options.map((i) => (
          <React.Fragment key={i}>{star(i)}</React.Fragment>
        ))}
      </span>
    );
  return (
    <RadioGroup
      data-slot="rating"
      aria-label={label}
      value={String(n)}
      onValueChange={(v) => {
        hover(undefined);
        change(Number(v));
      }}
      disabled={disabled}
      orientation="horizontal"
      className={cn("flex flex-wrap gap-(--ds-space-1)", defaults)}
      onPointerLeave={() => hover(undefined)}
    >
      {options.map((i) => (
        <Radio.Item key={i} value={String(i)} asChild>
          <Button
            variant="neutral"
            mode="ghost"
            iconOnly
            type="button"
            size="xsmall"
            aria-label={i + " of " + count}
            onPointerEnter={(e) => {
              if (!disabled && e.pointerType === "mouse") hover(i);
            }}
          >
            {star(i)}
          </Button>
        </Radio.Item>
      ))}
    </RadioGroup>
  );
}

function Stepper({
  label,
  steps,
  value,
  defaultValue = 0,
  onValueChange,
  linear,
  vertical,
}: {
  label: string;
  steps: readonly string[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (step: number) => void;
  linear?: boolean;
  vertical?: boolean;
}) {
  const defaults = useComponentClass("Stepper");
  const [step, change] = useControlState(value, defaultValue, onValueChange);
  return (
    <ol
      data-slot="stepper"
      aria-label={label}
      className={cn("flex min-w-0 flex-wrap gap-(--ds-space-2)", vertical && "flex-col", defaults)}
    >
      {steps.map((text, i) => (
        <li key={i} className="min-w-0">
          <Button
            type="button"
            size="small"
            layout="row"
            variant="neutral"
            mode={step === i ? "outline" : "ghost"}
            aria-current={step === i ? "step" : undefined}
            disabled={linear && i > step + 1}
            onClick={() => change(i)}
          >
            {i < step ? <Check /> : i + 1} {text}
          </Button>
        </li>
      ))}
    </ol>
  );
}

export { Chip, TagGroup, Rating, Stepper };
export type { Tag };
