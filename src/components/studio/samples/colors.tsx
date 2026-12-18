"use client";

import * as React from "react";
import { ColorArea, ColorSlider, type Hsv } from "@/components/ui/color-picker";
import { ColorSwatch, ColorSwatchPicker } from "@/components/ui/color-swatch";
import { Description, Fieldset } from "@/components/ui/form";
import { stateColors } from "@/design-system/tokens";
import type { Samples } from "../component-samples";

const initial: Hsv = { h: 213, s: 0.75, v: 0.8 };
const palette = Object.values(stateColors).map((item) => item.base);

function Channels() {
  const [color, set] = React.useState(initial);
  return (
    <Fieldset>
      <ColorArea value={color} onValueChange={set} />
      <ColorSlider value={color} onValueChange={set} />
      <ColorSlider value={color} channel="s" onValueChange={set} />
      <ColorSlider value={color} channel="v" onValueChange={set} />
      <Description>
        Hue {Math.round(color.h)}° · Saturation {Math.round(color.s * 100)}% · Brightness {Math.round(color.v * 100)}%
      </Description>
    </Fieldset>
  );
}

function Palette() {
  const [hex, choose] = React.useState<string>(palette[0]);
  return (
    <Fieldset>
      <ColorSwatchPicker colors={palette} value={hex} onValueChange={choose} />
      <Description role="status">Selected {hex}</Description>
    </Fieldset>
  );
}

export const colorsSamples = {
  "Color area": {
    wide: true,
    usage: <ColorArea defaultValue={initial} />,
    examples: [
      { label: "Linked HSV channels", content: <Channels /> },
      { label: "Locked", content: <ColorArea disabled defaultValue={initial} /> },
    ],
  },
  "Color slider": {
    wide: true,
    usage: <ColorSlider defaultValue={initial} />,
    examples: [
      { label: "Hue, saturation and brightness", content: <Channels /> },
      { label: "Disabled", content: <ColorSlider defaultValue={initial} disabled /> },
    ],
  },
  "Color swatch": {
    usage: <ColorSwatch label="Information" value={stateColors.info.base} />,
    examples: [
      {
        label: "Decorative preview alongside text",
        content: (
          <Description>
            <ColorSwatch value={stateColors.success.base} />
            Available
          </Description>
        ),
      },
    ],
  },
  "Color swatch picker": {
    usage: <Palette />,
    examples: [
      {
        label: "Read-only palette",
        content: <ColorSwatchPicker disabled colors={palette} defaultValue={palette[1]} />,
      },
    ],
  },
} satisfies Record<string, Samples>;
