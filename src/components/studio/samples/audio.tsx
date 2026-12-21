"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { AudioPlayer, MicSelector, SpeechInput, Waveform, VoiceVisualizer } from "@/components/ui/audio";
import { SampleAudio } from "../sample-audio";
const samples = Array.from({ length: 48 }, (_, i) => 0.15 + 0.82 * Math.abs(Math.sin(i * 0.72) * Math.cos(i * 0.18)));
function Monitor() {
  const [n, set] = React.useState(0);
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => set((i) => (i + 1) % samples.length), 120);
    return () => clearInterval(timer);
  }, []);
  return <VoiceVisualizer label="Simulated input" samples={[...samples.slice(n), ...samples.slice(0, n)]} />;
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
