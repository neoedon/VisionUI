"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Progress } from "./misc";
import { ProgressCircle } from "./metrics";
import { Description } from "./form";

function Spinner({
  label = "Loading",
  showLabel,
  size = "medium",
}: {
  label?: string;
  showLabel?: boolean;
  size?: "small" | "medium" | "large";
}) {
  const defaults = useComponentClass("Spinner");
  const sizes = { small: "size-(--ds-icon-size)", medium: "size-(--ds-icon-field)", large: "size-8" };
  return (
    <span role="status" className={cn("inline-flex items-center gap-(--ds-space-2) text-body-sm text-fg", defaults)}>
      <LoaderCircle aria-hidden className={cn("shrink-0 motion-safe:animate-spin", sizes[size])} />
      <span className={showLabel ? undefined : "sr-only"}>{label}</span>
    </span>
  );
}

function Skeleton({
  shape = "line",
  animated = true,
  children,
  loaded = false,
}: {
  shape?: "line" | "circle" | "block";
  animated?: boolean;
  loaded?: boolean;
  children?: React.ReactNode;
}) {
  const defaults = useComponentClass("Skeleton");
  const shapes = { line: "h-4 w-full", circle: "size-10 shrink-0 rounded-full", block: "aspect-video w-full" };
  if (loaded) return <>{children}</>;
  return (
    <span
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "block rounded-md bg-track",
        animated && "motion-safe:animate-pulse",
        children ? "overflow-hidden" : shapes[shape],
        defaults,
      )}
    >
      {children && (
        <span className="invisible block" inert>
          {children}
        </span>
      )}
    </span>
  );
}

function SkeletonGroup({
  count = 3,
  avatar,
  label = "Loading",
  animated = true,
}: {
  count?: number;
  avatar?: boolean;
  label?: string;
  animated?: boolean;
}) {
  const defaults = useComponentClass("Skeleton group");
  return (
    <div
      data-slot="skeleton-group"
      role="status"
      className={cn("flex min-w-0 items-center gap-(--ds-space-3)", defaults)}
    >
      <span className="sr-only">{label}</span>
      {avatar && <Skeleton animated={animated} shape="circle" />}
      <div className="grid min-w-0 flex-1 gap-(--ds-space-2)">
        {Array.from({ length: count }, (_, i) => (
          <Skeleton animated={animated} key={i} />
        ))}
      </div>
    </div>
  );
}

function Loader({
  label = "Loading",
  value,
  variant = "bar",
}: {
  label?: string;
  value?: number;
  variant?: "bar" | "circle" | "skeleton";
}) {
  const defaults = useComponentClass("Loader");
  return (
    <div data-slot="loader" className={cn("grid min-w-0 gap-(--ds-space-2)", defaults)}>
      {variant === "skeleton" ? (
        <SkeletonGroup avatar label={label} />
      ) : variant === "circle" ? (
        <ProgressCircle label={label} value={value ?? 0} indeterminate={value === undefined} />
      ) : value !== undefined ? (
        <Progress aria-label={label} value={value} />
      ) : (
        <Spinner label={label} />
      )}
      <Description>{label}</Description>
    </div>
  );
}

export { Spinner, Skeleton, SkeletonGroup, Loader };
