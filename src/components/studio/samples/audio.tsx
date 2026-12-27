"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { AudioPlayer, MicSelector, SpeechInput, Waveform, VoiceVisualizer, type VoiceState } from "@/components/ui/audio";
import { ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Surface } from "@/components/ui/surface";
import { SampleAudio } from "../sample-audio";
const samples = Array.from({ length: 48 }, (_, i) => 0.15 + 0.82 * Math.abs(Math.sin(i * 0.72) * Math.cos(i * 0.18)));
function Monitor() {
  const [state, change] = React.useState<VoiceState>("listening");
  const [n, set] = React.useState(0);
  React.useEffect(() => {
    if (state !== "listening") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function update() {
      clearInterval(timer);
      if (!reduced.matches) timer = window.setInterval(() => set((i) => (i + 1) % samples.length), 120);
    }
    update();
    reduced.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      clearInterval(timer);
    };
  }, [state]);
  return (
    <Surface flow="stack">
      <Surface flow="summary">
        <ToggleButtonGroup type="single" aria-label="Voice state" value={state} onValueChange={(v) => { if (v) change(v as VoiceState); }}>
          <ToggleButton value="idle">Idle</ToggleButton>
          <ToggleButton value="listening">Listening</ToggleButton>
          <ToggleButton value="processing">Processing</ToggleButton>
          <ToggleButton value="speaking">Speaking</ToggleButton>
        </ToggleButtonGroup>
      </Surface>
      <VoiceVisualizer state={state} label={state === "listening" ? "Listening · Simulated input" : undefined} samples={[...samples.slice(n), ...samples.slice(0, n)]} />
    </Surface>
  );
}

export const audioSamples = {
  "Audio player": {
    wide: true,
    usage: <SampleAudio />,
    examples: [
      { label: "Waveform playback", content: <SampleAudio voice /> },
      { label: "One recording", content: <SampleAudio single /> },
      { label: "Empty playlist", content: <AudioPlayer tracks={[]} /> },
    ],
  },
  "Mic selector": {
    wide: true,
    usage: <MicSelector />,
    examples: [{ label: "Locked during capture", content: <MicSelector disabled /> }],
  },
  Waveform: {
    wide: true,
    usage: <SampleAudio voice />,
    examples: [
      { label: "Partial progress", content: <Waveform samples={samples} progress={0.4} /> },
      { label: "Complete", content: <Waveform samples={samples} /> },
    ],
  },
  "Voice visualizer": {
    wide: true,
    usage: <Monitor />,
    examples: [{ label: "Frozen input", content: <VoiceVisualizer samples={samples} /> }],
  },
  "Speech input": {
    wide: true,
    usage: <SpeechInput label="Record note" />,
    examples: [{ label: "Disabled", content: <SpeechInput disabled /> }],
  },
} satisfies Record<string, Samples>;
