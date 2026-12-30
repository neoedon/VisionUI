"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { Separator } from "./separator";
import { cn, focus, menuFocus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

const Tabs = TabsPrimitive.Root;
const TabsContent = TabsPrimitive.Content;
const ScrollingSegments = React.createContext(false);

/** Segmented control: a quiet tray with a raised active pill. */
function SegmentedList({ className, concentric, singleLine,ghost,separators, ...props }: React.ComponentProps<typeof TabsPrimitive.List> & { concentric?: boolean; singleLine?: boolean;ghost?: boolean;separators?:boolean }) {
  const corners = useComponentClass("Concentric corners");
  const defaults = useComponentClass("Segmented control");
  return (
    <ScrollingSegments.Provider value={!!singleLine}>
      <TabsPrimitive.List
        data-slot="segmented"
        className={cn(
          "inline-flex w-full flex-wrap items-stretch gap-(--ds-space-2) rounded-parent-lg bg-tray p-1",
          ghost&&"bg-transparent",className, defaults, concentric && corners,
          singleLine && "flex-nowrap gap-(--ds-space-1) overflow-x-auto overscroll-contain [scrollbar-width:thin] [&>button]:min-w-max [&>button]:text-ui-xs",
        )}
        {...props}
      >{separators?React.Children.toArray(props.children).map((child,i)=><React.Fragment key={React.isValidElement(child)?child.key:i}>{i>0&&<Separator orientation="vertical" className="data-[orientation=vertical]:h-auto self-stretch"/>}{child}</React.Fragment>):props.children}</TabsPrimitive.List>
    </ScrollingSegments.Provider>
  );
}

function SegmentedTrigger({ className, expandLabel, roomy, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>&{expandLabel?:string; roomy?: boolean}) {
  const scrolling = React.useContext(ScrollingSegments);
  return (
    <TabsPrimitive.Trigger
      className={cn(
        // Reserve each label's intrinsic width before distributing any free space.
        "flex min-w-0 flex-auto items-center justify-center gap-(--ds-space-2) rounded-concentric-1 p-(--ds-space-1) text-ui-sm whitespace-nowrap text-fg-muted transition duration-(--ds-duration-normal) ease-out [&_svg]:size-(--ds-icon-size) [&_svg]:shrink-0 disabled:opacity-40",
        roomy && "min-w-max p-(--ds-space-3)",
        scrolling ? cn("relative", menuFocus) : focus,
        "hover:text-fg focus-visible:text-fg",
        "data-[state=active]:bg-raised data-[state=active]:text-fg data-[state=active]:shadow-sm",
        className,
      )}
      aria-label={expandLabel}
      {...props}
    >{props.children}{expandLabel&&<span className="[button[data-state=inactive]_&]:sr-only">{expandLabel}</span>}</TabsPrimitive.Trigger>
  );
}

/** Line tabs: for page-level navigation between sibling views. */
function TabList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const defaults = useComponentClass("Tabs");
  return (
    <TabsPrimitive.List
      data-slot="tab-list"
      className={cn("flex flex-wrap items-center gap-6 border-b border-line", className, defaults)}
      {...props}
    />
  );
}

function TabTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "relative -mb-px flex h-12 items-center gap-2 text-ui-sm whitespace-nowrap text-fg-muted transition duration-(--ds-duration-normal) ease-out [&_svg]:size-5 [&_svg]:text-fg-subtle",
        "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary after:opacity-0 after:transition after:duration-(--ds-duration-normal)",
        focus,
        "hover:text-fg data-[state=active]:text-fg data-[state=active]:after:opacity-100 data-[state=active]:[&_svg]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

type TabsListVariant = "default" | "line";

const TabsListContext = React.createContext<TabsListVariant>("default");

/** Stock shadcn list: variant "default" is the segmented tray, "line" is the underlined page tabs. */
function TabsList({ className, variant = "default", ...props }: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: TabsListVariant }) {
  return (
    <TabsListContext.Provider value={variant}>
      {variant === "line" ? (
        <TabList className={cn("mb-2", className)} {...props} />
      ) : (
        <SegmentedList className={cn("mb-2 w-fit", className)} {...props} />
      )}
    </TabsListContext.Provider>
  );
}

function TabsTrigger(props: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(TabsListContext);
  return variant === "line" ? <TabTrigger {...props} /> : <SegmentedTrigger {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent, SegmentedList, SegmentedTrigger, TabList, TabTrigger };
