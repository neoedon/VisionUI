"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { Description } from "@/components/ui/form";
import { MapView } from "@/components/ui/map";
import { district, routeStops } from "../sample-route";

function Journey() {
  const [active, setActive] = React.useState("bridge");
  return (
    <MapView label="Courier route" markers={routeStops} layers={district} value={active} onValueChange={setActive} />
  );
}

function Dispatch() {
  const [stops, update] = React.useState(routeStops);
  return (
    <MapView
      label="Dispatch"
      markers={stops}
      layers={district.filter((layer) => layer.kind !== "route")}
      heatmap={routeStops.map(({ point }, i) => ({ point, weight: 1 / (i + 1) }))}
      onMarkerMove={(id, point) =>
        update((prev) => prev.map((marker) => (marker.value === id ? { ...marker, point } : marker)))
      }
      renderDetails={({ label, point }) => (
        <Description role="status">
          {label} · {point.map((n) => n.toFixed(5)).join(", ")}
        </Description>
      )}
    />
  );
}
export const mapsSamples = {
  Map: {
    wide: true,
    usage: <Journey />,
    examples: [
      { label: "Dispatch · drag a pin or use its arrow keys", content: <Dispatch /> },
      { label: "Single location", content: <MapView label="Pickup" markers={[routeStops[0]]} /> },
      {
        label: "Across the date line",
        content: (
          <MapView
            label="Ocean crossing"
            markers={[
              { label: "West", value: "a", point: [179, 12] },
              { label: "East", value: "b", point: [-179, 12] },
            ]}
            layers={[
              {
                kind: "route",
                points: [
                  [179, 12],
                  [-179, 12],
                ],
              },
            ]}
          />
        ),
      },
      { label: "Empty", content: <MapView label="Saved places" markers={[]} /> },
    ],
  },
} satisfies Record<string, Samples>;
