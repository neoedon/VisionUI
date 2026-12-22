"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Place = { key: string; type: string; text: string; digit: boolean };

// The units column stays the units column when grouping changes. Keep the
// localized glyphs from Intl, including non-Latin digits and accounting signs.
function numberPlaces(parts: Intl.NumberFormatPart[]): Place[] {
  const counts = new Map<string, number>();
  const places: Place[] = [];
  for (const { type, value } of parts.slice().reverse()) {
    const digit = type === "integer" || type === "fraction";
    const glyphs = digit ? Array.from(value) : [value];
    for (let i = glyphs.length - 1; i >= 0; i--) {
      const position = counts.get(type) ?? 0;
      counts.set(type, position + 1);
      places.push({ key: type + (type === "fraction" ? i : position), type, text: glyphs[i], digit });
    }
  }
  return places.reverse();
}

type Column = Place & { from?: string; flipped?: boolean; entering?: boolean; leaving?: boolean; up?: boolean };
function changePlaces(before: Column[], next: Place[], up: boolean): Column[] {
  const prior = new Map(before.map((place) => [place.key, place]));
  const columns: Column[] = next.map((place) => {
    const old = prior.get(place.key);
    if (!old) return { ...place, entering: true, up };
    if (old.text === place.text) return old.leaving ? { ...old, leaving: false } : old;
    if (!place.digit) return place;
    // A continuous drag retargets the incoming face. Reversing direction
    // swaps the two faces, so CSS can reverse the transition in flight.
    const continuing = old.up === up && old.from !== undefined;
    return {
      ...place, up,
      from: continuing ? old.from : old.text,
      flipped: continuing ? old.flipped : !old.flipped,
    };
  });
  // Keep removed places beside their original neighbours until their tracks close.
  const indices = new Map(next.map((place, i) => [place.key, i]));
  let index = columns.length;
  for (let i = before.length - 1; i >= 0; i--) {
    const place = before[i];
    const position = indices.get(place.key);
    if (position !== undefined) index = position;
    else columns.splice(index, 0, { ...place, leaving: true, entering: false });
  }
  return columns;
}

// Each place settles independently. A late carry must not stall the next
// turn of the units column while someone continues to drag the slider.
const NumberColumn = React.memo(function NumberColumn({
  column, settle,
}: { column: Column; settle: (key: string) => void }) {
  const { key, type, text, digit, from, flipped, entering, leaving, up } = column;
  const root = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    if (!root.current || (!entering && !leaving && from === undefined)) return;
    let current = true;
    const animations = root.current.getAnimations({ subtree: true });
    // With reduced motion or zero duration there are no transitions to await.
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) settle(key);
    });
    return () => { current = false; };
  }, [key, from, flipped, entering, leaving, settle]);

  return (
    <span
      ref={root}
      data-number-part={type}
      className={cn(
        "grid shrink-0 motion-safe:transition-all motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
        leaving ? "grid-cols-[minmax(0,0fr)] opacity-0" : "grid-cols-[minmax(0,1fr)]",
        entering && "motion-safe:starting:grid-cols-[minmax(0,0fr)] motion-safe:starting:opacity-0",
      )}
    >
      <span className={cn("grid min-w-0 overflow-hidden", digit && (from !== undefined || entering) && "mask-t-from-80% mask-b-from-80%")}>
        {from !== undefined && (
          <span
            key={flipped ? "a" : "b"}
            className={cn(
              "col-start-1 row-start-1 opacity-0 motion-safe:transition motion-safe:duration-(--ds-duration-normal) motion-safe:ease-out",
              up ? "-translate-y-full" : "translate-y-full",
            )}
          >
            {from}
          </span>
        )}
        <span
          key={flipped ? "b" : "a"}
          className={cn(
            "col-start-1 row-start-1",
            digit && "motion-safe:transition motion-safe:duration-(--ds-duration-normal) motion-safe:ease-out",
            digit && (from !== undefined || entering) &&
              (up ? "motion-safe:starting:translate-y-full" : "motion-safe:starting:-translate-y-full"),
          )}
        >
          {text}
        </span>
      </span>
    </span>
  );
});

export function RollingNumber({ value, parts }: { value: number; parts: Intl.NumberFormatPart[] }) {
  const text = parts.map((part) => part.value).join("");
  const [frame, setFrame] = React.useState<{ value: number; text: string; columns: Column[] }>(
    () => ({ value, text, columns: numberPlaces(parts) }),
  );
  if (frame.text !== text) {
    const next = numberPlaces(parts);
    setFrame({
      value, text,
      columns: frame.value === value ? next : changePlaces(frame.columns, next, value > frame.value),
    });
  }
  const settle = React.useCallback((key: string) => {
    setFrame((prev) => ({
      ...prev,
      columns: prev.columns.flatMap((place) => {
        if (place.key !== key) return place;
        if (place.leaving) return [];
        const { type, text, digit, flipped } = place;
        return { key, type, text, digit, flipped };
      }),
    }));
  }, []);

  return (
    <span className="relative inline-block">
      <span aria-hidden dir="ltr" data-slot="number-roll" className="pointer-events-none inline-flex whitespace-pre-wrap select-none forced-colors:invisible">
        {frame.columns.map((column) => <NumberColumn key={column.key} column={column} settle={settle} />)}
      </span>
      {/* Keep a single, selectable localized string for copy and assistive technology. */}
      <span className="absolute inset-0 text-transparent whitespace-nowrap forced-colors:text-fg">{text}</span>
    </span>
  );
}
