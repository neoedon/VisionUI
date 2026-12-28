"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focus } from "@/lib/utils";
import { useComponentClass, useComponentPreset } from "./component-defaults";

const fieldSurfaces: Partial<Record<string, string>> = {
  "astryx:stone": "shadow-none ring-line-strong",
  "astryx:gothic": "rounded-2xl",
  "astryx:matcha": "bg-subtle shadow-none rounded-lg",
  "astryx:y2k": "shadow-none ring-line-strong",
  "astryx:butter": "rounded-sm shadow-control",
};

const inputWrapper = cva(
  [
    "group relative flex w-full items-center bg-field text-fg shadow-field",
    "ring-(length:--ds-stroke) ring-inset ring-field-line transition duration-(--ds-duration-normal) ease-out",
    // Leave room for either slot without changing the embedded control's own padding.
    "min-h-min py-(--ds-space-1)",
    "hover:ring-line-strong",
    "has-[>input:focus-visible]:outline-solid has-[>input:focus-visible]:outline-(length:--ds-focus-width) has-[>input:focus-visible]:outline-offset-(--ds-focus-offset) has-[>input:focus-visible]:outline-line-focus",
    "focus-within:ring-line-focus!",
    "has-[input:disabled]:pointer-events-none has-[input:disabled]:bg-subtle has-[input:disabled]:shadow-none has-[input:disabled]:ring-transparent dark:has-[input:disabled]:ring-line",
    "[&>svg]:size-(--ds-icon-field) [&>svg]:shrink-0 [&>svg]:[stroke-width:var(--ds-icon-stroke)] [&>svg]:text-fg-subtle focus-within:[&>svg]:text-fg-muted",
  ],
  {
    variants: {
      size: {
        medium: "h-(--ds-size-control) gap-2 rounded-lg px-3 max-md:h-(--ds-size-touch)",
        small: "h-(--ds-size-sm) gap-2 rounded-md px-3",
        xsmall: "h-(--ds-size-xs) gap-2 rounded-md px-2 [&>svg]:size-(--ds-icon-size)",
      },
      hasError: {
        true: "ring-danger hover:ring-danger focus-within:ring-danger!",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputWrapper> & {
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    wrapperClassName?: string;
  };

function Input({ className, wrapperClassName, size, hasError, leading, trailing, ...props }: InputProps) {
  const defaults = useComponentClass("Input");
  const text = useComponentClass("Input text");
  const surface = fieldSurfaces[useComponentPreset()];
  if (props.type === "hidden") return <input {...props} />;
  const invalid = hasError ?? (props["aria-invalid"] === true || props["aria-invalid"] === "true" ? true : undefined);
  return (
    <div data-slot="input" className={cn(
      inputWrapper({ size, hasError: invalid }),
      surface,
      invalid && "ring-danger",
      !invalid && !props.disabled && "dark:ring-line-strong",
      wrapperClassName,
      defaults,
    )}>
      {leading}
      <input
        className={cn(
          "min-h-min w-full min-w-0 self-stretch bg-transparent text-body-sm text-fg outline-none",
          "placeholder:text-fg-subtle group-hover:placeholder:text-fg-muted disabled:text-fg-disabled disabled:placeholder:text-fg-disabled",
          className,
          text,
        )}
        {...props}
      />
      {trailing}
    </div>
  );
}

function useTextareaClasses(props:Pick<React.ComponentProps<"textarea">,"disabled"|"aria-invalid"|"className">) {
  const defaults = useComponentClass("Textarea");
  const surface = fieldSurfaces[useComponentPreset()];
  return cn(
        "block min-h-24 w-full resize-none rounded-xl bg-field px-3 py-3 text-body-sm text-fg shadow-field",
        focus,
        "ring-(length:--ds-stroke) ring-inset ring-field-line transition duration-(--ds-duration-normal) ease-out placeholder:text-fg-subtle",
        "hover:ring-line-strong hover:placeholder:text-fg-muted focus:ring-line-focus!",
        surface,
        props["aria-invalid"] !== true && props["aria-invalid"] !== "true" && (props.disabled ? "dark:ring-line" : "dark:ring-line-strong"),
        "aria-invalid:ring-danger aria-invalid:hover:ring-danger aria-invalid:focus:ring-danger!",
        props.className,
        defaults,
      );
}

function Textarea({ className,...props }: React.ComponentProps<"textarea">) {
  const classes=useTextareaClasses({...props,className});
  return <textarea data-slot="textarea" className={classes} {...props} />;
}

export { Input, Textarea, useTextareaClasses };
