import type { ComponentDoc } from "../component-docs";

export const colorsDocs = {
  "Color area": {
    source: "color-picker",
    parts: ["ColorArea"],
    description: "Pick saturation and brightness on a two-dimensional plane.",
    anatomy:
      "A focusable plane tracks the pointer and announces both values. Left and right adjust saturation, up and down adjust brightness.",
    code: "<ColorArea defaultValue={{h: 215, s: 0.7, v: 0.8}} />",
    customize:
      "Hold Shift for larger keyboard steps. The controlled value uses hue in degrees and fractions for the other channels.",
    foundations: ["Color", "Stroke"],
    related: ["Color slider", "Color picker"],
    api: [
      ["value / defaultValue", "{h, s, v}", "—"],
      ["onValueChange", "(next: Hsv) => void", "—"],
      ["disabled", "boolean", "false"],
      ["label", "string", "Saturation and brightness"],
    ],
  },
  "Color slider": {
    source: "color-picker",
    parts: ["ColorSlider"],
    description: "Choose a hue, saturation or brightness using a shared Slider.",
    anatomy: "The selected channel controls the gradient and the slider value. Other channels remain unchanged.",
    code: '<ColorSlider channel="h" defaultValue={{h: 140, s: 1, v: 1}} />',
    customize: "Share one HSV object between sliders and the color area. Keep hue when the color becomes gray.",
    foundations: ["Color", "Spacing"],
    related: ["Slider", "Color area", "Color picker"],
    api: [
      ["value / defaultValue", "{h, s, v}", "—"],
      ["onValueChange", "(next: Hsv) => void", "—"],
      ["disabled", "boolean", "false"],
      ["channel", "h | s | v", "h"],
    ],
  },
  "Color swatch": {
    source: "color-swatch",
    parts: ["ColorSwatch"],
    description: "Preview an individual color or gradient.",
    anatomy: "The fill clips inside a uniform stroke. Supply a label for a standalone swatch.",
    code: '<ColorSwatch label="Sample" value="teal" />',
    customize: "Omit the label when nearby text already identifies the color.",
    foundations: ["Color", "Radius", "Stroke"],
    related: ["Color swatch picker", "Color field"],
    api: [
      ["value", "CSS color", "—"],
      ["label", "string", "—"],
      ["image", "CSS image", "—"],
      ["children", "ReactNode", "—"],
    ],
  },
  "Color swatch picker": {
    source: "color-swatch",
    parts: ["ColorSwatchPicker"],
    description: "Choose one of several named color presets.",
    anatomy: "Each option pairs a Button with a Color swatch. The selected button shows a white checkmark and exposes its pressed state.",
    code: '<ColorSwatchPicker colors={["teal", "tomato"]} defaultValue="teal" />',
    customize: "Pass a unique list of resolved colors. The current value remains unchanged until a button is pressed.",
    foundations: ["Color", "Spacing"],
    related: ["Color swatch", "Color picker", "Button"],
    api: [
      ["colors", "readonly string[]", "—"],
      ["value / defaultValue", "string", "—"],
      ["onValueChange", "(color: string) => void", "—"],
      ["label", "string", "Pick color"],
      ["disabled", "boolean", "false"],
    ],
  },
} satisfies Record<string, ComponentDoc>;
