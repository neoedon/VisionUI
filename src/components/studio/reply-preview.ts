"use client";

import * as React from "react";
import type { Activity, Message } from "@/components/ui/messaging";

// Only Studio plays a sequence of preset events. Published components take
// the current step and elapsed time from the task that owns the reply.
type Step = Pick<Activity, "id" | "phase" | "title" | "description">;
type Run = { elapsed: number; stopped?: boolean; failed?: boolean };
type Progress = NonNullable<Message["progress"]>;

export function useReplyPreview(steps: readonly Step[], sample?: "auto" | "failed") {
  const secondsPerStep = sample ? 2 : 1;
  const duration = steps.length * secondsPerStep;
  const [runs, setRuns] = React.useState<Record<string, Run>>(
    sample ? { sample: { elapsed: sample === "failed" ? secondsPerStep : 0, failed: sample === "failed" } } : {},
  );
  const timers = React.useRef(new Map<string, number>());
  const schedule = React.useCallback((id: string) => {
    const jobs = timers.current;
    window.clearInterval(jobs.get(id));
    const started = performance.now();
    const timer = window.setInterval(() => {
      if (jobs.get(id) !== timer) return;
      const elapsed = Math.min(duration, Math.round((performance.now() - started) / 1000));
      if (elapsed === duration) {
        window.clearInterval(timer);
        jobs.delete(id);
      }
      setRuns((old) => ({ ...old, [id]: { elapsed } }));
    }, 1000);
    jobs.set(id, timer);
  }, [duration]);
  React.useEffect(() => {
    const jobs = timers.current;
    if (sample === "auto") schedule("sample");
    return () => {
      jobs.forEach((timer) => window.clearInterval(timer));
      jobs.clear();
    };
  }, [schedule, sample]);

  function start(id: string) {
    setRuns((old) => ({ ...old, [id]: { elapsed: 0 } }));
    schedule(id);
  }
  function progress(id: string): Progress | undefined {
    const run = runs[id];
    if (!run) return;
    const { elapsed, failed, stopped } = run;
    const current = Math.floor(elapsed / secondsPerStep);
    return {
      elapsed,
      steps: steps.map((step, index) => ({
        ...step,
        state: index < current ? "done" : index > current ? "waiting"
          : failed ? "failed" : stopped ? "stopped" : "running",
      })),
      onCancel: () => {
        window.clearInterval(timers.current.get(id));
        timers.current.delete(id);
        setRuns((old) => ({ ...old, [id]: { ...old[id], stopped: true } }));
      },
      onRetry: () => start(id),
    };
  }
  return { start, progress, ready: (id: string) => !runs[id] || runs[id].elapsed === duration };
}
