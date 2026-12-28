"use client";

import * as React from "react";

// Keep independent template documents. A fresh render starts with the same
// sample on server and client, then subscribes to the saved browser document.
const memory = new Map<string, string>();
const signal = "visionui:template-document";
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(signal, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(signal, notify);
  };
}
export function useTemplateDocument<T>(name: string, initial: T, accepts: (value: unknown) => value is T) {
  const key = "visionui.template." + name + ".v1";
  const read = () => {
    if (memory.has(key)) return memory.get(key)!;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  function decode(raw: string | null) {
    try {
      const parsed: unknown = JSON.parse(raw ?? "null");
      if (accepts(parsed)) return parsed;
    } catch {
      /* invalid or older document */
    }
    return initial;
  }
  const raw = React.useSyncExternalStore(subscribe, read, () => null);
  function update(next: T | ((previous: T) => T)) {
    const value = typeof next === "function" ? (next as (previous: T) => T)(decode(read())) : next;
    const json = JSON.stringify(value);
    try {
      localStorage.setItem(key, json);
      memory.delete(key);
    } catch {
      memory.set(key, json);
    }
    window.dispatchEvent(new Event(signal));
  }
  return [decode(raw), update] as const;
}
export function textMap(value: unknown): value is Record<string, string> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.values(value).every((v) => typeof v === "string")
  );
}
export function textList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}
