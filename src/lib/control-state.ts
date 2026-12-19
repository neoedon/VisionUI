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

// Uncontrolled layout preferences follow browser storage, including other tabs.
// When storage is unavailable, keep the in-memory value for this session.
const preferenceEvent = "visionui-preference";
export function usePreference<T extends boolean | number>(
  key: string | undefined,
  value: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
) {
  const [session, setSession] = React.useState({ key, value: initial });
  const subscribe = React.useCallback(
    (notify: () => void) => {
      if (!key || value !== undefined) return () => {};
      const sync = (event: Event) => {
        if (
          event instanceof StorageEvent
            ? event.key === null || event.key === key
            : (event as CustomEvent).detail === key
        )
          notify();
      };
      window.addEventListener("storage", sync);
      window.addEventListener(preferenceEvent, sync);
      return () => {
        window.removeEventListener("storage", sync);
        window.removeEventListener(preferenceEvent, sync);
      };
    },
    [key, value],
  );
  const read = () => {
    if (value !== undefined) return value;
    const local = key === session.key ? session.value : initial;
    if (!key) return local;
    try {
      const raw = localStorage.getItem(key);
      const next: unknown = raw === null ? local : JSON.parse(raw);
      return typeof next === typeof initial ? (next as T) : local;
    } catch {
      return local;
    }
  };
  const current = React.useSyncExternalStore(subscribe, read, () => value ?? initial);
  const update = React.useCallback(
    (next: T) => {
      if (value === undefined) {
        if (key) {
          try {
            localStorage.setItem(key, JSON.stringify(next));
            window.dispatchEvent(new CustomEvent(preferenceEvent, { detail: key }));
          } catch {
            setSession({ key, value: next });
          }
        } else setSession({ key, value: next });
      }
      onChange?.(next);
    },
    [key, value, onChange],
  );
  return [current, update] as const;
}
// Measure rendered rows rather than assuming a height for text, controls or expanded content.
export function useRows<T>(
  rows: readonly T[],
  key: (row: T) => string,
  virtual: boolean | undefined,
  kind: "table" | "list",
) {
  const host = React.useRef<HTMLDivElement>(null);
  const [window, setWindow] = React.useState({ top: 0, height: 0 });
  const [heights, measure] = React.useState(new Map<string, number>());
  const estimate = heights.values().next().value ?? 0;
  const offsets = React.useMemo(() => {
    const result = [0];
    if (virtual) for (const row of rows) result.push(result.at(-1)! + (heights.get(key(row)) ?? estimate));
    return result;
  }, [virtual, rows, heights, key, estimate]);
  function firstPast(top: number) {
    let low = 0,
      high = offsets.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (offsets[mid] <= top) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  const start = virtual && estimate ? Math.max(0, firstPast(window.top) - 6) : 0;
  const last = virtual ? firstPast(window.top + window.height) : -1;
  const end = !virtual ? rows.length : !estimate ? Math.min(12, rows.length) : Math.min(last + 5, rows.length);
  React.useLayoutEffect(() => {
    const region = host.current;
    if (!region || !virtual) return;
    const selector = kind === "table" ? ":scope > table > tbody > tr" : ":scope > [role=option]";
    const sync = () =>
      setWindow((prev) =>
        prev.top === region.scrollTop && prev.height === region.clientHeight
          ? prev
          : { top: region.scrollTop, height: region.clientHeight },
      );
    const observer = new ResizeObserver(() => {
      sync();
      measure((prev) => {
        let next = prev;
        for (const tr of region.querySelectorAll<HTMLElement>(selector + "[data-row]")) {
          const id = tr.dataset.row!;
          const details = tr.nextElementSibling;
          const h =
            tr.offsetHeight + (details?.hasAttribute("data-detail") ? (details as HTMLElement).offsetHeight : 0);
          if (h && h !== prev.get(id)) {
            if (next === prev) next = new Map(prev);
            next.set(id, h);
          }
        }
        return next;
      });
    });
    observer.observe(region);
    region.querySelectorAll(selector).forEach((row) => observer.observe(row));
    region.addEventListener("scroll", sync);
    return () => {
      observer.disconnect();
      region.removeEventListener("scroll", sync);
    };
  }, [virtual, start, end, rows, kind]);
  return {
    host,
    offsets,
    start,
    end,
    before: offsets[start] ?? 0,
    after: virtual ? offsets.at(-1)! - offsets[end] : 0,
  };
}

// Positive travel advances toward the logical end. Nested controls own their gestures.
export function useHorizontalSwipe(
  onSwipe: (step: number) => void,
  options: { disabled?: boolean; onTap?: () => void; onDrag?: (distance: number) => void; threshold?: number } = {},
) {
  const start = React.useRef<{ x: number; y: number; width: number; sign: number; id: number } | null>(null);
  const { disabled, onTap, onDrag, threshold = 1 / 6 } = options;
  function clear(e: React.PointerEvent<HTMLDivElement>) {
    if (start.current?.id !== e.pointerId) return;
    start.current = null;
    onDrag?.(0);
  }
  function distance(e: React.PointerEvent<HTMLDivElement>) {
    const pos = start.current;
    if (!pos || e.pointerId !== pos.id || disabled) return;
    const dx = (pos.x - e.clientX) * pos.sign;
    const dy = Math.abs(pos.y - e.clientY);
    if (dy > Math.abs(dx)) return;
    return dx / pos.width;
  }
  return {
    "data-swipe-region": "",
    onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      const target = e.target as Element;
      if (
        disabled ||
        !e.isPrimary ||
        e.button !== 0 ||
        !e.currentTarget.clientWidth ||
        target.closest("[data-swipe-region]") !== e.currentTarget ||
        target.closest(
          "button,input,textarea,select,a,[contenteditable=true],[role=slider],[role=spinbutton],[role=separator]",
        )
      )
        return;
      const sign = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
      start.current = { x: e.clientX, y: e.clientY, width: e.currentTarget.clientWidth, id: e.pointerId, sign };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      if (onDrag && start.current?.id === e.pointerId) onDrag(distance(e) ?? 0);
    },
    onPointerCancel: clear,
    onLostPointerCapture: clear,
    onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
      const fraction = distance(e);
      clear(e);
      if (fraction === undefined) return;
      if (fraction === 0) onTap?.();
      else if (Math.abs(fraction) >= threshold) onSwipe(Math.sign(fraction));
    },
  };
}
