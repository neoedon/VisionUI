"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { ChevronDownIcon } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

const Accordion = AccordionPrimitive.Root;

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn("min-w-0", className)} {...props} />;
}

const headerLayout = "flex min-w-0 items-center gap-(--ds-space-2)";

function useRowLayout(className?: string) {
  const defaults = useComponentClass("Accordion");
  return cn(
    "flex min-w-0 flex-1 items-center justify-between gap-(--ds-space-2) p-(--ds-space-2) text-left text-ui-sm text-fg",
    className,
    defaults,
  );
}

/** Non-interactive column headings reserve the same chevron and action slots as the rows. */
function AccordionColumns({ children, action }: React.PropsWithChildren<{ action?: React.ReactNode }>) {
  const layout = useRowLayout();
  return (
    <div className={headerLayout} data-slot="accordion-columns">
      <div className={layout}>
        {children}
        <span aria-hidden className="size-(--ds-icon-size) shrink-0" />
      </div>
      {action}
    </div>
  );
}

/** The action sits beside the trigger so each remains independently focusable. */
function AccordionTrigger({ className, children, action, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger> & { action?: React.ReactNode }) {
  const layout = useRowLayout(className);
  return (
    <AccordionPrimitive.Header className={headerLayout}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          layout, focus,
          "group rounded-lg transition duration-(--ds-duration-normal) hover:bg-hover hover:text-fg",
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="size-(--ds-icon-size) shrink-0 text-fg-subtle transition-transform duration-(--ds-duration-normal) group-hover:text-fg-muted group-data-[state=open]:rotate-180" />
      </AccordionPrimitive.Trigger>
      {action}
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn("grid min-w-0 gap-(--ds-space-2) text-body-sm text-fg", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionColumns, AccordionItem, AccordionTrigger, AccordionContent };
