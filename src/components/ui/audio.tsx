"use client";

import * as React from "react";
import { AudioLines, LoaderCircle, Mic, Volume2, Pause, Play, RefreshCw, Repeat, Shuffle, SkipBack, SkipForward, Square } from "lucide-react";
import { cn, focus } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { ButtonGroup, ToggleButton } from "./button-group";
import { InlineSelect } from "./action-menu";
import { FieldError } from "./form";
import { Slider } from "./slider";
import { EmptyState, Surface, Typography } from "./surface";

type Track = {
  title: string;
  src: string;
  artist?: string;
  cover?: React.ReactNode;
  /** Normalized peaks in time order for a single voice note. */
  samples?: readonly number[];
  /** Seconds, for local recordings whose container omits the duration. */
  duration?: number;
};
const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");

function peakBuckets(pcm: ArrayLike<number>, count: number) {
  const peaks = Array<number>(count).fill(0);
  for (let i = 0; i < pcm.length; i++) {
    const bin = Math.floor(i * count / pcm.length);
    peaks[bin] = Math.max(peaks[bin], Math.abs(pcm[i]));
  }
  return peaks;
}

/** Reduce decoded mono PCM to one amplitude per time interval. */
function audioPeaks(pcm: Float32Array) {
  const peaks = peakBuckets(pcm, Math.min(48, pcm.length));
  const peak = Math.max(...peaks);
  return peak > 0 ? peaks.map((n) => n / peak) : [];
}

const speeds = [1, 1.5, 2, 0.75];

function VoiceNote({
  media, samples, duration, position, playing, onToggle, onSeek, speed, onSpeedChange,
}: {
  media: React.RefObject<HTMLAudioElement | null>;
  samples: readonly number[];
  duration: number;
  position: number;
  playing: boolean;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}) {
  const [preview, setPreview] = React.useState<{ time: number; resume: boolean }>();
  const drag = React.useRef<{ pointer: number; resume: boolean } | null>(null);
  const timeline = React.useRef<HTMLDivElement>(null);
  const [capacity, setCapacity] = React.useState(samples.length);
  React.useLayoutEffect(() => {
    const root = timeline.current!;
    // Decimate the signal when bars would merge at screen resolution.
    // Keep the peak of each interval. Waveform still owns all bar geometry.
    const resize = new ResizeObserver(([entry]) => {
      const pixels = entry.devicePixelContentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width * window.devicePixelRatio;
      setCapacity(Math.max(1, Math.floor(pixels / 4)));
    });
    resize.observe(root);
    return () => resize.disconnect();
  }, []);
  const peaks = React.useMemo(() => samples.length > capacity ? peakBuckets(samples, capacity) : samples, [samples, capacity]);
  const time = Math.min(preview?.time ?? position, duration);
  const active = preview?.resume ?? playing;
  const total = duration ? clock(duration) : "—";
  function atPointer(event: React.PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    return duration * Math.min(1, Math.max(0, (event.clientX - left) / width));
  }
  function finish(target: HTMLDivElement, pointer: number, seconds?: number) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== pointer) return;
    drag.current = null;
    if (target.hasPointerCapture(pointer)) target.releasePointerCapture(pointer);
    setPreview(undefined);
    if (seconds !== undefined) onSeek(seconds);
    if (gesture.resume && seconds !== duration && media.current?.paused) onToggle();
  }
  return (
    <Surface
      data-slot="voice-note"
      tone="subtle"
      className="grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-(--ds-space-2) rounded-parent-xl p-(--ds-space-1) shadow-sm"
    >
      <Button
        type="button"
        aria-label={active ? "Pause" : "Play"}
        iconOnly
        flat
        className="aspect-square h-full w-auto justify-self-start rounded-concentric-1 max-md:h-full max-md:w-auto motion-reduce:transition-none"
        data-music-play
        onClick={onToggle}
      >
        <span aria-hidden className="grid place-items-center">
          <Play className={cn("col-start-1 row-start-1 fill-current motion-safe:transition-opacity motion-safe:duration-(--ds-duration-fast)", active && "opacity-0")} />
          <Pause className={cn("col-start-1 row-start-1 fill-current motion-safe:transition-opacity motion-safe:duration-(--ds-duration-fast)", !active && "opacity-0")} />
        </span>
      </Button>
      <div
        ref={timeline}
        role="slider"
        aria-label="Seek"
        aria-disabled={!duration}
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={time}
        aria-valuetext={clock(time) + " of " + total}
        tabIndex={duration ? 0 : -1}
        className={cn("grid min-w-0 touch-pan-y items-center rounded-sm select-none", duration && "cursor-pointer", focus)}
        onPointerDown={(e) => {
          if (!duration || drag.current || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          const el = media.current!;
          drag.current = { pointer: e.pointerId, resume: !el.paused };
          el.pause();
          setPreview({ time: atPointer(e), resume: drag.current.resume });
        }}
        onPointerMove={(e) => {
          if (drag.current?.pointer === e.pointerId) setPreview({ time: atPointer(e), resume: drag.current.resume });
        }}
        onPointerUp={(e) => finish(e.currentTarget, e.pointerId, atPointer(e))}
        onPointerCancel={(e) => finish(e.currentTarget, e.pointerId)}
        onLostPointerCapture={(e) => finish(e.currentTarget, e.pointerId)}
        onKeyDown={(e) => {
          if (!duration) return;
          if (drag.current) {
            if (e.key === "Escape") {
              e.preventDefault();
              finish(e.currentTarget, drag.current.pointer);
            }
            return;
          }
          switch (e.key) {
            case "ArrowLeft": case "ArrowDown": onSeek(Math.max(0, time - 5)); break;
            case "ArrowRight": case "ArrowUp": onSeek(Math.min(duration, time + 5)); break;
            case "Home": onSeek(0); break;
            case "End": onSeek(duration); break;
            case " ": if (!e.repeat) onToggle(); break;
            default: return;
          }
          e.preventDefault();
        }}
      >
        <Waveform samples={peaks} progress={duration ? time / duration : 0} compact playing={playing && preview === undefined} />
      </div>
      <Button
        type="button"
        variant="neutral"
        mode="ghost"
        aria-label={`Playback speed, ${speed}×. Press to change`}
        className="h-auto w-(--ds-size-touch) min-w-min flex-col gap-0 self-stretch rounded-concentric-1 px-(--ds-space-1) text-ui-xs text-fg tabular-nums max-md:h-auto motion-reduce:transition-none"
        onClick={() => onSpeedChange(speeds[(speeds.indexOf(speed) + 1) % speeds.length])}
      >
        <span className="grid place-items-center" aria-live="polite" aria-atomic="true">
          <span className="invisible col-start-1 row-start-1" aria-hidden>{speeds.at(-1)}×</span>
          <span key={speed} className="col-start-1 row-start-1 motion-safe:animate-in">{speed}×</span>
        </span>
        <span className="grid place-items-center text-body-xs text-fg-muted" aria-hidden>
          <span className="invisible col-start-1 row-start-1">{total}</span>
          <span className="col-start-1 row-start-1">{preview !== undefined || playing || time ? clock(time) : total}</span>
        </span>
      </Button>
    </Surface>
  );
}
type ReviewControls = {
  mediaRef?: React.RefObject<HTMLAudioElement | null>;
  jumpSeconds?: number;
};
function AudioPlayer({
  tracks,
  initial = 0,
  onTrackChange,
  mediaRef,
  jumpSeconds,
}: ReviewControls & {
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
        mediaRef={mediaRef}
        jumpSeconds={jumpSeconds}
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
  mediaRef,
  jumpSeconds,
}: ReviewControls & {
  track: Track;
  hasNext: boolean;
  onSkip: (by: number, shuffle: boolean) => void;
}) {
  const audio = React.useRef<HTMLAudioElement>(null);
  React.useImperativeHandle(mediaRef, () => audio.current!, []);
  const resume = React.useRef(false);
  const [playing, play] = React.useState(false),
    [shuffle, mix] = React.useState(false),
    [loop, repeat] = React.useState(false);
  const [position, seek] = React.useState(0),
    [duration, set] = React.useState(0);
  const [error, fail] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const samples = !hasNext && track.samples?.length ? track.samples : null;
  // Media timeupdate can be several bars apart on short recordings.
  // Read the media clock, rendering only when a new bar or second is reached.
  React.useEffect(() => {
    if (!playing || !samples || !duration) return;
    const el = audio.current!;
    const count = samples.length;
    let frame: number;
    let bar = -1, second = -1;
    function tick() {
      const t = el.currentTime;
      const i = Math.ceil(t / duration * count);
      if (i !== bar || Math.floor(t) !== second) {
        bar = i;
        second = Math.floor(t);
        seek(t);
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, samples, duration]);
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
    else if (track.duration) set(track.duration);
  }
  function goTo(seconds: number) {
    audio.current!.currentTime = seconds;
    seek(seconds);
  }
  function toggle() {
    if (audio.current!.paused) start();
    else audio.current!.pause();
  }
  const transport = (
    <ButtonGroup className="items-center justify-center">
      {hasNext && (
        <>
          <ToggleButton iconOnly aria-label="Shuffle" pressed={shuffle} onPressedChange={mix}>
            <Shuffle />
          </ToggleButton>
          <Button type="button" iconOnly variant="neutral" mode="ghost" size="small" aria-label="Previous track" onClick={() => skip(-1)}>
            <SkipBack />
          </Button>
        </>
      )}
      {samples && jumpSeconds && jumpSeconds > 0 ? (
        <>
          <Button type="button" size="xsmall" variant="neutral" mode="ghost" disabled={!duration}
            onClick={() => goTo(Math.max(0, audio.current!.currentTime - jumpSeconds))}>
            <SkipBack />−{jumpSeconds}s
          </Button>
          <Button type="button" size="xsmall" variant="neutral" mode="ghost" disabled={!duration}
            onClick={() => goTo(Math.min(duration, audio.current!.currentTime + jumpSeconds))}>
            +{jumpSeconds}s<SkipForward />
          </Button>
        </>
      ) : null}
      {!samples && (
        <Button type="button" iconOnly aria-label={playing ? "Pause" : "Play"} data-music-play onClick={toggle}>
          {playing ? <Pause /> : <Play />}
        </Button>
      )}
      {hasNext ? (
        <Button type="button" iconOnly variant="neutral" mode="ghost" size="small" aria-label="Next track" onClick={() => skip(1)}>
          <SkipForward />
        </Button>
      ) : (
        <Button type="button" iconOnly variant="neutral" mode="ghost" size="small" aria-label="Stop"
          onClick={() => { audio.current!.pause(); goTo(0); }}>
          <Square />
        </Button>
      )}
      <ToggleButton iconOnly aria-label="Repeat" pressed={loop} onPressedChange={repeat}>
        <Repeat />
      </ToggleButton>
    </ButtonGroup>
  );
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
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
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
      {samples ? (
        <>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-(--ds-space-2)">
            <Typography variant="label">{track.title}</Typography>
            {transport}
          </div>
          {track.artist && <Typography variant="caption">{track.artist}</Typography>}
          <VoiceNote media={audio} samples={samples} duration={duration} position={position} speed={speed}
            playing={playing} onToggle={toggle} onSeek={goTo} onSpeedChange={(next) => { audio.current!.playbackRate = next; }} />
        </>
      ) : (
        <>
          <Typography variant="label">{track.title}</Typography>
          {track.artist && <Typography variant="caption">{track.artist}</Typography>}
          <Slider aria-label="Seek" value={[position]} max={duration || 1} step={0.1}
            disabled={!duration} onValueChange={([n]) => goTo(n)} />
          <div className="flex justify-between gap-(--ds-space-2) font-mono text-body-xs text-fg-muted">
            <span>{clock(position)}</span>
            <span>{duration ? clock(duration) : "—"}</span>
          </div>
          {transport}
        </>
      )}
      {error && <FieldError>Audio unavailable. Check the source and try again.</FieldError>}
    </>
  );
}

function Waveform({
  samples,
  progress = 1,
  label = "Waveform",
  compact,
  playing,
}: {
  samples: readonly number[];
  progress?: number;
  label?: string;
  compact?: boolean;
  playing?: boolean;
}) {
  const defaults = useComponentClass("Waveform");
  const values = samples.map((v) => Math.max(0, Math.min(1, Math.abs(v))));
  return (
    <div data-slot="waveform" role={compact ? undefined : "img"} aria-hidden={compact} aria-label={compact ? undefined : label} className={cn(
      "grid min-w-0 [&_[data-wave-bar]]:w-(--ds-wave-bar-width-auto) [&_[data-wave-bar]]:max-w-(--ds-wave-bar-max-width)",
      defaults,
    )}>
      <div className={cn("grid auto-cols-fr grid-flow-col place-items-center", compact ? "h-(--ds-size-touch) py-(--ds-space-2)" : "h-16")} aria-hidden>
        {values.map((v, i) => (
          <span
            key={i}
            data-wave-bar=""
            style={{ height: 100 * v + "%" }}
            className={cn("rounded-xs", i / values.length < progress ? "bg-primary-action" : "bg-track-strong",
              playing && "motion-safe:transition-colors motion-safe:duration-(--ds-duration-fast)")}
          />
        ))}
      </div>
    </div>
  );
}

const voiceStates = {
  idle: { text: "Ready", icon: Mic },
  listening: { text: "Listening", icon: AudioLines },
  processing: { text: "Processing", icon: LoaderCircle },
  speaking: { text: "Speaking", icon: Volume2 },
};
type VoiceState = keyof typeof voiceStates;

function VoiceVisualizer({
  stream,
  samples,
  state = stream || samples ? "listening" : "idle",
  label = voiceStates[state].text,
  compact = false,
}: {
  stream?: MediaStream;
  samples?: readonly number[];
  state?: VoiceState;
  label?: string;
  compact?: boolean;
}) {
  const defaults = useComponentClass("Voice visualizer");
  const source = state === "listening" ? stream : undefined;
  const [signal, draw] = React.useState<{ source: MediaStream; levels: number[] }>();
  React.useEffect(() => {
    if (!source || !window.AudioContext || !source.getAudioTracks().length) return;
    const context = new AudioContext();
    const input = context.createMediaStreamSource(source);
    const analyser = context.createAnalyser();
    input.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let levels: number[] = [];
    const tick = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      const volume = data.reduce((a, n) => Math.max(a, Math.abs(n - 128) / 128), 0);
      levels = levels.slice(-47).concat(volume);
      draw({ source, levels });
    }, 60);
    return () => {
      clearInterval(tick);
      input.disconnect();
      void context.close();
    };
  }, [source]);
  const levels = source ? (signal?.source === source ? signal.levels : []) : samples ?? [];
  const volume = Math.abs(levels.at(-1) ?? 0);
  const listening = state === "listening";
  const fade = "motion-safe:transition-opacity motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile";
  return (
    <div data-slot="voice-visualizer" data-voice-state={state} className={cn(
      "min-w-0 items-center gap-(--ds-space-2)", compact ? "flex" : "grid grid-cols-1", defaults,
    )}>
      <div className={cn("flex items-center gap-(--ds-space-2)", !compact && "flex-col text-center")}>
        <div aria-hidden className={cn("relative isolate grid shrink-0 place-items-center", compact ? "size-12" : "size-24")}>
          <span className="absolute inset-0 rounded-full bg-radial from-primary-subtle-stronger via-primary-subtle to-transparent" />
          <span className={cn("absolute inset-0 rounded-full bg-radial from-primary-action via-primary-subtle-stronger to-transparent", fade,
            !listening ? "opacity-0" : volume > 0.5 ? "opacity-100" : volume > 0.15 ? "opacity-70" : volume > 0.03 ? "opacity-40" : "opacity-10",
          )} />
          <span className={cn("absolute inset-1 rounded-full bg-linear-to-r from-primary-action via-primary-subtle-stronger to-transparent", fade,
            state === "processing" ? "motion-safe:animate-spin" : "opacity-0",
          )} />
          <span className={cn("absolute inset-1 rounded-full bg-primary-action", fade, state === "speaking" ? "motion-safe:animate-pulse" : "opacity-0")} />
          <span className={cn(
            "relative grid place-items-center rounded-full shadow-control",
            compact ? "p-(--ds-space-2)" : "p-(--ds-space-4)",
            state === "idle" ? "bg-surface text-fg" : "bg-primary-action text-primary-foreground",
          )}>
            {Object.entries(voiceStates).map(([key, { icon: Icon }]) => (
              <Icon key={key} className={cn("col-start-1 row-start-1 size-(--ds-icon-size)", fade, key !== state && "opacity-0")} />
            ))}
          </span>
        </div>
        <Typography role="status" variant="label">{label}</Typography>
      </div>
      <div className={cn(
        "grid min-w-0 flex-1 overflow-hidden motion-safe:transition-all motion-safe:duration-(--ds-duration-normal) motion-safe:ease-tactile",
        listening && levels.length ? "grid-rows-[minmax(0,1fr)]" : "grid-rows-[minmax(0,0fr)] opacity-0",
      )}>
        <div className="min-h-0">
          {listening && levels.length > 0 && <Waveform samples={levels} label={label} compact={compact} />}
        </div>
      </div>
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

async function recordingTrack(file: Blob): Promise<Track> {
  const track = { title: "Last recording", src: URL.createObjectURL(file) };
  try {
    // The recorder may produce a playable WebM without a finite duration.
    // Decode the local clip once at speech bandwidth for its timeline.
    const decoder = new OfflineAudioContext(1, 1, 12000);
    const buffer = await decoder.decodeAudioData(await file.arrayBuffer());
    return { ...track, duration: buffer.duration, samples: audioPeaks(buffer.getChannelData(0)) };
  } catch {
    // Playback support can be broader than Web Audio decoding support.
    return track;
  }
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
  const [pending, setPending] = React.useState<"request" | "process" | null>(null);
  const busy = !!pending;
  const [playing, setPlaying] = React.useState(false);
  const [recording, save] = React.useState<Track>();
  const [error, notify] = React.useState("");
  const [transcript, write] = React.useState("");
  React.useEffect(
    () => () => {
      if (recording) URL.revokeObjectURL(recording.src);
    },
    [recording],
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
    setPending("request");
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
        setPending("process");
        show(undefined);
        const file = new Blob(chunks, { type: r.mimeType });
        if (!file.size) {
          notify("Recording was empty. Try again.");
          setPending(null);
          return;
        }
        const track = await recordingTrack(file);
        if (job.current !== id) {
          URL.revokeObjectURL(track.src);
          return;
        }
        save(track);
        try {
          onRecord?.(file);
          if (transcribe) {
            const text = await transcribe(file);
            if (job.current === id) write(text);
          }
        } catch {
          if (job.current === id) notify("The recording is available. Could not process the audio.");
        } finally {
          if (job.current === id) setPending(null);
        }
      };
      r.onerror = () => notify("Recording stopped unexpectedly.");
      r.start();
      setPlaying(false);
      show(mic);
      setPending(null);
    } catch {
      mic?.getTracks().forEach((t) => t.stop());
      if (job.current === id) {
        notify("Microphone unavailable. Check permission and input device.");
        setPending(null);
      }
    }
  }
  const state = pending ? "processing" : stream ? "listening" : playing ? "speaking" : "idle";
  return (
    <div
      data-slot="speech-input"
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-3)", defaults)}
      onPlayingCapture={() => setPlaying(true)}
      onPauseCapture={() => setPlaying(false)}
      onEndedCapture={() => setPlaying(false)}
      onErrorCapture={() => setPlaying(false)}
    >
      <MicSelector value={selected} onValueChange={choose} disabled={disabled || busy || !!stream} />
      <VoiceVisualizer
        compact
        state={state}
        stream={stream}
        label={pending === "request" ? "Requesting microphone" : state === "listening" ? "Recording" : state === "speaking" ? "Playing recording" : undefined}
      />
      {stream ? (
        <Button
          type="button"
          disabled={busy}
          variant="neutral"
          mode="outline"
          onClick={() => {
            if (recorder.current?.state === "recording") {
              setPending("process");
              recorder.current.stop();
            }
          }}
        >
          <Square />
          Stop recording
        </Button>
      ) : (
        <Button type="button" variant="neutral" mode="outline" disabled={disabled || busy} onClick={start}>
          <Mic />
          {label}
        </Button>
      )}
      {error && <FieldError>{error}</FieldError>}
      {recording && !stream && <AudioPlayer tracks={[recording]} />}
      {transcript && <Typography>{transcript}</Typography>}
    </div>
  );
}

export { AudioPlayer, Waveform, MicSelector, SpeechInput, VoiceVisualizer, audioPeaks };
export type { Track, VoiceState };
