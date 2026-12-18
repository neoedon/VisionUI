"use client";

import * as React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn, focus } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Button } from "./button";
import { useComponentClass } from "./component-defaults";

type LinkProps = React.ComponentProps<"a"> & { disabled?: boolean; external?: boolean };
function Link({
  className,
  children,
  href,
  disabled,
  external,
  onClick,
  action,
  ...props
}: LinkProps & { action?: boolean }) {
  const defaults = useComponentClass("Link");
  return (
    <a
      data-slot="link"
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      {...props}
      role={disabled ? "link" : props.role}
      aria-disabled={disabled}
      href={disabled ? undefined : href}
      onClick={disabled ? (e) => e.preventDefault() : onClick}
      className={cn(
        focus,
        "aria-disabled:pointer-events-none aria-disabled:text-fg-disabled",
        !action &&
          "inline-flex min-w-0 items-center gap-1 rounded-sm text-ui-sm text-fg underline underline-offset-4 hover:text-fg-muted",
        className,
        !action && defaults,
      )}
    >
      {children}
      {external && <ArrowUpRight aria-hidden className="size-(--ds-icon-size) shrink-0" />}
    </a>
  );
}

function LinkButton({
  size,
  variant = "neutral",
  mode = "outline",
  ...props
}: LinkProps & Pick<React.ComponentProps<typeof Button>, "size" | "variant" | "mode">) {
  const defaults = useComponentClass("Link button");
  return (
    <Button asChild size={size} variant={variant} mode={mode} className={defaults}>
      <Link {...props} action />
    </Button>
  );
}

type Crumb = { label: string; href?: string };
function Breadcrumbs({
  items,
  label = "Breadcrumbs",
  separator,
}: {
  items: readonly Crumb[];
  label?: string;
  separator?: React.ReactNode;
}) {
  const defaults = useComponentClass("Breadcrumbs");
  return (
    <nav data-slot="breadcrumbs" aria-label={label}>
      <ol className={cn("flex min-w-0 flex-wrap items-center gap-(--ds-space-2) text-body-sm text-fg-muted", defaults)}>
        {items.map(({ label, href }, i) => {
          const current = i === items.length - 1;
          return (
            <li key={i} className="inline-flex min-w-0 items-center gap-[inherit] wrap-anywhere">
              {i > 0 && (
                <span aria-hidden>
                  {separator ?? <ChevronRight className="size-(--ds-icon-size) rtl:rotate-180" />}
                </span>
              )}
              {!current && href ? (
                <Link href={href}>{label}</Link>
              ) : (
                <span aria-current={current ? "page" : undefined}>{label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type PaginationProps = {
  total: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (page: number) => void;
  compact?: boolean;
  disabled?: boolean;
  label?: string;
};

function Pagination({
  total,
  value,
  defaultValue = 1,
  onValueChange,
  compact,
  disabled,
  label = "Pagination",
}: PaginationProps) {
  const defaults = useComponentClass("Pagination");
  const [page, set] = useControlState(value, defaultValue, onValueChange);
  const count = Math.max(1, Math.trunc(total));
  const active = Math.max(1, Math.min(count, page));
  const pages = [...new Set([1, active - 1, active, active + 1, count])]
    .filter((n) => n > 0 && n <= count)
    .sort((a, b) => a - b);
  return (
    <nav
      data-slot="pagination"
      aria-label={label}
      className={cn("flex min-w-0 flex-wrap items-center gap-(--ds-space-1)", defaults)}
    >
      <Button
        type="button"
        size="small"
        iconOnly
        variant="neutral"
        mode="ghost"
        aria-label="Previous page"
        onClick={() => set(active - 1)}
        disabled={disabled || active === 1}
      >
        <ChevronLeft className="rtl:rotate-180" />
      </Button>
      {compact ? (
        <span aria-live="polite" className="text-body-sm text-fg tabular-nums">
          {active} / {count}
        </span>
      ) : (
        pages.map((n, i) => (
          <React.Fragment key={n}>
            {n - pages[i - 1] > 1 && (
              <span aria-hidden className="text-fg-muted">
                …
              </span>
            )}
            <Button
              type="button"
              variant="neutral"
              mode={n === active ? "outline" : "ghost"}
              size="small"
              disabled={disabled}
              aria-label={"Page " + n}
              aria-current={n === active ? "page" : undefined}
              onClick={() => set(n)}
            >
              {n}
            </Button>
          </React.Fragment>
        ))
      )}
      <Button
        type="button"
        size="small"
        iconOnly
        variant="neutral"
        mode="ghost"
        aria-label="Next page"
        onClick={() => set(active + 1)}
        disabled={disabled || active === count}
      >
        <ChevronRight className="rtl:rotate-180" />
      </Button>
    </nav>
  );
}

type DisclosureProps = {
  label: string;
  disabled?: boolean;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function DisclosureRow({
  label,
  value,
  disabled,
  children,
}: Pick<DisclosureProps, "label" | "disabled" | "children"> & { value: string }) {
  const defaults = useComponentClass("Disclosure");
  return (
    <AccordionItem value={value} disabled={disabled}>
      <AccordionTrigger>{label}</AccordionTrigger>
      <AccordionContent className={cn("p-(--ds-space-2)", defaults)}>{children}</AccordionContent>
    </AccordionItem>
  );
}

function Disclosure({ open, defaultOpen = false, onOpenChange, ...row }: DisclosureProps) {
  const [expanded, set] = useControlState(open, defaultOpen, onOpenChange);
  return (
    <Accordion type="single" collapsible value={expanded ? "details" : ""} onValueChange={(v) => set(!!v)}>
      <DisclosureRow {...row} value="details" />
    </Accordion>
  );
}

type DisclosureGroupProps = {
  items: readonly { value: string; label: string; content: React.ReactNode; disabled?: boolean }[];
  multiple?: boolean;
  disabled?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};
/** Keys and values follow the same body style at every type scale. */
function DisclosureFields({items}:{items: readonly [string, React.ReactNode][]}) {
  return <dl data-slot="disclosure-fields" className="grid min-w-0 grid-cols-1 gap-(--ds-space-3) text-body-sm">
    {items.map(([key,value])=><div key={key} className="flex min-w-0 flex-wrap items-baseline justify-between gap-(--ds-space-2)">
      <dt className="text-fg-muted">{key}</dt>
      <dd className="ms-auto min-w-0 text-end text-fg wrap-anywhere">{value}</dd>
    </div>)}
  </dl>;
}

function DisclosureGroup({ items, multiple, disabled, value, defaultValue = [], onValueChange }: DisclosureGroupProps) {
  const defaults = useComponentClass("Disclosure group");
  const [keys, change] = useControlState(value, defaultValue, onValueChange);
  const rows = items.map(({ content, ...row }) => (
    <DisclosureRow {...row} key={row.value}>
      {content}
    </DisclosureRow>
  ));
  const props = { disabled, className: cn("grid min-w-0 gap-(--ds-space-1)", defaults) };
  return multiple ? (
    <Accordion type="multiple" value={keys} onValueChange={change} {...props}>
      {rows}
    </Accordion>
  ) : (
    <Accordion
      type="single"
      collapsible
      value={keys[0] ?? ""}
      onValueChange={(key) => change(key ? [key] : [])}
      {...props}
    >
      {rows}
    </Accordion>
  );
}

export { Link, LinkButton, Breadcrumbs, Pagination, Disclosure, DisclosureGroup, DisclosureFields };
export type { PaginationProps, LinkProps };
