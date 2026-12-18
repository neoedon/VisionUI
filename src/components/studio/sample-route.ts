import type { Coordinate, MapMarker, MapLayer } from "@/components/ui/map";

// Fictional district. One drawing unit has the same local scale on both axes.
const point = (east: number, south: number): Coordinate => [east / 1000, -south / 1000];
export const routeStops: MapMarker[] = [
  { value: "depot", label: "Depot", point: point(12, 66), detail: "Collected at the west depot." },
  { value: "bridge", label: "River crossing", point: point(89, 38), detail: "Courier en route across the river." },
  { value: "library", label: "Library", point: point(152, 15), detail: "Leave at the east entrance before closing." },
];
const blocks: MapLayer[] = [];
for (const [left, right] of [
  [0, 26],
  [30, 62],
  [108, 134],
  [138, 164],
]) {
  for (const [top, bottom] of [
    [0, 13],
    [17, 36],
    [40, 64],
    [68, 85],
  ]) {
    blocks.push({
      kind: (left === 30 && top === 17) || (left === 108 && top === 40) ? "park" : "block",
      points: [point(left, top), point(right, top), point(right, bottom), point(left, bottom)],
    });
  }
}
export const district: MapLayer[] = [
  ...blocks,
  {
    kind: "water",
    points: [
      point(68, 0),
      point(72, 14),
      point(82, 30),
      point(80, 48),
      point(68, 74),
      point(66, 85),
      point(83, 85),
      point(87, 71),
      point(99, 47),
      point(100, 28),
      point(89, 12),
      point(85, 0),
    ],
  },
  { kind: "street", points: [point(0, 15), point(164, 15)] },
  { kind: "street", points: [point(0, 38), point(164, 38)] },
  { kind: "street", points: [point(0, 66), point(164, 66)] },
  { kind: "street", points: [point(28, 0), point(28, 85)] },
  { kind: "street", points: [point(136, 0), point(136, 85)] },
  {
    kind: "route",
    points: [
      routeStops[0].point,
      point(28, 66),
      point(28, 38),
      routeStops[1].point,
      point(136, 38),
      point(136, 15),
      routeStops[2].point,
    ],
  },
];
