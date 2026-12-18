"use client";

import { ColorSwatch, swatchEdge } from "@/components/color-swatch";
import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { ChevronDownIcon } from "lucide-react";
import { converter, formatHex } from "culori";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Slider } from "./slider";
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

  const areaRef = React.useRef<HTMLDivElement>(null);
  const fromPointer = (e: React.PointerEvent) => {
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

  const hueColor = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return (
    <div data-slot="color-picker" className={cn("space-y-3", className)}>
      <div
        ref={areaRef}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
        onKeyDown={onKey}
        className={cn(focus, swatchEdge, "relative h-40 w-full cursor-crosshair touch-none rounded-concentric-3")}
        style={{
          backgroundColor: hueColor,
          backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
        }}
      >
        <span
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-control"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }}
        />
      </div>

      <Slider
        min={0}
        max={360}
        step={1}
        value={[hsv.h]}
        onValueChange={([h]) => emit({ ...hsv, h })}
        aria-label="Hue"
        trackImage="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
      />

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
  align?: React.ComponentProps<typeof PopoverPrimitive.Content>["align"];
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
    <PopoverPrimitive.Root onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger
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
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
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
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { ColorPicker, ColorField };
