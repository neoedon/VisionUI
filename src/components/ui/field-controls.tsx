"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useControlState } from "@/lib/control-state";
import { CloseButton } from "./button";
import { useComponentClass } from "./component-defaults";
import { Description, FieldError, useFormReset, validateOnBlur } from "./form";
import { Input } from "./input";
import { Label } from "./label";

type InputProps = React.ComponentProps<typeof Input>;
type InputGroupProps = Omit<InputProps, "prefix"> & { prefix?: React.ReactNode; suffix?: React.ReactNode };

function InputGroup({ prefix, suffix, leading, trailing, wrapperClassName, ...props }: InputGroupProps) {
  const defaults = useComponentClass("Input group");
  const adornment = (child: React.ReactNode) =>
    typeof child === "string" ? <span className="text-body-sm text-fg-muted">{child}</span> : child;
  return (
    <Input
      {...props}
      leading={adornment(prefix ?? leading)}
      trailing={adornment(suffix ?? trailing)}
      wrapperClassName={cn(wrapperClassName, defaults)}
    />
  );
}

type TextFieldProps = InputGroupProps & {
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  validate?: (value: string) => string | undefined;
};

function TextField({
  label,
  description,
  error,
  validate,
  id,
  onBlur,
  onInvalid,
  onChange,
  ref,
  ...props
}: TextFieldProps) {
  const autoId = React.useId();
  const field = id ?? autoId;
  const defaults = useComponentClass("Text field");
  const input = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => input.current!, []);
  const [message, setMessage] = React.useState("");
  const [touched, touch] = React.useState(false);
  const problem = error || (touched && message);
  const described = [props["aria-describedby"], description && field + "-note", problem && field + "-error"].filter(
    Boolean,
  );
  const check = React.useCallback(
    (element: HTMLInputElement) => {
      element.setCustomValidity(error || validate?.(element.value) || "");
      setMessage(element.validationMessage);
    },
    [error, validate],
  );
  React.useEffect(() => {
    if (input.current) check(input.current);
  }, [check, props.value, props.disabled, props.required]);
  useFormReset(input, () => {
    touch(false);
    queueMicrotask(() => {
      if (input.current) check(input.current);
    });
  });
  return (
    <div data-slot="text-field" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      <Label htmlFor={field}>{label}</Label>
      <InputGroup
        {...props}
        id={field}
        ref={input}
        aria-invalid={!!problem || props["aria-invalid"]}
        aria-describedby={described.join(" ") || undefined}
        onBlur={(e) => {
          check(e.currentTarget);
          if (validateOnBlur(e)) touch(true);
          onBlur?.(e);
        }}
        onInvalid={(e) => {
          check(e.currentTarget);
          touch(true);
          onInvalid?.(e);
        }}
        onChange={(e) => {
          check(e.currentTarget);
          onChange?.(e);
        }}
      />
      {description && <Description id={field + "-note"}>{description}</Description>}
      <FieldError id={field + "-error"}>{problem}</FieldError>
    </div>
  );
}

type SearchFieldProps = Omit<InputProps, "type" | "value" | "defaultValue" | "trailing" | "onChange"> & {
  value?: string;
  defaultValue?: string;
  shortcut?: React.ReactNode;
  clearLabel?: string;
  onValueChange?: (query: string) => void;
  onSearch?: (query: string) => void;
};

function SearchField({
  shortcut,
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  clearLabel = "Clear search",
  wrapperClassName,
  onKeyDown,
  ref,
  ...props
}: SearchFieldProps) {
  const defaults = useComponentClass("Search field");
  const [query, update] = useControlState(value, defaultValue, onValueChange);
  const input = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => input.current!, []);
  useFormReset(input, () => {
    if (value === undefined) update(defaultValue);
  });
  const editable = !props.disabled && !props.readOnly;
  function clear() {
    update("");
    input.current?.focus();
  }
  return (
    <Input
      leading={<Search />}
      placeholder="Search…"
      aria-label="Search"
      {...props}
      wrapperClassName={cn(wrapperClassName, defaults)}
      ref={input}
      value={query}
      onChange={(e) => update(e.target.value)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.nativeEvent.isComposing) return;
        if (editable && e.key === "Escape" && query) {
          e.preventDefault();
          e.stopPropagation();
          clear();
        }
        if (e.key === "Enter" && onSearch) {
          e.preventDefault();
          onSearch(query);
        }
      }}
      trailing={query ? editable && <CloseButton size="xxsmall" aria-label={clearLabel} onClick={clear} /> : shortcut}
    />
  );
}

type OTPProps = Pick<
  TextFieldProps,
  "label" | "name" | "description" | "error" | "disabled" | "readOnly" | "required"
> & {
  length?: number;
  masked?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (code: string) => void;
  onComplete?: (code: string) => void;
};

function InputOTP({ value, defaultValue = "", length = 6, masked, onValueChange, onComplete, ...props }: OTPProps) {
  const defaults = useComponentClass("Input OTP");
  const count = Math.max(1, Math.trunc(length));
  const clean = (text: string) => text.replace(/[^0-9]/g, "").slice(0, count);
  const [code, setCode] = useControlState(value, clean(defaultValue), onValueChange);
  const input = React.useRef<HTMLInputElement>(null);
  useFormReset(input, () => {
    if (value === undefined) setCode(clean(defaultValue));
  });
  function update(text: string) {
    const next = clean(text);
    if (next === code) return;
    setCode(next);
    if (next.length === count) onComplete?.(next);
  }
  return (
    <TextField
      {...props}
      ref={input}
      value={clean(code)}
      inputMode="numeric"
      type={masked ? "password" : "text"}
      autoComplete="one-time-code"
      spellCheck={false}
      pattern={"[0-9]{" + count + "}"}
      className={cn("font-mono tabular-nums", defaults)}
      suffix={clean(code).length + "/" + count}
      validate={(v) => (v && v.length !== count ? "Enter all " + count + " digits." : undefined)}
      onChange={(e) => update(e.target.value)}
      onPaste={(e) => {
        if (props.readOnly || props.disabled) return;
        e.preventDefault();
        const digits = clean(e.clipboardData.getData("text"));
        if (!digits) return;
        const { selectionStart, selectionEnd } = e.currentTarget;
        update(
          digits.length === count
            ? digits
            : code.slice(0, selectionStart ?? 0) + digits + code.slice(selectionEnd ?? code.length),
        );
      }}
    />
  );
}

function ControlField({
  label,
  description,
  error,
  children,
  direction = "end",
}: {
  label: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
  direction?: "start" | "end";
}) {
  const defaults = useComponentClass("Control field");
  const uid = React.useId();
  const id = children.props.id ?? uid;
  const descriptionId = [children.props["aria-describedby"], description && id + "-note", error && id + "-error"]
    .filter(Boolean)
    .join(" ");
  const control = React.cloneElement(children, {
    id,
    "aria-invalid": !!error || children.props["aria-invalid"],
    "aria-describedby": descriptionId || undefined,
  });
  return (
    <div data-slot="control-field" className={cn("flex min-w-0 items-center gap-(--ds-space-3)", defaults)}>
      <div className="grid min-w-0 flex-1 gap-(--ds-space-1)">
        {direction === "start" ? (
          <Label htmlFor={id} className="min-w-0 cursor-pointer items-baseline">
            {/* The inherited line box keeps the control centered on line one at every type scale. */}
            <span className="grid shrink-0 place-items-center">
              <span aria-hidden className="invisible col-start-1 row-start-1">{"\u200b"}</span>
              <span className="col-start-1 row-start-1 grid place-items-center">{control}</span>
            </span>
            <span className="min-w-0 wrap-anywhere">{label}</span>
          </Label>
        ) : <Label htmlFor={id}>{label}</Label>}
        {description && <Description id={id + "-note"}>{description}</Description>}
        <FieldError id={id + "-error"}>{error}</FieldError>
      </div>
      {direction === "end" && control}
    </div>
  );
}

export { TextField, InputGroup, SearchField, InputOTP, ControlField };
export type { TextFieldProps, SearchFieldProps, OTPProps };
