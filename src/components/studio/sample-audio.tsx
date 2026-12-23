"use client";

import * as React from "react";
import { AudioPlayer, audioPeaks, type Track } from "@/components/ui/audio";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Spinner } from "@/components/ui/loading";

// Each demo track is synthesized locally. No network, media permissions or licensed recordings.
export function synthesizeTrack(notes: number[], voice: boolean) {
  const rate = 12000,
    frames = notes.length * rate * (voice ? 3 : 1);
  const pcm = voice ? new Float32Array(frames) : undefined;
  const bytes = new ArrayBuffer(44 + frames * 2),
    view = new DataView(bytes);
  const word = (offset: number, s: string) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  word(0, "RIFF");
  view.setUint32(4, bytes.byteLength - 8, true);
  word(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, 2 * rate, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, "data");
  view.setUint32(40, frames * 2, true);
  for (let j = 0; j < frames; j++) {
    const t = j / rate,
      beat = t * 2;
    const f = notes[Math.floor(beat) % notes.length] * (beat >= notes.length ? 1.5 : 1);
    const a = 2 * Math.PI * t * f;
    const pulse = Math.sin(Math.PI * (beat % 1)) ** 2;
    const envelope = voice ? 0.18 + 0.82 * Math.abs(Math.sin(t * 0.83) * Math.cos(t * 1.45)) : 1;
    const sample = pulse * envelope * (Math.sin(a) + 0.3 * Math.sin(a * 2) + 0.15 * Math.sin(a * 3));
    if (pcm) pcm[j] = sample;
    view.setInt16(44 + j * 2, 3600 * sample, true);
  }
  return { src: URL.createObjectURL(new Blob([bytes], { type: "audio/wav" })), samples: pcm && audioPeaks(pcm) };
}

export function SampleAudio({ single = false, cover = false, voice = false }: { single?: boolean; cover?: boolean; voice?: boolean }) {
  const [tracks, load] = React.useState<Track[]>([]);
  React.useEffect(() => {
    const records = [
      { title: "Slow Tide", gradient: "dusk", notes: [196, 247, 294, 370, 294, 247, 220, 196] },
      { title: "Paper Skies", gradient: "midnight", notes: [262, 330, 392, 494, 440, 392, 330, 294] },
      { title: "Long Way Round", gradient: "clear-sky", notes: [294, 330, 370, 440, 494, 440, 370, 330] },
    ] as const;
    let playlist: Track[] = [];
    const frame = requestAnimationFrame(() => {
      playlist = records.slice(0, single || voice ? 1 : records.length).map((r) => ({
        title: voice ? "Voice note" : r.title,
        ...synthesizeTrack([...r.notes], voice),
        artist: voice ? undefined : "Studio demo · Synthesized locally",
        cover: cover ? <ImagePlaceholder gradient={r.gradient} frame="cover" /> : undefined,
      }));
      load(playlist);
    });
    return () => {
      cancelAnimationFrame(frame);
      playlist.forEach((track) => URL.revokeObjectURL(track.src));
    };
  }, [single, cover, voice]);
  return tracks.length ? <AudioPlayer tracks={tracks} /> : <Spinner />;
}
