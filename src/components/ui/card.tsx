"use client";

import * as React from "react";
import { cn, surfaceClasses } from "@/lib/utils";
import { Divider } from "./misc";
import { useComponentClass, useComponentPreset } from "./component-defaults";

function Card({ className, media, ...props }: React.ComponentProps<"div"> & { media?: boolean }) {
  const defaults = useComponentClass("Card");
  const preset = useComponentPreset();
  const surface = cn(
    "min-w-0 rounded-2xl bg-surface shadow-sm",
    // Nested cards share the tile outline. The subtle fill also separates them with stroke disabled.
    "in-data-card-surface:shadow-none in-data-card-surface:ring-inset in-data-card-surface:ring-(length:--ds-stroke) in-data-card-surface:ring-line in-data-card-surface:[&.bg-surface]:bg-subtle",
    preset === "astryx:stone" && "shadow-xs",
    preset === "astryx:gothic" && "rounded-3xl",
    preset === "astryx:matcha" && "rounded-3xl",
    preset === "astryx:y2k" && "shadow-none ring-inset ring-(length:--ds-stroke) ring-line-strong",
    preset === "astryx:butter" && "rounded-md",
  );
  return (
    <div
      data-card-surface=""
      data-slot="card"
      className={surfaceClasses(surface, defaults, cn(media && "overflow-hidden", className))}
      {...props}
    />
  );
}

function CardHeader({ className, icon, title, description, action, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  if (title === undefined && icon === undefined && description === undefined && action === undefined) {
    return (
      <div
        data-slot="card-header"
        className={cn("grid auto-rows-min items-start gap-(--ds-space-2) gap-x-4 px-5 pt-5 has-[+[data-slot=card-footer]]:pb-(--ds-space-2) has-data-[slot=card-action]:grid-cols-[1fr_auto]", className)}
        {...props}
      >
        {children}
      </div>
    );
  }
  return (
    <div data-slot="card-header" className={cn("flex items-start gap-4 p-5", className)} {...props}>
      {icon && (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full text-fg-muted ring-1 ring-inset ring-line [&_svg]:size-5">
          {icon}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-(--ds-space-2)">
        {title && <CardTitle>{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
        {children}
      </div>
      {action}
    </div>
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  const preset = useComponentPreset();
  const display = preset === "astryx:gothic" || preset === "astryx:matcha" || preset === "astryx:y2k";
  return <div data-slot="card-title" className={cn(
    "text-ui-md text-fg",
    preset && "font-display",
    display && "text-heading-6",
    className,
  )} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-body-sm text-fg-muted [h3+&]:mt-(--ds-space-2)",
        "has-[>svg]:flex has-[>svg]:text-body-xs has-[>button]:flex items-center gap-(--ds-space-2)",
        className,
      )}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

const CardDivider = Divider;

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div
      data-slot="card-content"
      className={cn("p-5 has-[>[data-slot=label]]:grid has-[>[data-slot=label]]:gap-(--ds-space-2)", className)}
      {...props}
    />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-3 px-5 py-4", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardDivider, CardContent, CardFooter };
