# Colored backgrounds and content insets

A visible fill needs at least **2 CSS pixels on every side** between the inner edge of the stroke and the nearest line box, icon or control. Pure black and pure white are exempt. Apply the rule to tints and interaction states as well as solid colors. Check each nested control independently. An outer margin, an outer focus ring and the blank space inside a glyph do not count.

Use the existing `--ds-space-1` padding step where a minimum is needed. At the densest setting it provides 3 px, leaving 2 px behind a 1 px inset stroke. Preserve larger padding. Controls must be able to grow with the content. A color swatch owns the space around its check. A photo can fill its avatar, while initials and counts need clearance from both the edge and neighboring avatars. For groups that can acquire a background in Studio, `surfaceClasses` supplies the first padding step while preserving component styles and explicit settings.

## Browser regression check

Open a running Studio build with Playwright CLI, then run the following from the repository root.

```sh
playwright-cli --session insets open 'http://127.0.0.1:3000/#components/all-components' --browser=chrome
playwright-cli --session insets run-code --filename scripts/check-colored-insets.pw
playwright-cli --session insets close
```

The check uses a fresh context and sets a visible orange primary in both themes. It reads the Studio navigation, opens the component usage and example previews, then inspects Patterns, Pages and the two galleries in Web and Native preview. Native is the Studio mobile layout rendered in Chrome. It does not run an iOS or Android binary.

| Profile | Settings |
| --- | --- |
| Default | Installed density, type and control sizes |
| Compact | Minimum spacing and control sizes with maximum type and button icon sizes |
| Spacious | Maximum spacing and control sizes with minimum type and button icon sizes |
| Tinted | Compact plus the light primary fill on 17 configurable backgrounds and trays |

For one profile, open a URL such as `http://127.0.0.1:3000/?insets=Tinted#components/all-components`. A failure reports the route, component, background and measured gaps in top, right, bottom, left order. Recheck the failing example in both themes and at both spacing limits.

The scan measures visible content in chromatic fills and neutral controls. It uses line height for text, SVG bounds for icons, the visible viewport for scrollable regions, and subtracts borders and inset rings. Purely graphical fills, hidden accessibility labels and chart cursors are outside the content check. The route sweep covers rendered examples. Exercise hover, press, keyboard focus and opened overlays separately using the component and workflow browser tests.
