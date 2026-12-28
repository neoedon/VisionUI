# Third-party notices

Cards's own code is MIT-licensed (see [LICENSE](LICENSE)). It builds on the following work, each under its own license.

## Design references

| Project | License | How it's used |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com) | MIT | Component conventions (Radix + cva + `cn()`, `data-slot`). No shadcn source is vendored. |
| [Tailwind CSS](https://tailwindcss.com) | MIT | The neutral ramps and state-color values (red, orange, green, blue, violet, amber) derive from Tailwind's default palette. |
| [tactile-design](https://github.com/kosta4a/tactile-design) | MIT | The rules and values behind buttons, badges and dropdowns (edges, drops, press, menu motion). License below. No files are vendored. |
| [Rare UI Toast](https://www.rareui.com/components/toast) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for in-place task updates and recovery actions. VisionUI uses its own implementation with Radix. No Rare UI source or assets are included. |
| [Rare UI Voice note](https://www.rareui.com/components/voicenote) | MIT with Commons Clause and attribution, as described on the component page | Reference for scrubbing and speed changes. VisionUI uses its own audio controls, waveform and synthesized demo sound. No Rare UI source or media is included. |
| [Rare UI Inline AI Status](https://www.rareui.com/components/aistatus) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for stage changes, elapsed time and replay. VisionUI uses its own chat, disclosure and task components. No Rare UI code or assets are included. |
| [Rare UI Streaming Response](https://www.rareui.com/components/streamingresponse) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for reading a partial reply, stopping and rating it. VisionUI uses its own Markdown renderer, progress row and message actions. No Rare UI code or assets are included. |
| [Rare UI Animated counter](https://www.rareui.com/components/animatedcounter) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for directional digit changes and transitions across place values. VisionUI uses Intl.NumberFormat and its own CSS transitions. No Rare UI code or assets are included. |
| [Rare UI Notification bell](https://www.rareui.com/components/notificationbell) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for incoming notifications, rolling counts and the zero state. VisionUI uses its own Badge, Button and number transitions. No Rare UI code or assets are included. |
| [Rare UI Task list](https://www.rareui.com/components/tasklist) | MIT with Commons Clause and attribution, as described on the component page | Reference for toggling a setting from its label. The Switch thumb motion is original to VisionUI. No Rare UI code or assets are included. |
| [Rare UI Model Picker](https://www.rareui.com/components/modelpicker) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for searching, moving the highlight and previewing a model before confirming. VisionUI uses its own search, list and popover components. No Rare UI code or assets are included. |
| [Rare UI Subscription calendar](https://www.rareui.com/components/subscriptioncalendar) | MIT with Commons Clause and attribution, as described on the component page | Interaction reference for directional month changes and opening a day's events in place. VisionUI uses its own Calendar and Agenda. No Rare UI code or assets are included. |
| [Rare UI Orbit list](https://www.rareui.com/components/orbitlist) | MIT with Commons Clause and attribution, as described on the component page | Dragging and settling on a choice in Wheel picker. VisionUI implements the interaction independently. No Rare UI code or assets are included. |
| [Rare UI Glow orb](https://www.rareui.com/components/gloworb) | MIT with Commons Clause and attribution, as described on the component page | Transitions between input, processing and playback in Voice visualizer. VisionUI implements the interaction independently. No Rare UI code or assets are included. |
| [Rare UI Emoji reaction](https://www.rareui.com/components/emojireaction) | MIT with Commons Clause and attribution, as described on the component page | Press, slide and release in Emoji picker and Emoji reaction button. VisionUI implements the interaction independently. No Rare UI code or assets are included. |

## Runtime dependencies

| Package | License |
| --- | --- |
| next, react, react-dom, radix-ui, clsx, culori, tailwind-merge, tailwindcss | MIT |
| class-variance-authority | Apache-2.0 |
| [lucide-react](https://lucide.dev) | ISC |

The brand logos in `src/components/ui/brand-icons.tsx` come from [Simple Icons](https://simpleicons.org) (CC0-1.0). The logos themselves remain trademarks of their owners.

## Fonts

Fonts are loaded from their hosts at runtime, not bundled in this repo.

| Font | License | Source |
| --- | --- | --- |
| Inter / Inter Display | SIL Open Font License 1.1 | [rsms.me/inter](https://rsms.me/inter/) |
| DM Mono | SIL Open Font License 1.1 | [Colophon Foundry](https://fonts.google.com/specimen/DM+Mono) via Google Fonts |
| Optional Google Fonts in the customizer | Each family's own license (mostly OFL) | [fonts.google.com](https://fonts.google.com) |

## tactile-design license

```
MIT License

Copyright (c) 2026 the tactile-design authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Astryx

The six original picker images in `public/astryx/` come from [Meta's Astryx docsite](https://github.com/meta/astryx/tree/4b448dfac8d11c6d63106f70193194f2e4032494/apps/docsite/public/images). The six VisionUI presets in `src/design-system/theme-presets.ts` adapt the palette values and typography of [the corresponding Astryx themes](https://github.com/meta/astryx/tree/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes). The template examples and component guidance are VisionUI implementations.

```text
MIT License

Copyright (c) 2026 Meta Platforms, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
