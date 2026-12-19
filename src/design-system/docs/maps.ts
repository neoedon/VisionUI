import type { ComponentDoc } from "../component-docs";

export const mapsDocs = {
  Map: {
    source: "map",
    parts: ["MapView"],
    description: "Explore locations and routes from your own coordinates.",
    anatomy:
      "MapView fits local vector layers and markers in longitude, latitude order. Choose a pin or use the location list to reach a stop outside the current view.",
    code: '<MapView label="Stops" markers={[\n  {value: "a", label: "Pier", point: [0.01, 0.02]},\n  {value: "b", label: "Museum", point: [0.02, 0.03]},\n]} layers={[{kind: "route", points: [[0.01,0.02], [0.02,0.03]]}]} />',
    customize:
      "Drag to pan or use arrow keys. Use + and − to zoom and Home to fit all layers. No tile server or device location is required.",
    foundations: ["Spacing", "Radius", "Typography"],
    related: ["Inline select", "Button group", "Widget"],
    api: [
      ["camera / defaultCamera", "{ x, y, zoom }", "—"],
      ["onCameraChange", "(camera) => void", "—"],
      ["onMarkerMove", "(value, [longitude, latitude]) => void", "—"],
      ["markers[].icon", "ReactNode", "—"],
      ["heatmap", "{ point, weight }[]", "—"],
      ["renderDetails", "(marker) => ReactNode", "—"],
      ["label", "string", "—"],
      ["markers", "readonly MapMarker[]", "—"],
      ["layers", "readonly MapLayer[]", "[]"],
      ["value", "string", "—"],
      ["defaultValue", "string", "first marker"],
      ["onValueChange", "(value: string) => void", "—"],
    ],
  },
} satisfies Record<string, ComponentDoc>;
