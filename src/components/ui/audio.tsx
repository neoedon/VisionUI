"use client";

import * as React from "react";
import { Mic, Pause, Play, RefreshCw, Repeat, Shuffle, SkipBack, SkipForward, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { waveformBarWidth } from "@/lib/component-options";
import { useComponentChoice, useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { ButtonGroup, ToggleButton } from "./button-group";
import { InlineSelect } from "./action-menu";
import { FieldError } from "./form";
import { Slider } from "./slider";
import { EmptyState, Typography } from "./surface";

type Track = { title: string; src: string; artist?: string; cover?: React.ReactNode };
const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
function AudioPlayer({
  tracks,
  initial = 0,
  onTrackChange,
}: {
  tracks: readonly Track[];
  initial?: number;
  onTrackChange?: (i: number) => void;
}) {
  const defaults = useComponentClass("Audio player");
  const [index, set] = React.useState(initial);
  const i = Math.max(0, Math.min(index, tracks.length - 1));
  if (!tracks.length) return <EmptyState title="No audio" />;
  return (
    <div data-slot="audio-player" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
      <Playlist
        key={tracks.map((t) => t.src).join("|")}
        track={tracks[i]}
        hasNext={tracks.length > 1}
        onSkip={(by, shuffle) => {
          const next =
            (i + (shuffle ? 1 + Math.floor(Math.random() * (tracks.length - 1)) : by) + tracks.length) % tracks.length;
          set(next);
          onTrackChange?.(next);
        }}
      />
    </div>
  );
}
function Playlist({
  track,
  hasNext,
  onSkip,
}: {
  track: Track;
  hasNext: boolean;
  onSkip: (by: number, shuffle: boolean) => void;
}) {
  const audio = React.useRef<HTMLAudioElement>(null);
  const resume = React.useRef(false);
  const [playing, play] = React.useState(false),
    [shuffle, mix] = React.useState(false),
    [loop, repeat] = React.useState(false);
  const [position, seek] = React.useState(0),
    [duration, set] = React.useState(0);
  const [error, fail] = React.useState(false);
  function start() {
    const el = audio.current!;
    fail(false);
    void el.play().catch((e) => {
      if (e.name !== "AbortError") fail(true);
    });
  }
  function skip(by: number, auto = false) {
    resume.current = auto || playing;
    seek(0);
    set(0);
    fail(false);
    onSkip(by, shuffle);
  }
  function durationChanged(el: HTMLAudioElement) {
    if (Number.isFinite(el.duration)) set(el.duration);
  }
  return (
    <>
      {track.cover}
      <audio
        ref={audio}
        src={track.src}
        loop={loop}
        preload="metadata"
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onDurationChange={(e) => durationChanged(e.currentTarget)}
        onLoadedMetadata={(e) => {
          durationChanged(e.currentTarget);
          if (resume.current) {
            resume.current = false;
            start();
          }
        }}
        onEnded={() => {
          if (hasNext) skip(1, true);
          else play(false);
        }}
        onError={() => {
          fail(true);
          play(false);
        }}
      />
      <Typography variant="label">{track.title}</Typography>
      {track.artist && <Typography variant="caption">{track.artist}</Typography>}
      <Slider
        aria-label="Seek"
        value={[position]}
        max={duration || 1}
        step={0.1}
        disabled={!duration}
        onValueChange={([n]) => {
          audio.current!.currentTime = n;
          seek(n);
        }}
      />
      <div className="flex justify-between gap-(--ds-space-2) font-mono text-body-xs text-fg-muted">
        <span>{clock(position)}</span>
        <span>{duration ? clock(duration) : "—"}</span>
      </div>
      <ButtonGroup className="items-center justify-center">
        {hasNext && (
          <>
            <ToggleButton iconOnly aria-label="Shuffle" pressed={shuffle} onPressedChange={mix}>
              <Shuffle />
            </ToggleButton>
            <Button
              type="button"
              iconOnly
              variant="neutral"
              mode="ghost"
              size="small"
              aria-label="Previous track"
              onClick={() => skip(-1)}
            >
              <SkipBack />
            </Button>
          </>
        )}
        <Button
          type="button"
          iconOnly
          aria-label={playing ? "Pause" : "Play"}
          data-music-play
          onClick={() => (playing ? audio.current?.pause() : start())}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        {hasNext ? (
          <Button
            type="button"
            iconOnly
            variant="neutral"
            mode="ghost"
            size="small"
            aria-label="Next track"
            onClick={() => skip(1)}
          >
            <SkipForward />
          </Button>
        ) : (
          <Button
            type="button"
            iconOnly
            variant="neutral"
            mode="ghost"
            size="small"
            aria-label="Stop"
            onClick={() => {
              audio.current!.pause();
              audio.current!.currentTime = 0;
              seek(0);
            }}
          >
            <Square />
          </Button>
        )}
        <ToggleButton iconOnly aria-label="Repeat" pressed={loop} onPressedChange={repeat}>
          <Repeat />
        </ToggleButton>
      </ButtonGroup>
      {error && <FieldError>Audio unavailable. Check the source and try again.</FieldError>}
    </>
  );
}

function Waveform({
  samples,
  progress = 1,
  label = "Waveform",
}: {
  samples: readonly number[];
  progress?: number;
  label?: string;
}) {
  const defaults = useComponentClass("Waveform");
  const barWidth = useComponentChoice("Waveform", waveformBarWidth);
  const values = samples.map((v) => Math.max(0, Math.min(1, Math.abs(v))));
  return (
    <div data-slot="waveform" role="img" aria-label={label} className={cn("grid min-w-0", defaults)}>
      <div className="grid h-16 auto-cols-fr grid-flow-col place-items-center" aria-hidden>
        {values.map((v, i) => (
          <span
            key={i}
            data-wave-bar=""
            style={{ width: barWidth, height: 100 * v + "%" }}
            className={cn("w-7/10 max-w-9/10 rounded-xs", i / values.length < progress ? "bg-primary-action" : "bg-track-strong")}
          />
        ))}
      </div>
    </div>
  );
}

function VoiceVisualizer({
  stream,
  samples,
  label = "Voice level",
}: {
  stream?: MediaStream;
  samples?: readonly number[];
  label?: string;
}) {
  const defaults = useComponentClass("Voice visualizer");
  const [levels, draw] = React.useState<number[]>([]);
  React.useEffect(() => {
    if (!stream || !window.AudioContext) return;
    const context = new AudioContext();
    const input = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    input.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const tick = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      const volume = data.reduce((a, n) => Math.max(a, Math.abs(n - 128) / 128), 0);
      draw((old) => old.slice(-47).concat(volume));
    }, 60);
    return () => {
      clearInterval(tick);
      input.disconnect();
      void context.close();
    };
  }, [stream]);
  return (
    <div data-slot="voice-visualizer" className={cn("grid min-w-0 gap-(--ds-space-1)", defaults)}>
      <Typography variant="caption">{label}</Typography>
      <Waveform samples={stream ? levels : (samples ?? [])} label={label} />
    </div>
  );
}

type MicProps = { value?: string; onValueChange?: (id: string) => void; disabled?: boolean };
function MicSelector({ value, onValueChange, disabled }: MicProps) {
  const defaults = useComponentClass("Mic selector");
  const [devices, list] = React.useState<MediaDeviceInfo[]>([]);
  const [error, notify] = React.useState(false);
  const [last, choose] = React.useState("default");
  const selected = value ?? last;
  function change(id: string) {
    choose(id);
    onValueChange?.(id);
  }
  async function refresh() {
    try {
      const rows = (await navigator.mediaDevices.enumerateDevices()).filter(
        (d) => d.kind === "audioinput" && d.deviceId && d.deviceId !== "default",
      );
      list(rows);
      notify(!rows.length);
      if (!rows.some((d) => d.deviceId === selected)) change("default");
    } catch {
      notify(true);
    }
  }
  return (
    <div data-slot="mic-selector" className={cn("flex min-w-0 flex-wrap items-center gap-(--ds-space-2)", defaults)}>
      <InlineSelect
        label="Microphone"
        value={selected}
        onValueChange={change}
        disabled={disabled}
        items={[
          { label: "System microphone", value: "default" },
          ...devices.map((d, i) => ({ label: d.label || "Microphone " + (i + 1), value: d.deviceId })),
        ]}
      />
      <Button
        type="button"
        variant="neutral"
        mode="ghost"
        size="small"
        iconOnly
        aria-label="Refresh microphones"
        disabled={disabled}
        onClick={refresh}
      >
        <RefreshCw />
      </Button>
      {error && <Typography variant="caption">No other inputs are visible. Check microphone access.</Typography>}
    </div>
  );
}

function SpeechInput({
  label = "Record",
  onRecord,
  transcribe,
  disabled,
}: {
  label?: string;
  onRecord?: (clip: Blob) => void;
  transcribe?: (clip: Blob) => Promise<string>;
  disabled?: boolean;
}) {
  const defaults = useComponentClass("Speech input");
  const [selected, choose] = React.useState("default");
  const [stream, show] = React.useState<MediaStream>();
  const recorder = React.useRef<MediaRecorder | null>(null);
  const job = React.useRef(0);
  const [busy, lock] = React.useState(false);
  const [url, save] = React.useState("");
  const [error, notify] = React.useState("");
  const [transcript, write] = React.useState("");
  React.useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  React.useEffect(
    () => () => {
      job.current++;
      const current = recorder.current;
      if (current?.state === "recording") current.stop();
      current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  async function start() {
    if (busy || stream || disabled) return;
    const id = ++job.current;
    lock(true);
    notify("");
    write("");
    let mic: MediaStream | undefined;
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) throw Error();
      mic = await navigator.mediaDevices.getUserMedia({
        audio: selected === "default" ? true : { deviceId: { exact: selected } },
      });
      if (job.current !== id) {
        mic.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = new MediaRecorder(mic);
      recorder.current = r;
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = async () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (job.current !== id) return;
        recorder.current = null;
        show(undefined);
        const file = new Blob(chunks, { type: r.mimeType });
        if (!file.size) {
          notify("Recording was empty. Try again.");
          lock(false);
          return;
        }
        save(URL.createObjectURL(file));
        try {
          onRecord?.(file);
          if (transcribe) {
            const text = await transcribe(file);
            if (job.current === id) write(text);
          }
        } catch {
          if (job.current === id) notify("The recording is available. Could not process the audio.");
        } finally {
          if (job.current === id) lock(false);
        }
      };
      r.onerror = () => notify("Recording stopped unexpectedly.");
      r.start();
      show(mic);
      lock(false);
    } catch {
      mic?.getTracks().forEach((t) => t.stop());
      if (job.current === id) {
        notify("Microphone unavailable. Check permission and input device.");
        lock(false);
      }
    }
  }
  return (
    <div data-slot="speech-input" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}>
      <MicSelector value={selected} onValueChange={choose} disabled={disabled || busy || !!stream} />
      {stream ? (
        <>
          <VoiceVisualizer stream={stream} />
          <Button
            type="button"
            disabled={busy}
            variant="neutral"
            mode="outline"
            onClick={() => {
              if (recorder.current?.state === "recording") {
                lock(true);
                recorder.current.stop();
              }
            }}
          >
            <Square />
            Stop recording
          </Button>
        </>
      ) : (
        <Button type="button" variant="neutral" mode="outline" disabled={disabled || busy} onClick={start}>
          <Mic />
          {label}
        </Button>
      )}
      {error && <FieldError>{error}</FieldError>}
      {url && !stream && <AudioPlayer tracks={[{ title: "Last recording", src: url }]} />}
      {transcript && <Typography>{transcript}</Typography>}
    </div>
  );
}

export { AudioPlayer, Waveform, MicSelector, SpeechInput, VoiceVisualizer };
export type { Track };
