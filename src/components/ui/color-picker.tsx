"use client";

import { ColorSwatch, swatchEdge } from "./color-swatch";
import * as React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { useControlState } from "@/lib/control-state";
import { ChevronDownIcon } from "lucide-react";
import { converter, formatHex } from "culori";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Slider } from "./slider";
import { Button } from "./button";
import { Input } from "./input";
import { menuContentStyles, menuTriggerStyles } from "./select";

type Hsv = { h: number; s: number; v: number };

const toHsvColor = converter("hsv");
const hexToHsv = (hex: string): Hsv => {
  const c = toHsvColor(hex);
  return { h: c?.h ?? 0, s: c?.s ?? 0, v: c?.v ?? 0 };
};
const hsvToHex = ({ h, s, v }: Hsv) => formatHex({ mode: "hsv", h, s, v }).toUpperCase();
const clamp = (n: number) => Math.min(1, Math.max(0, n));

type PlaneProps = {
  value?: Hsv; defaultValue?: Hsv; onValueChange?: (next: Hsv) => void;
  className?: string; disabled?: boolean;
};
const origin = { h: 0, s: 0, v: 1 };

function ColorArea({ value, defaultValue = origin, onValueChange, label = "Saturation and brightness", disabled, className }: PlaneProps & { label?: string }) {
  const defaults = useComponentClass("Color area");
  const [hsv, emit] = useControlState(value, defaultValue, onValueChange);
  const areaRef = React.useRef<HTMLDivElement>(null);
  const fromPointer = (e: React.PointerEvent) => {
    if (disabled) return;
    const rect = areaRef.current!.getBoundingClientRect();
    emit({ ...hsv, s: clamp((e.clientX - rect.left) / rect.width), v: clamp(1 - (e.clientY - rect.top) / rect.height) });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!d) return;
    e.preventDefault();
    emit({ ...hsv, s: clamp(hsv.s + d[0]), v: clamp(hsv.v + d[1]) });
  };

  const hueColor = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  return (
    <div
      ref={areaRef}
      data-slot="color-area"
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={label}
      aria-valuenow={Math.round(hsv.s * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
      onPointerDown={(e) => {
        if (disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
      onKeyDown={disabled ? undefined : onKey}
      className={cn(focus, swatchEdge, "relative h-40 w-full cursor-crosshair touch-none rounded-lg", disabled && "pointer-events-none opacity-60", defaults, className)}
      style={{
        backgroundColor: hueColor,
        backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
    >
      <span
        className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-control"
        style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hsvToHex(hsv) }}
      />
    </div>
  );
}

function ColorSlider({ value, defaultValue = origin, onValueChange, disabled, channel = "h", className }: PlaneProps & { channel?: keyof Hsv }) {
  const defaults = useComponentClass("Color slider");
  const [hsv, emit] = useControlState(value, defaultValue, onValueChange);
  const names = { h: "Hue", s: "Saturation", v: "Brightness" };
  const current = channel === "h" ? hsv.h : hsv[channel] * 100;
  const edge = (n: number) => hsvToHex({ ...hsv, [channel]: n });
  const ramp = "linear-gradient(to right, " + edge(0) + ", " + edge(1) + ")";
  return (
    <div data-slot="color-slider" className={cn("min-w-0", className, defaults)}>
      <Slider
        min={0}
        max={channel === "h" ? 360 : 100}
        step={1}
        value={[Math.round(current)]} disabled={disabled}
        onValueChange={([n]) => emit({ ...hsv, [channel]: channel === "h" ? n : n / 100 })}
        aria-label={names[channel]}
        trackImage={channel === "h" ? "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" : ramp}
      />
    </div>
  );
}

type PickerProps = { value: string; onChange: (hex: string) => void; className?: string };

function ColorPicker(props: PickerProps) {
  const defaults = useComponentClass("Color picker");
  return (
    <div className={cn("rounded-parent-2xl bg-floating p-(--ds-space-3) shadow-menu", defaults)}>
      <PickerControls {...props} />
    </div>
  );
}

/**
 * Saturation/brightness area + hue slider + hex field.
 * Keeps HSV internally so the hue doesn't reset when you drag into grey.
 */
function PickerControls({ value, onChange, className }: PickerProps) {
  const [hsv, setHsv] = React.useState(() => hexToHsv(value));
  const [synced, setSynced] = React.useState(value);
  if (value !== synced) {
    setSynced(value);
    if (hsvToHex(hsv) !== value.toUpperCase()) setHsv(hexToHsv(value));
  }

  const emit = (next: Hsv) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setSynced(hex);
    onChange(hex);
  };

  const [draft, setDraft] = React.useState(value);
  const [draftFor, setDraftFor] = React.useState(value);
  if (draftFor !== value) {
    setDraftFor(value);
    setDraft(value);
  }
  const commitDraft = () => {
    const hex = draft.startsWith("#") ? draft : `#${draft}`;
    if (/^#[0-9a-f]{6}$/i.test(hex)) emit(hexToHsv(hex.toUpperCase()));
    else setDraft(value);
  };

  return (
    <div data-slot="color-picker" className={cn("space-y-3", className)}>
      <ColorArea value={hsv} onValueChange={emit} className="rounded-concentric-3" />
      <ColorSlider value={hsv} onValueChange={emit} />

      <Input
        size="small"
        wrapperClassName="rounded-concentric-3"
        leading={<ColorSwatch value={value} className="size-4 rounded-xs" />}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => e.key === "Enter" && commitDraft()}
        aria-label="Hex color"
        spellCheck={false}
        className="uppercase"
      />
    </div>
  );
}

/** A select-like field showing the swatch + hex; the picker opens in a popover. */
function ColorField({ value, onChange, className, contentClassName, align = "start", "aria-label": ariaLabel = "Color" }: {
  value: string;
  onChange: (hex: string) => void;
  className?: string;
  contentClassName?: string;
  align?: React.ComponentProps<typeof PopoverContent>["align"];
  "aria-label"?: string;
}) {
  const defaults = useComponentClass("Color field");
  const picker = useComponentClass("Color picker");
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [collisionPadding, setCollisionPadding] = React.useState<number>();

  function handleOpenChange(open: boolean) {
    if (!open || !trigger.current) return;
    // Radix needs pixels. Use the field's current inset to keep the menu edge visible.
    setCollisionPadding(parseFloat(getComputedStyle(trigger.current).paddingInlineEnd));
  }

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" variant="neutral" mode="ghost"
        ref={trigger}
        data-slot="color-field"
        aria-label={ariaLabel}
        className={cn(
          menuTriggerStyles,
          "group flex h-(--ds-size-control) w-full min-w-0 items-center gap-2 rounded-md pr-3 pl-2 text-left transition duration-(--ds-duration-fast) ease-out",
          focus,
          "data-[state=open]:shadow-focus",
          className,
          defaults,
        )}
      >
        <ColorSwatch value={value} className="size-(--ds-icon-size) rounded-xs" />
        <span className="min-w-0 flex-1 truncate font-mono text-body-xs text-fg uppercase">{value}</span>
        <ChevronDownIcon className="size-(--ds-icon-size) shrink-0 text-fg-muted transition duration-(--ds-duration-fast) [stroke-width:var(--ds-icon-stroke)] group-data-[state=open]:rotate-180" />
        </Button>
      </PopoverTrigger>
        <PopoverContent
          side="bottom"
          align={align}
          sideOffset={8}
          collisionPadding={collisionPadding}
          className={cn(
            menuContentStyles,
            // Leave room for the thumb at the edges of the color area.
            "w-64 min-w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) p-3 outline-none",
            contentClassName,
            picker,
          )}
        >
          <PickerControls value={value} onChange={onChange} />
        </PopoverContent>
    </Popover>
  );
}

export { ColorPicker, ColorField, ColorArea, ColorSlider };
export type { Hsv };
