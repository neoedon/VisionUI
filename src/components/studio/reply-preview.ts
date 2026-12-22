"use client";

import * as React from "react";
import type { Activity, Message, ResponseFeedback } from "@/components/ui/messaging";

// Only Studio simulates delivery. Published components render the text and
// progress supplied by the caller, without a second queue or a playback clock.
type Step = Pick<Activity, "id" | "phase" | "title" | "description">;
type Run = {
  step: number;
  elapsed: number;
  text: string;
  state: "running" | "stopped" | "failed" | "done";
  feedback: ResponseFeedback;
};
type Progress = NonNullable<Message["progress"]>;
const initial: Run = { step: 0, elapsed: 0, text: "", state: "running", feedback: null };

// Send the examples' inline markup and list markers with their content.
// Short groups of Chinese characters need no intervening spaces.
function* previewEvents(source: string, writing: number) {
  for (let step = 1; step < writing; step++) yield { step, text: "", delay: 1000 };
  let text = "";
  const words = source.match(/\s*(?:- )?(?:\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)]+\)|\p{Script=Han}{1,2}|[^\s\p{Script=Han}]+)[.,!?，。！？、]*/gu) ?? [];
  for (let i = 0; i < words.length; i++) {
    let chunk = words[i];
    if (i % 3 === 0 && words[i + 1]?.startsWith(" ") && !/[,.!?]$/.test(chunk)) chunk += words[++i];
    const delay = /[.!?。！？]$/.test(chunk) ? 380 : /[,，、]$/.test(chunk) ? 240 : 125 + (i % 3) * 25;
    text += chunk;
    yield { step: writing, text, delay };
  }
}

export function useReplyPreview(steps: readonly Step[], sample?: string, failed = false) {
  const [runs, setRuns] = React.useState<Record<string, Run>>(
    sample ? { sample: failed ? { ...initial, step: 1, elapsed: 1, state: "failed" } : initial } : {},
  );
  const timers = React.useRef(new Map<string, number>());
  const schedule = React.useCallback((id: string, source: string) => {
    const jobs = timers.current;
    window.clearTimeout(jobs.get(id));
    const started = performance.now();
    const stream = previewEvents(source, steps.length - 1);
    function next(delay: number) {
      const timer = window.setTimeout(() => {
        if (jobs.get(id) !== timer) return;
        const elapsed = Math.floor((performance.now() - started) / 1000);
        const event = stream.next().value;
        const update: Run = event
          ? { ...initial, elapsed, step: event.step, text: event.text }
          : { ...initial, elapsed, step: steps.length, text: source, state: "done" };
        setRuns((old) => ({ ...old, [id]: update }));
        if (event) next(event.delay);
        else jobs.delete(id);
      }, delay);
      jobs.set(id, timer);
    }
    next(1000);
  }, [steps.length]);

  React.useEffect(() => {
    const jobs = timers.current;
    if (sample && !failed) schedule("sample", sample);
    return () => {
      jobs.forEach((timer) => window.clearTimeout(timer));
      jobs.clear();
    };
  }, [schedule, sample, failed]);

  function start(id: string, source: string) {
    setRuns((old) => ({ ...old, [id]: initial }));
    schedule(id, source);
  }
  function response(id: string, source: string) {
    const run = runs[id];
    if (!run) return;
    const progress: Progress = {
      elapsed: run.elapsed,
      steps: steps.map((step, index) => ({
        ...step,
        state: index < run.step ? "done" : index > run.step ? "waiting" : run.state,
      })),
      onCancel: () => {
        window.clearTimeout(timers.current.get(id));
        timers.current.delete(id);
        setRuns((old) => ({ ...old, [id]: { ...run, state: "stopped" } }));
      },
      onRetry: () => start(id, source),
    };
    return {
      progress,
      text: run.text,
      streaming: run.state === "running",
      complete: run.state === "done",
      feedback: run.feedback,
      onFeedback: (feedback: ResponseFeedback) => {
        setRuns((old) => ({ ...old, [id]: { ...old[id], feedback } }));
      },
    };
  }
  return { start, response, visible: (id: string, source: string) => runs[id]?.text ?? source };
}
