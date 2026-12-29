"use client";

import * as React from "react";
import { ArrowLeftRight, Check, ChevronRight, Plus } from "lucide-react";
import { useControlState, useHorizontalSwipe } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { AppleIcon, GithubIcon, GoogleIcon } from "./brand-icons";
import { ButtonGroup } from "./button-group";
import { Card, CardContent } from "./card";
import { Slider } from "./slider";
import { Spinner } from "./loading";
import { Progress } from "./misc";
import { Tabs, SegmentedList, SegmentedTrigger, TabsContent } from "./tabs";
import { Typography } from "./surface";
import { FieldError } from "./form";

type Binary = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (next: boolean) => void };
function Fab({
  label,
  icon,
  actions,
  onClick,
  disabled,
}: {
  label: string;
  icon?: React.ReactNode;
  actions?: { label: string; onSelect: () => void }[];
  onClick?: () => void;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Fab");
  const [open, show] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  function dismiss() {
    show(false);
    trigger.current?.focus();
  }
  return (
    <div
      data-slot="fab"
      className={cn("sticky bottom-0 z-10 grid min-w-0 justify-items-end gap-(--ds-space-2)", defaults)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          dismiss();
        }
      }}
    >
      <Button
        type="button"
        iconOnly
        aria-label={label}
        aria-expanded={actions?.length ? open : undefined}
        disabled={disabled}
        ref={trigger}
        onClick={() => (actions?.length ? show(!open) : onClick?.())}
        tooltip={label}
      >
        {icon ?? <Plus className={cn("transition-transform motion-reduce:transition-none", open && "rotate-45")} />}
      </Button>
      {!disabled &&
        open &&
        actions?.map((item) => (
          <Button
            type="button"
            key={item.label}
            variant="neutral"
            mode="raised"
            size="small"
            onClick={() => {
              dismiss();
              item.onSelect();
            }}
          >
            {item.label}
          </Button>
        ))}
    </div>
  );
}

function MorphButton({
  closedLabel,
  openLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
}: Binary & {
  closedLabel: string;
  openLabel: string;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Morph button");
  const [active, set] = useControlState(open, defaultOpen, onOpenChange);
  return (
    <Button
      type="button"
      variant={active ? "neutral" : "primary"}
      mode={active ? "outline" : "solid"}
      disabled={disabled}
      aria-pressed={active}
      onClick={() => set(!active)}
    >
      {active ? <Check /> : <Plus />}
      <span data-slot="morph-button" key={String(active)} className={cn("motion-safe:animate-in", defaults)}>
        {active ? openLabel : closedLabel}
      </span>
    </Button>
  );
}

function ProgressButton({
  label,
  busy,
  value,
  onClick,
  disabled,
}: {
  label: string;
  busy?: boolean;
  value?: number;
  onClick: () => void;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Progress button");
  return (
    <div data-slot="progress-button" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <Button type="button" disabled={disabled || busy} aria-busy={busy} onClick={onClick}>
        {busy && <Spinner size="small" label="Working" />}
        {label}
      </Button>
      {value !== undefined && <Progress aria-label={label} value={value} />}
    </div>
  );
}

const providers = { Apple: AppleIcon, GitHub: GithubIcon, Google: GoogleIcon };
function SocialAuthButton({
  provider,
  onSignIn,
  disabled,
}: {
  provider: keyof typeof providers;
  onSignIn: (name: keyof typeof providers) => void | Promise<void>;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Social auth button");
  const [busy, wait] = React.useState(false);
  const [error, show] = React.useState(false);
  const Icon = providers[provider];
  async function start() {
    if (busy) return;
    wait(true);
    show(false);
    try {
      await onSignIn(provider);
    } catch {
      show(true);
    } finally {
      wait(false);
    }
  }
  return (
    <div data-slot="social-auth-button" className={cn("grid min-w-0 gap-(--ds-space-1)", defaults)}>
      <Button
        type="button"
        variant="neutral"
        mode="outline"
        disabled={disabled || busy}
        aria-busy={busy}
        onClick={start}
      >
        {busy ? <Spinner size="small" /> : <Icon />}Continue with {provider}
      </Button>
      {error && <FieldError>Sign-in failed. Try again.</FieldError>}
    </div>
  );
}

function SlideButton({ label, onConfirm, disabled }: { label: string; onConfirm: () => void; disabled?: boolean }) {
  const defaults = useComponentClass("Slide button");
  const [value, set] = React.useState(0);
  return (
    <div data-slot="slide-button" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", defaults)}>
      <Typography variant="label">{label}</Typography>
      <Slider
        aria-label={label}
        value={[value]}
        disabled={disabled}
        onValueChange={([v]) => set(v)}
        onValueCommit={([v]) => {
          if (v === 100) {
            set(0);
            onConfirm();
          }
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse" || e.button === 0) set(0);
        }}
        onBlur={() => set(0)}
      />
      <Typography variant="caption">Slide all the way right or press End to confirm.</Typography>
    </div>
  );
}

function FlipCard({
  front,
  back,
  open,
  defaultOpen = false,
  onOpenChange,
}: Binary & { front: React.ReactNode; back: React.ReactNode }) {
  const defaults = useComponentClass("Flip card");
  const [flip, turn] = useControlState(open, defaultOpen, onOpenChange);
  return (
    <Card data-slot="flip-card">
      <CardContent className={cn("grid min-w-0 gap-(--ds-space-3)", defaults)}>
        <div
          className={cn(
            "grid min-w-0 grid-cols-1 transform-3d transition-transform duration-(--ds-duration-normal) motion-reduce:transition-none",
            flip && "rotate-y-180",
          )}
        >
          <div inert={flip} aria-hidden={flip} className="col-start-1 row-start-1 backface-hidden">
            {front}
          </div>
          <div inert={!flip} aria-hidden={!flip} className="col-start-1 row-start-1 rotate-y-180 backface-hidden">
            {back}
          </div>
        </div>
        <Button
          variant="neutral"
          type="button"
          mode="outline"
          size="small"
          aria-pressed={flip}
          onClick={() => turn(!flip)}
        >
          <ArrowLeftRight />
          {flip ? "Show front" : "Show back"}
        </Button>
      </CardContent>
    </Card>
  );
}

function HoloCard({
  children,
  disabled,
  backdrop,
  renderEffect,
}: React.PropsWithChildren<{
  disabled?: boolean;
  backdrop?: React.ReactNode;
  renderEffect?: (position: { x: number; y: number }) => React.ReactNode;
}>) {
  const defaults = useComponentClass("Holo card");
  const [point, set] = React.useState<{ x: number; y: number }>();
  const active = disabled ? undefined : point;
  return (
    <Card
      data-slot="holo-card"
      className="relative isolate overflow-hidden transition-transform duration-(--ds-duration-fast) motion-reduce:transform-none"
      onPointerMove={(e) => {
        if (disabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        set({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
      }}
      onPointerLeave={() => set(undefined)}
      onPointerCancel={() => set(undefined)}
      style={
        active
          ? { transform: "rotateX(" + (0.5 - active.y) * 12 + "deg) rotateY(" + (active.x - 0.5) * 12 + "deg)" }
          : undefined
      }
    >
      {backdrop && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {backdrop}
        </div>
      )}
      {active &&
        (renderEffect ? (
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            {renderEffect(active)}
          </div>
        ) : (
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 size-full -translate-x-1/2 -translate-y-1/2 bg-radial from-primary-subtle-stronger via-primary-subtle to-transparent"
            style={{ left: active.x * 100 + "%", top: active.y * 100 + "%" }}
          />
        ))}
      <CardContent className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>{children}</CardContent>
    </Card>
  );
}

type ActionSide = "start" | "end" | null;
function SwipeableRow({
  children,
  actions,
  leadingActions,
  open,
  defaultOpen = false,
  onOpenChange,
  onSideChange,
  disabled = false,
  openSide,
  defaultOpenSide,
  onOpenSideChange,
  closeOnContentPress = true,
  openThreshold,
  startLabel = "Leading row actions",
  endLabel = "Row actions",
}: React.PropsWithChildren<
  Binary & {
    actions: React.ReactNode;
    leadingActions?: React.ReactNode;
    disabled?: boolean;
    onSideChange?: (side: "leading" | "trailing") => void;
    openSide?: ActionSide;
    defaultOpenSide?: ActionSide;
    onOpenSideChange?: (side: ActionSide) => void;
    closeOnContentPress?: boolean;
    openThreshold?: number;
    startLabel?: string;
    endLabel?: string;
  }
>) {
  const defaults = useComponentClass("Swipeable row");
  const [choice, choose] = useControlState(
    openSide,
    defaultOpenSide === undefined ? (defaultOpen ? "end" : null) : defaultOpenSide,
    onOpenSideChange,
  );
  const [last, remember] = React.useState<Exclude<ActionSide, null>>(defaultOpenSide ?? "end");
  const start = React.useRef<HTMLButtonElement>(null);
  const end = React.useRef<HTMLButtonElement>(null);
  const [drag, track] = React.useState(0);
  const selected = openSide !== undefined ? openSide : open === false ? null : open ? (choice ?? last) : choice;
  const side = disabled || (selected === "start" && !leadingActions) ? null : selected;

  function reveal(next: ActionSide) {
    if (disabled || side === next || (next === "start" && !leadingActions)) return;
    if (next) {
      remember(next);
      onSideChange?.(next === "start" ? "leading" : "trailing");
    }
    choose(next);
    if (Boolean(next) !== Boolean(side)) onOpenChange?.(Boolean(next));
  }
  const swipe = useHorizontalSwipe(
    (dir) => {
      const aim = dir > 0 ? "end" : "start";
      if (side !== aim) reveal(side ? null : aim);
    },
    {
      disabled,
      threshold: openThreshold,
      onTap: () => {
        if (closeOnContentPress) reveal(null);
      },
      onDrag: track,
    },
  );
  const pending = disabled || side || !drag ? null : drag > 0 ? "end" : leadingActions ? "start" : null;
  const visible = side ?? pending;
  const actionRow = visible && (
    <div
      inert={!side}
      className={cn("min-w-0 max-w-full", pending && "overflow-hidden")}
      style={pending ? { maxWidth: Math.min(1, Math.abs(drag)) * 100 + "%" } : undefined}
    >
      <ButtonGroup>{visible === "start" ? leadingActions : actions}</ButtonGroup>
    </div>
  );
  return (
    <div
      data-slot="swipeable-row"
      className={cn("flex min-w-0 touch-pan-y flex-wrap items-center gap-(--ds-space-2) select-none", defaults)}
      {...swipe}
      onKeyDown={(e) => {
        if (e.key === "Escape" && side) {
          e.preventDefault();
          e.stopPropagation();
          reveal(null);
          (side === "start" ? start : end).current?.focus();
        }
      }}
    >
      {visible === "start" && actionRow}
      <div className="flex min-w-min max-w-full flex-1 items-center justify-between gap-(--ds-space-2)">
        {leadingActions && (
          <Button
            ref={start}
            type="button"
            variant="neutral"
            mode="ghost"
            iconOnly
            size="small"
            disabled={disabled}
            aria-label={startLabel}
            aria-expanded={side === "start"}
            onClick={() => reveal(side === "start" ? null : "start")}
          >
            <ChevronRight className={cn("rtl:-scale-x-100", side !== "start" && "rotate-180")} />
          </Button>
        )}
        {children}
        <Button
          ref={end}
          type="button"
          variant="neutral"
          mode="ghost"
          iconOnly
          size="small"
          disabled={disabled}
          aria-label={endLabel}
          aria-expanded={side === "end"}
          onClick={() => reveal(side === "end" ? null : "end")}
        >
          <ChevronRight className={cn("rtl:-scale-x-100", side === "end" && "rotate-180")} />
        </Button>
      </div>
      {visible === "end" && actionRow}
    </div>
  );
}

type PanelProps = {
  label: string;
  items: readonly {
    value: string;
    label: string;
    icon?: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
  }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
type MorphTabsProps = PanelProps & { fitContent?: boolean; stickyList?: boolean };
function Panels({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  swipe,
  fitContent,
  stickyList,
  defaults,
}: MorphTabsProps & { swipe?: boolean; defaults?: string }) {
  const enabled = items.filter((item) => !item.disabled);
  const [selected, change] = useControlState(value, defaultValue ?? enabled[0]?.value ?? "", onValueChange);
  const current = enabled.find((it) => it.value === selected) ?? enabled[0];
  const gestures = useHorizontalSwipe((delta) => {
    const next = enabled[enabled.indexOf(current) + delta];
    if (next) change(next.value);
  });
  const list = (
    <SegmentedList aria-label={label} className={fitContent ? "w-fit max-w-full justify-self-start" : undefined}>
      {items.map((it) => (
        <SegmentedTrigger
          key={it.value}
          value={it.value}
          disabled={it.disabled}
          aria-label={it.label}
          className={cn(
            fitContent
              ? "max-w-max px-(--ds-space-3)"
              : !swipe && "transition-[flex-grow] duration-(--ds-duration-normal) data-[state=active]:grow-2 motion-reduce:transition-none",
          )}
        >
          {it.icon}
          {swipe || !it.icon || current?.value === it.value ? it.label : null}
        </SegmentedTrigger>
      ))}
    </SegmentedList>
  );
  return (
    <Tabs
      data-slot={swipe ? "swipeable-tabs" : "morph-tabs"}
      value={current?.value ?? ""}
      onValueChange={change}
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
    >
      {stickyList ? (
        <div data-sticky-tab-bar="" className="sticky top-0 z-10 flex min-w-0 self-start bg-canvas">{list}</div>
      ) : list}
      <div className="grid min-w-0 touch-pan-y" {...(swipe && gestures)}>
        {items.map((it) => (
          <TabsContent key={it.value} value={it.value}>
            {it.content}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
function MorphTabs(props: MorphTabsProps) {
  return <Panels {...props} defaults={useComponentClass("Morph tabs")} />;
}
function SwipeableTabs(props: PanelProps) {
  return <Panels {...props} swipe defaults={useComponentClass("Swipeable tabs")} />;
}
export {
  Fab,
  MorphButton,
  ProgressButton,
  SocialAuthButton,
  SlideButton,
  HoloCard,
  FlipCard,
  SwipeableRow,
  MorphTabs,
  SwipeableTabs,
};
