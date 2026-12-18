"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { MapView } from "@/components/ui/map";
import { district, routeStops } from "../sample-route";

function Journey() {
  const [active, setActive] = React.useState("bridge");
  return (
    <MapView label="Courier route" markers={routeStops} layers={district} value={active} onValueChange={setActive} />
  );
}

export const mapsSamples = {
  Map: {
    wide: true,
    usage: <Journey />,
    examples: [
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
