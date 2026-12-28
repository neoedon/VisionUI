"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, WandSparklesIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { CloseButton } from "./button";

const icons = {
  success: CircleCheckIcon,
  danger: CircleAlertIcon,
  warning: TriangleAlertIcon,
  info: InfoIcon,
  highlight: WandSparklesIcon,
};

const alertVariants = cva("flex w-full items-start gap-3 rounded-xl p-4 text-body-sm [&>svg]:size-5 [&>svg]:shrink-0", {
  variants: {
    variant: { solid: "ring-inset ring-(length:--ds-stroke)", soft: "text-fg", outline: "bg-floating text-fg shadow-md" },
    status: { success: "", danger: "", warning: "", info: "", highlight: "" },
  },
  compoundVariants: [
    { variant: "solid", status: "success", class: "bg-success-subtle text-success-fg ring-success-line" },
    { variant: "solid", status: "danger", class: "bg-danger-subtle text-danger-fg ring-danger-line" },
    { variant: "solid", status: "warning", class: "bg-warning-subtle text-warning-fg ring-warning-line" },
    { variant: "solid", status: "info", class: "bg-info-subtle text-info-fg ring-info-line" },
    { variant: "solid", status: "highlight", class: "bg-highlight-subtle text-highlight-fg ring-highlight-line" },
    { variant: "soft", status: "success", class: "bg-success-subtle [&>svg]:text-success-fg" },
    { variant: "soft", status: "danger", class: "bg-danger-subtle [&>svg]:text-danger-fg" },
    { variant: "soft", status: "warning", class: "bg-warning-subtle [&>svg]:text-warning-fg" },
    { variant: "soft", status: "info", class: "bg-info-subtle [&>svg]:text-info-fg" },
    { variant: "soft", status: "highlight", class: "bg-highlight-subtle [&>svg]:text-highlight-fg" },
    { variant: "outline", status: "success", class: "[&>svg]:text-success-fg" },
    { variant: "outline", status: "danger", class: "[&>svg]:text-danger-fg" },
    { variant: "outline", status: "warning", class: "[&>svg]:text-warning-fg" },
    { variant: "outline", status: "info", class: "[&>svg]:text-info-fg" },
    { variant: "outline", status: "highlight", class: "[&>svg]:text-highlight-fg" },
  ],
  defaultVariants: { variant: "soft", status: "info" },
});

type Variant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;
type Status = NonNullable<VariantProps<typeof alertVariants>["status"]>;

const stockVariants = {
  default: { variant: "soft", status: "info" },
  destructive: { variant: "soft", status: "danger" },
} as const satisfies Record<string, { variant: Variant; status: Status }>;

function isComposed(children: React.ReactNode) {
  return React.Children.toArray(children).some((c) => React.isValidElement(c) && (c.type === AlertTitle || c.type === AlertDescription));
}

function Alert({
  className,
  variant,
  status,
  title,
  children,
  onDismiss,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  variant?: Variant | keyof typeof stockVariants | null;
  status?: Status | null;
  title?: React.ReactNode;
  onDismiss?: () => void;
}) {
  const defaults = useComponentClass("Alert");
  const stock = variant && variant in stockVariants ? stockVariants[variant as keyof typeof stockVariants] : undefined;
  const resolvedVariant = (stock ? stock.variant : variant) as Variant | null | undefined;
  const resolvedStatus = status ?? stock?.status ?? "info";
  const Icon = icons[resolvedStatus];
  const composed = title === undefined && isComposed(children);
  const dismiss = onDismiss && (
    <CloseButton size="xxsmall"
      onClick={onDismiss}
      aria-label="Dismiss"
      className={cn("-m-1 text-inherit [&>svg]:text-inherit!", composed && "absolute top-4 right-4")}
    />
  );
  if (composed) {
    return (
      <div
        role="alert"
        data-slot="alert"
        data-variant={resolvedVariant ?? "soft"}
        className={cn(
          alertVariants({ variant: resolvedVariant, status: resolvedStatus }),
          "group/alert relative grid grid-cols-1 gap-(--ds-space-2) has-[>svg]:grid-cols-[auto_1fr]",
          className,
          defaults,
        )}
        {...props}
      >
        {children}
        {dismiss}
      </div>
    );
  }
  return (
    <div role="alert" data-slot="alert" data-variant={resolvedVariant ?? "soft"} className={cn(alertVariants({ variant: resolvedVariant, status: resolvedStatus }), className, defaults)} {...props}>
      <Icon />
      <div className="flex flex-1 flex-col gap-(--ds-space-2)">
        {title && <AlertTitle>{title}</AlertTitle>}
        {children && <AlertDescription className={resolvedVariant === "solid" ? "text-inherit" : undefined}>{children}</AlertDescription>}
      </div>
      {dismiss}
    </div>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-1 text-ui-sm group-has-[>svg]/alert:col-start-2", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-1 grid justify-items-start gap-(--ds-space-2) text-body-sm text-fg-muted group-has-[>svg]/alert:col-start-2 group-data-[variant=solid]/alert:text-inherit",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
