"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import { useComponentClass } from "./component-defaults";
import { FieldMessage } from "./label";

type Constraint = () => HTMLElement | undefined;
const Validation = React.createContext<Set<Constraint> | null>(null);

// Custom composites participate in the same submission as native text fields.
function useFormConstraint(check: Constraint) {
  const checks = React.useContext(Validation);
  React.useEffect(() => {
    checks?.add(check);
    return () => {
      checks?.delete(check);
    };
  }, [check, checks]);
}

function useFormReset<T extends HTMLElement>(ref: React.RefObject<T | null>, reset: () => void) {
  React.useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [ref, reset]);
}

// Keep a pointer press on the submit/reset button when a new message changes row height.
// Submission itself always reveals the error through the invalid event.
function validateOnBlur(event: React.FocusEvent<HTMLInputElement>) {
  const target = event.relatedTarget;
  return !(
    target instanceof HTMLButtonElement &&
    target.form &&
    target.form === event.currentTarget.form &&
    target.type !== "button" &&
    target.matches(":active")
  );
}

type FormProps = Omit<React.ComponentProps<"form">, "noValidate"> & {
  onValidSubmit?: (data: FormData) => void;
};

function Form({ className, onSubmit, onValidSubmit, ...props }: FormProps) {
  const defaults = useComponentClass("Form");
  const [checks] = React.useState(() => new Set<Constraint>());
  return (
    <Validation.Provider value={checks}>
      <form
        data-slot="form"
        {...props}
        noValidate
        className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-4)", className, defaults)}
        onSubmit={(event) => {
          const form = event.currentTarget;
          const valid = form.checkValidity();
          const invalid = Array.from(checks, (check) => check()).filter((node): node is HTMLElement => !!node);
          if (!valid || invalid.length) {
            event.preventDefault();
            const first = form.querySelector<HTMLElement>(":is(input, textarea, button):invalid");
            if (first) invalid.push(first);
            invalid.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
            invalid[0]?.focus();
            return;
          }
          if (onValidSubmit) event.preventDefault();
          onSubmit?.(event);
          onValidSubmit?.(
            new FormData(form, event.nativeEvent instanceof SubmitEvent ? event.nativeEvent.submitter : null),
          );
        }}
      />
    </Validation.Provider>
  );
}

function Fieldset({
  legend,
  children,
  className,
  ...props
}: React.ComponentProps<"fieldset"> & { legend?: React.ReactNode }) {
  const gap = useComponentClass("Fieldset");
  return (
    <fieldset data-slot="fieldset" className={cn("min-w-0", className)} {...props}>
      {legend != null && <legend className="pb-(--ds-space-2) text-ui-sm text-fg">{legend}</legend>}
      <div className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", gap)}>{children}</div>
    </fieldset>
  );
}

function Description({ className, ...props }: React.ComponentProps<"p">) {
  const defaults = useComponentClass("Description");
  return <FieldMessage {...props} data-slot="description" className={cn(className, defaults)} />;
}

function FieldError({ className, children, ...props }: React.ComponentProps<"p">) {
  const defaults = useComponentClass("Field error");
  if (!children) return null;
  return (
    <FieldMessage role="alert" {...props} hasError data-slot="field-error" className={cn(className, defaults)}>
      {children}
    </FieldMessage>
  );
}

function ErrorMessage({
  errors,
  title = "Check the following",
  onDismiss,
}: {
  errors: readonly string[];
  title?: string;
  onDismiss?: () => void;
}) {
  const defaults = useComponentClass("Error message");
  const issues = errors.filter(Boolean);
  if (!issues.length) return null;
  return (
    <Alert status="danger" onDismiss={onDismiss}>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <ul data-slot="error-message" className={cn("grid gap-(--ds-space-1)", defaults)}>
          {issues.map((issue, i) => (
            <li key={i}>{issue}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}

export { Form, Fieldset, Description, FieldError, ErrorMessage, useFormConstraint, useFormReset, validateOnBlur };
export type { FormProps };
