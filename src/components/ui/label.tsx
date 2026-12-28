"use client";

import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";

function Label({
  className,
  disabled,
  textOnly,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & { disabled?: boolean; textOnly?: boolean }) {
  const defaults = useComponentClass("Label");
  const Root = textOnly ? "span" : LabelPrimitive.Root;
  return (
    <Root
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-(--ds-space-2) text-ui-sm text-fg",
        disabled && "text-fg-disabled",
        className,
        defaults,
      )}
      {...props}
    />
  );
}

function LabelHint({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-optional className={cn("text-body-sm text-fg-muted", className)} {...props} />;
}

function FieldMessage({ className, hasError, ...props }: React.ComponentProps<"p"> & { hasError?: boolean }) {
  const defaults = useComponentClass("Field message");
  return (
    <p
      data-slot="field-message"
      className={cn(
        "flex items-center gap-(--ds-space-2) text-body-xs text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0",
        hasError && "text-danger-fg",
        className,
        defaults,
      )}
      {...props}
    />
  );
}

export { Label, LabelHint, FieldMessage };
