"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useComponentClass } from "./component-defaults";

// A host can give every nested copy action (including portals) one feedback channel.
const CopyFeedback = React.createContext<((success: boolean) => void) | undefined>(undefined);

function useCopy(timeout = 1600) {
  const report = React.useContext(CopyFeedback);
  const [state, set] = React.useState<"idle" | "copied" | "error">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = React.useCallback(
    async (text: string) => {
      clearTimeout(timer.current);
      try {
        await navigator.clipboard.writeText(text);
        if (report) return report(true);
        set("copied");
      } catch {
        if (report) return report(false);
        set("error");
      }
      clearTimeout(timer.current);
      timer.current = setTimeout(() => set("idle"), timeout);
    },
    [timeout, report],
  );
  return { copy, copied: state === "copied", failed: state === "error" };
}

function CopyButton({
  text,
  label = "Copy",
  iconOnly,
  className,
  ...props
}: { text: string | (() => string); label?: string } & Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const defaults = useComponentClass("Copy button");
  const { copied, failed, copy } = useCopy();
  return (
    <Button
      type="button"
      iconOnly={iconOnly}
      aria-label={iconOnly ? label : undefined}
      className={cn(!iconOnly && "min-w-0 max-w-full whitespace-normal wrap-anywhere", className)}
      {...props}
      onClick={() => copy(typeof text === "function" ? text() : text)}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span aria-live="polite" className={iconOnly ? "sr-only" : defaults}>
        {copied ? "Copied" : failed ? "Copy failed" : label}
      </span>
    </Button>
  );
}
export { CopyButton, CopyFeedback, useCopy };
