"use client";

import * as React from "react";
import { Maximize, Minus, Plus, MapPin } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn, focus } from "@/lib/utils";
import { InlineSelect } from "./action-menu";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { useComponentClass } from "./component-defaults";
import { Description } from "./form";
import { EmptyState } from "./surface";
import { TooltipProvider } from "./tooltip";

type Coordinate = readonly [longitude: number, latitude: number];
type MapCamera = { x: number; y: number; zoom: number };
type MapMarker = { icon?: React.ReactNode; point: Coordinate; value: string; label: string; detail?: string };
type MapLayer = { kind: "park" | "water" | "block" | "street" | "route"; points: readonly Coordinate[] };
type MapProps = {
  label: string;
  markers: readonly MapMarker[];
  layers?: readonly MapLayer[];
  camera?: MapCamera;
  defaultCamera?: MapCamera;
  onCameraChange?: (camera: MapCamera) => void;
  onMarkerMove?: (value: string, point: Coordinate) => void;
  heatmap?: readonly { point: Coordinate; weight: number }[];
  renderDetails?: (marker: MapMarker) => React.ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

const layerStyle = {
  park: "fill-success-subtle stroke-success-line",
  water: "fill-info-subtle stroke-info-line",
  block: "fill-surface stroke-line",
  street: "fill-none stroke-line",
  route: "fill-none stroke-primary-action",
};
const home = { x: 0, y: 0, zoom: 0 };
const valid = ([lon, lat]: Coordinate) => Math.abs(lon) <= 180 && Math.abs(lat) <= 90;
const radians = Math.PI / 180;
// Project a local extent, wrapping longitude relative to the first marker
// so a route just across the date line does not span the whole world.
function projection(anchor: number, points: Coordinate[], width: number, height: number) {
  const project = ([lon, lat]: Coordinate) => ({
    x: (((lon - anchor + 540) % 360) - 180) * radians,
    y: -Math.asinh(Math.tan(Math.max(-85.051129, Math.min(85.051129, lat)) * radians)),
  });
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const point of points) {
    const { x, y } = project(point);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  const fit = Math.min(
    right > left ? width / (right - left) : Infinity,
    bottom > top ? height / (bottom - top) : Infinity,
  );
  const scale = Number.isFinite(fit) ? fit * 0.76 : 1;
  const forward = (point: Coordinate) => {
    const { x, y } = project(point);
    return { x: (x - (right + left) / 2) * scale, y: (y - (top + bottom) / 2) * scale };
  };
  const inverse = (x: number, y: number): Coordinate => {
    const lon = anchor + (x / scale + (right + left) / 2) / radians;
    const lat = Math.atan(Math.sinh(-(y / scale + (top + bottom) / 2))) / radians;
    return [(((lon % 360) + 540) % 360) - 180, lat];
  };
  return { forward, inverse };
}

function MapView({
  label,
  markers,
  layers = [],
  value,
  defaultValue,
  onValueChange,
  camera: controlled,
  defaultCamera = home,
  onCameraChange,
  onMarkerMove,
  heatmap = [],
  renderDetails,
}: MapProps) {
  const defaults = useComponentClass("Map");
  const [selected, select] = useControlState(value, defaultValue ?? "", onValueChange);
  const [camera, move] = useControlState(controlled, defaultCamera, onCameraChange);
  const [preview, stage] = React.useState<{ id: string; x: number; y: number } | null>(null);
  const handle = React.useRef<{ id: number; dx: number; dy: number } | null>(null);
  const moved = React.useRef(false);
  const heat = React.useId();
  const drag = React.useRef<{ id: number; x: number; y: number } | null>(null);
  const instructions = React.useId();
  const viewport = React.useRef<HTMLDivElement>(null);
  const [size, resize] = React.useState({ width: 0, height: 0 });
  const stops = markers.filter((m) => m.value && valid(m.point));
  const hasStops = stops.length > 0;
  React.useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) resize({ width, height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasStops]);
  if (!hasStops) return <EmptyState title={"No locations for " + label} />;
  const current = stops.find((m) => m.value === selected) ?? stops[0];
  const paths = layers.filter((l) => l.points.length > 1 && l.points.every(valid));
  const { width, height } = size;
  const spots = heatmap.filter(({ weight, point }) => valid(point) && weight > 0 && Number.isFinite(weight));
  const { forward: project, inverse } = projection(
    stops[0].point[0],
    [...stops.map((m) => m.point), ...paths.flatMap((l) => l.points), ...spots.map((s) => s.point)],
    width,
    height,
  );
  const zoom = 2 ** camera.zoom;
  const position = (point: Coordinate) => {
    const p = project(point);
    return { x: width / 2 + (p.x - camera.x * width) * zoom, y: height / 2 + (p.y - camera.y * height) * zoom };
  };
  const within = (x: number, y: number) => ({
    x: Math.min(width, Math.max(0, x)),
    y: Math.min(height, Math.max(0, y)),
  });
  function place(id: string, x: number, y: number) {
    if (!onMarkerMove) return;
    const p = within(x, y);
    onMarkerMove(
      id,
      inverse((p.x - width / 2) / zoom + camera.x * width, (p.y - height / 2) / zoom + camera.y * height),
    );
    select(id);
  }
  function choose(id: string) {
    const marker = stops.find((m) => m.value === id);
    if (!marker) return;
    select(id);
    if ((camera.zoom || camera.x || camera.y) && width && height) {
      const p = project(marker.point);
      move({ ...camera, x: p.x / width, y: p.y / height });
    }
  }
  function magnify(step: number) {
    move({ ...camera, zoom: Math.max(0, Math.min(5, camera.zoom + step)) });
  }
  function pan(dx: number, dy: number) {
    if (!width || !height) return;
    const limit = (v: number) => Math.max(-0.5, Math.min(0.5, v));
    move({ ...camera, x: limit(camera.x + dx / (width * zoom)), y: limit(camera.y + dy / (height * zoom)) });
  }
  return (
    <TooltipProvider>
      <div data-slot="map" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2) rounded-lg", defaults)}>
        <div
          ref={viewport}
          tabIndex={0}
          role="group"
          aria-label={label}
          aria-describedby={instructions}
          data-slot="map-viewport"
          data-zoom={camera.zoom}
          className={cn(
            "relative aspect-video min-h-44 w-full min-w-0 cursor-grab touch-none overflow-hidden rounded-[inherit] bg-subtle select-none active:cursor-grabbing",
            focus,
          )}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget || e.altKey || e.metaKey || e.ctrlKey) return;
            switch (e.key) {
              case "ArrowLeft":
                pan(-width / 6, 0);
                break;
              case "ArrowRight":
                pan(width / 6, 0);
                break;
              case "ArrowDown":
                pan(0, height / 6);
                break;
              case "ArrowUp":
                pan(0, -height / 6);
                break;
              case "+":
              case "=":
                magnify(1);
                break;
              case "-":
                magnify(-1);
                break;
              case "Home":
                move(home);
                break;
              default:
                return;
            }
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary || e.target !== e.currentTarget) return;
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const start = drag.current;
            if (!start || start.id !== e.pointerId) return;
            pan(start.x - e.clientX, start.y - e.clientY);
            start.x = e.clientX;
            start.y = e.clientY;
          }}
          onLostPointerCapture={(e) => {
            if (drag.current?.id === e.pointerId) drag.current = null;
          }}
        >
          <span id={instructions} className="sr-only">
            Drag or use arrow keys to pan. Use plus and minus to zoom and Home to fit.
            {onMarkerMove && " Drag a marker or focus it and use the arrow keys to move it."}
          </span>
          <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
            {paths.map(({ points, kind }, i) => {
              const Shape = kind === "route" || kind === "street" ? "polyline" : "polygon";
              return (
                <Shape
                  key={i}
                  data-layer={kind}
                  className={layerStyle[kind]}
                  strokeWidth={kind === "route" ? 3 : 1}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={points
                    .map((point) => {
                      const { x, y } = position(point);
                      return x + "," + y;
                    })
                    .join(" ")}
                />
              );
            })}
            {spots.length > 0 && (
              <>
                <defs>
                  <radialGradient id={heat} className="text-info-fg">
                    <stop stopColor="currentColor" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                  </radialGradient>
                </defs>
                {spots.map(({ point, weight }, i) => {
                  const p = position(point);
                  return (
                    <circle
                      data-layer="heat"
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={(Math.min(width, height) * Math.sqrt(weight)) / 4}
                      opacity={Math.min(1, weight)}
                      fill={"url(#" + heat + ")"}
                    />
                  );
                })}
              </>
            )}
          </svg>
          {stops.map((marker) => {
            const { x, y } = preview?.id === marker.value ? preview : position(marker.point);
            if (!width || !height || x < 0 || x > width || y < 0 || y > height) return null;
            const active = marker.value === current.value;
            return (
              <span
                key={marker.value}
                style={{ left: x, top: y }}
                className={cn("absolute -translate-x-1/2 -translate-y-1/2 focus-within:z-20", active && "z-10")}
              >
                <Button
                  type="button"
                  variant="neutral"
                  mode={active ? "solid" : "outline"}
                  size="xsmall"
                  iconOnly
                  aria-pressed={active}
                  aria-label={marker.label}
                  tooltip={marker.label}
                  aria-describedby={onMarkerMove ? instructions : undefined}
                  onPointerDown={(e) => {
                    if (!onMarkerMove || !e.isPrimary || e.button !== 0) return;
                    moved.current = false;
                    handle.current = { id: e.pointerId, dx: x - e.clientX, dy: y - e.clientY };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    const h = handle.current;
                    if (!h || h.id !== e.pointerId) return;
                    const point = within(h.dx + e.clientX, h.dy + e.clientY);
                    if (!moved.current && point.x === x && point.y === y) return;
                    moved.current = true;
                    stage({ id: marker.value, ...point });
                  }}
                  onPointerUp={(e) => {
                    const h = handle.current;
                    if (!h || h.id !== e.pointerId) return;
                    if (moved.current) place(marker.value, h.dx + e.clientX, h.dy + e.clientY);
                    stage(null);
                    handle.current = null;
                  }}
                  onLostPointerCapture={() => {
                    stage(null);
                    handle.current = null;
                  }}
                  onKeyDown={(e) => {
                    if (!onMarkerMove) return;
                    if (e.key === "Escape") {
                      handle.current = null;
                      stage(null);
                      return;
                    }
                    const delta = e.shiftKey ? 10 : 1;
                    const dx = e.key === "ArrowRight" ? delta : e.key === "ArrowLeft" ? -delta : 0;
                    const dy = e.key === "ArrowDown" ? delta : e.key === "ArrowUp" ? -delta : 0;
                    if (dx || dy) {
                      e.preventDefault();
                      place(marker.value, x + dx, y + dy);
                    }
                  }}
                  onClick={(e) => {
                    if (!moved.current || e.detail === 0) choose(marker.value);
                    moved.current = false;
                  }}
                >
                  {marker.icon ?? <MapPin aria-hidden />}
                </Button>
              </span>
            );
          })}
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-(--ds-space-2)">
          <InlineSelect label={label + " location"} items={stops} value={current.value} onValueChange={choose} />
          <ButtonGroup aria-label="Map controls">
            <Button
              type="button"
              aria-label="Zoom out"
              tooltip="Zoom out"
              size="xsmall"
              variant="neutral"
              mode="outline"
              iconOnly
              disabled={!camera.zoom}
              onClick={() => magnify(-1)}
            >
              <Minus />
            </Button>
            <Button
              type="button"
              aria-label="Zoom in"
              tooltip="Zoom in"
              size="xsmall"
              variant="neutral"
              mode="outline"
              iconOnly
              disabled={camera.zoom === 5}
              onClick={() => magnify(1)}
            >
              <Plus />
            </Button>
            <Button
              type="button"
              aria-label="Fit route"
              tooltip="Fit route"
              size="xsmall"
              variant="neutral"
              mode="outline"
              iconOnly
              onClick={() => move(home)}
            >
              <Maximize />
            </Button>
          </ButtonGroup>
        </div>
        {renderDetails
          ? renderDetails(current)
          : current.detail && <Description role="status">{current.detail}</Description>}
      </div>
    </TooltipProvider>
  );
}

export { MapView };
export type { Coordinate, MapMarker, MapLayer, MapProps, MapCamera };
