"use client";

import * as React from "react";

// Controlled values stay owned by the caller, including an empty value or false.
export function useControlState<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [internal, setInternal] = React.useState(initial);
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInternal(next);
      onChange?.(next);
    },
    [value, onChange],
  );
  return [value === undefined ? internal : value, set] as const;
}
