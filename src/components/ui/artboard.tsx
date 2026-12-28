"use client";

import * as React from "react";
import { useComponentClass } from "./component-defaults";
import { focus, cn } from "@/lib/utils";

export type ArtLayer = {
  id: string;
  name: string;
  kind: "type" | "block" | "signal";
  x: number;
  y: number;
  width: number;
  height: number;
  ink: number;
  text: string;
  hidden?: boolean;
  locked?: boolean;
};
export type Artwork = { name: string; width: number; height: number; paper: number; layers: ArtLayer[] };
type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

// Document units, artwork inks and type sizes belong to the print, independently of editor chrome.
function paint(ctx: Context, art: Artwork) {
  const printInk = (rgb: number) => "#" + rgb.toString(16).padStart(6, "0");
  ctx.fillStyle = printInk(art.paper);
  ctx.fillRect(0, 0, art.width, art.height);
  for (const item of art.layers) {
    if (item.hidden) continue;
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.fillStyle = ctx.strokeStyle = printInk(item.ink);
    const { width, height } = item;
    if (item.kind === "block") ctx.fillRect(0, 0, width, height);
    if (item.kind === "type") {
      ctx.font = "bold " + height + "px Arial, sans-serif";
      const metrics = ctx.measureText(item.text);
      const ascent = metrics.actualBoundingBoxAscent || height;
      ctx.scale(1, height / Math.max(1, ascent + metrics.actualBoundingBoxDescent));
      ctx.fillText(item.text, 0, ascent, width);
    }
    if (item.kind === "signal") {
      ctx.beginPath();
      for (let i = 0; i < 52; i++) {
        const phase = i / 51;
        ctx.moveTo(width * phase, height);
        ctx.bezierCurveTo(width * (1.27 - phase), height * 0.65, -width * 0.15, height * 0.24, width * phase, 0);
      }
      ctx.lineWidth = Math.max(1, width / 215);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export async function exportArtwork(art: Artwork) {
  const canvas = new OffscreenCanvas(art.width, art.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas is unavailable");
  paint(ctx, art);
  return canvas.convertToBlob({ type: "image/png" });
}

function Artboard({
  artwork,
  selected,
  zoom = 1,
  onSelect,
  onMove,
}: {
  artwork: Artwork;
  selected?: string;
  zoom?: 1 | 1.5 | 2;
  onSelect?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
}) {
  const defaults = useComponentClass("Artboard");
  const ref = React.useRef<HTMLCanvasElement>(null);
  const drag = React.useRef<{ id: string; x: number; y: number; startX: number; startY: number } | null>(null);
  const [position, preview] = React.useState<{ id: string; x: number; y: number } | null>(null);
  const active = artwork.layers.find((l) => l.id === selected);
  const interactive = !!onSelect;
  const viewWidth = artwork.width / zoom,
    viewHeight = artwork.height / zoom;
  const centerX = active ? active.x + active.width / 2 : artwork.width / 2;
  const centerY = active ? active.y + active.height / 2 : artwork.height / 2;
  const left = Math.max(0, Math.min(artwork.width - viewWidth, centerX - viewWidth / 2));
  const top = Math.max(0, Math.min(artwork.height - viewHeight, centerY - viewHeight / 2));
  React.useLayoutEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!ctx || !el) return;
    const layers = artwork.layers.map((l) => (position?.id === l.id ? { ...l, ...position } : l));
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-left, -top);
    paint(ctx, { ...artwork, layers });
    ctx.restore();
  }, [artwork, position, zoom, left, top]);
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: left + ((e.clientX - rect.left) * viewWidth) / rect.width,
      y: top + ((e.clientY - rect.top) * viewHeight) / rect.height,
    };
  };
  const constrain = (layer: ArtLayer, x: number, y: number) => ({
    id: layer.id,
    x: Math.max(0, Math.min(artwork.width - layer.width, Math.round(x))),
    y: Math.max(0, Math.min(artwork.height - layer.height, Math.round(y))),
  });
  function target(e: React.PointerEvent<HTMLCanvasElement>) {
    const origin = drag.current;
    const layer = artwork.layers.find((l) => l.id === origin?.id);
    if (!origin || !layer) return;
    const rect = e.currentTarget.getBoundingClientRect();
    return constrain(
      layer,
      origin.x + ((e.clientX - origin.startX) * viewWidth) / rect.width,
      origin.y + ((e.clientY - origin.startY) * viewHeight) / rect.height,
    );
  }
  const outline = active && position?.id === active.id ? { ...active, ...position } : active;
  return (
    <div className="relative min-w-0">
      <canvas
        ref={ref}
        data-slot="artboard"
        width={artwork.width}
        height={artwork.height}
        className={cn("block h-auto w-full", interactive && "touch-none", focus, defaults)}
        tabIndex={interactive ? 0 : undefined}
        role="img"
        aria-label={
          artwork.name +
          (interactive ? ". Select layers in the list or on the canvas. Arrow keys move the selected layer." : "")
        }
        onPointerDown={(e) => {
          if (!interactive || e.button !== 0) return;
          const p = point(e);
          const hit = artwork.layers.findLast(
            (l) => !l.hidden && p.x >= l.x && p.x <= l.x + l.width && p.y >= l.y && p.y <= l.y + l.height,
          );
          if (!hit) return;
          onSelect?.(hit.id);
          e.currentTarget.focus();
          if (hit.locked || !onMove) return;
          drag.current = { id: hit.id, x: hit.x, y: hit.y, startX: e.clientX, startY: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const next = target(e);
          if (next) preview(next);
        }}
        onPointerUp={(e) => {
          const next = target(e);
          if (next && (next.x !== drag.current?.x || next.y !== drag.current?.y))
            onMove?.(next.id, next.x, next.y);
          drag.current = null;
          preview(null);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          preview(null);
        }}
        onKeyDown={(e) => {
          if (!active || active.locked || active.hidden || !onMove) return;
          const step = e.shiftKey ? 10 : 1;
          const delta: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          };
          const offset = delta[e.key];
          if (!offset) return;
          e.preventDefault();
          const next = constrain(active, active.x + offset[0], active.y + offset[1]);
          onMove(active.id, next.x, next.y);
        }}
      />
      {outline && !outline.hidden && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`${left} ${top} ${viewWidth} ${viewHeight}`}
        >
          <rect
            x={outline.x}
            y={outline.y}
            width={outline.width}
            height={outline.height}
            className="fill-none outline-solid outline-(length:--ds-focus-width) outline-line-focus"
          />
        </svg>
      )}
    </div>
  );
}

export { Artboard };
