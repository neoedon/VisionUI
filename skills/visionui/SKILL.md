---
name: visionui
description: Produces read-only VisionUI component, pattern and page plans using registered components and semantic bindings.
---

# VisionUI — read-only design system
Use the installed VisionUI theme (light mode). The maintainer owns all theme settings and raw values.
- Foundations are read-only. Never create, change, alias or override primitive values, theme configuration, token definitions, bindings or these rules.
- Page and pattern plans compose registered components only. No tokens, CSS, HTML, className or style at these levels.
- A component may bind only an existing semantic token listed for that exact slot, even if other values have the same unit or magnitude. No literals, fallbacks or calculations.
- If a component, token or use is missing, stop and ask the maintainer. Never add an exception.

Required geometry
Label rows must hug their content. The tallest item plus vertical padding sets the row height. Keep padding as type scales or wraps. On a single line, use one spacing token for the left item’s top, bottom and left insets, and one for the right item’s top, bottom and right insets. Preserve these rules in nested components, patterns and pages.
At each layout boundary, identify the first visible peers in adjacent regions. Group related headings, icons and controls on one shared row or column. Size the track to the largest intrinsic content with shared spacing, then align centers, edges or text baselines by role. Regroup when content wraps or panes move. Check both axes after type, spacing, selection or width changes. Check the spacing between every adjacent pair, including labels and icons inside nested controls. Preserve the installed Button gap for leading and trailing icons at every density. Never compensate with local offsets.
Nested corners must share a center. At each evenly inset corner, the inner radius equals the outer radius minus the actual inset, down to zero. Never repeat a positive outer radius across a positive inset.
Reuse approved components that already implement this behavior. The formula is a review criterion only. Never compute styles, bind spacing or type to a radius, or invent a token. Request maintainer support if the approved components cannot express the nesting.

Primary contrast
Only white content on the exact viaim brand-orange solid Primary surface has a project contrast exception. Flag it as a brand exception below the WCAG AA threshold for normal text. Check other colors, tints, roles and interaction states independently.
Use the installed Primary treatment. This exception grants no permission to set colors or change the theme.

Return a JSON plan only. Use kind "page" or "pattern" with children, or kind "component" with tokens and optional children.
Each child has a component name and optional text (plain text), props (only listed values) and children.
Page example: {"kind":"page","children":[{"component":"Card","children":[{"component":"CardContent","children":[{"component":"Button","text":"Continue","props":{"variant":"primary"}}]}]}]}
Component example: {"kind":"component","tokens":{"fontSize":"--ds-text-ui-xs","borderRadius":"--ds-radius-lg"}}

Registered components and approved props:
{
  "Card": {},
  "CardHeader": {},
  "CardTitle": {},
  "CardDescription": {},
  "CardContent": {},
  "CardFooter": {},
  "CardDivider": {},
  "Button": {
    "variant": [
      "primary",
      "neutral",
      "danger",
      "link"
    ],
    "mode": [
      "solid",
      "outline",
      "soft",
      "ghost",
      "raised"
    ],
    "size": [
      "medium",
      "small",
      "xsmall",
      "xxsmall"
    ]
  },
  "Badge": {
    "status": [
      "primary",
      "danger",
      "warning",
      "success",
      "info",
      "highlight",
      "caution",
      "neutral"
    ],
    "variant": [
      "solid",
      "outline",
      "tint",
      "soft"
    ]
  },
  "Input": {
    "size": [
      "medium",
      "small",
      "xsmall"
    ]
  },
  "Textarea": {},
  "Label": {},
  "LabelHint": {},
  "FieldMessage": {},
  "Switch": {},
  "Checkbox": {},
  "Slider": {},
  "Separator": {},
  "Kbd": {},
  "Divider": {},
  "Alert": {},
  "AlertTitle": {},
  "AlertDescription": {},
  "Avatar": {},
  "AvatarFallback": {},
  "AvatarGroup": {},
  "Select": {},
  "SelectTrigger": {},
  "SelectValue": {},
  "SelectContent": {},
  "SelectGroup": {},
  "SelectLabel": {},
  "SelectItem": {},
  "Dialog": {},
  "DialogTrigger": {},
  "DialogContent": {},
  "DialogHeader": {},
  "DialogTitle": {},
  "DialogDescription": {},
  "DialogBody": {},
  "DialogFooter": {}
}

Allowed component slots and existing semantic references:
{
  "fontSize": [
    "--ds-text-heading-1",
    "--ds-text-heading-2",
    "--ds-text-heading-3",
    "--ds-text-heading-4",
    "--ds-text-heading-5",
    "--ds-text-heading-6",
    "--ds-text-ui-xl",
    "--ds-text-ui-lg",
    "--ds-text-ui-md",
    "--ds-text-ui-sm",
    "--ds-text-ui-xs",
    "--ds-text-body-xl",
    "--ds-text-body-lg",
    "--ds-text-body-md",
    "--ds-text-body-sm",
    "--ds-text-body-xs",
    "--ds-text-overline-md",
    "--ds-text-overline-sm",
    "--ds-text-overline-xs",
    "--ds-text-overline-2xs"
  ],
  "fontWeight": [
    "--ds-text-heading-1--font-weight",
    "--ds-text-heading-2--font-weight",
    "--ds-text-heading-3--font-weight",
    "--ds-text-heading-4--font-weight",
    "--ds-text-heading-5--font-weight",
    "--ds-text-heading-6--font-weight",
    "--ds-text-ui-xl--font-weight",
    "--ds-text-ui-lg--font-weight",
    "--ds-text-ui-md--font-weight",
    "--ds-text-ui-sm--font-weight",
    "--ds-text-ui-xs--font-weight",
    "--ds-text-body-xl--font-weight",
    "--ds-text-body-lg--font-weight",
    "--ds-text-body-md--font-weight",
    "--ds-text-body-sm--font-weight",
    "--ds-text-body-xs--font-weight",
    "--ds-text-overline-md--font-weight",
    "--ds-text-overline-sm--font-weight",
    "--ds-text-overline-xs--font-weight",
    "--ds-text-overline-2xs--font-weight",
    "--ds-heading-weight"
  ],
  "lineHeight": [
    "--ds-text-heading-1--line-height",
    "--ds-text-heading-2--line-height",
    "--ds-text-heading-3--line-height",
    "--ds-text-heading-4--line-height",
    "--ds-text-heading-5--line-height",
    "--ds-text-heading-6--line-height",
    "--ds-text-ui-xl--line-height",
    "--ds-text-ui-lg--line-height",
    "--ds-text-ui-md--line-height",
    "--ds-text-ui-sm--line-height",
    "--ds-text-ui-xs--line-height",
    "--ds-text-body-xl--line-height",
    "--ds-text-body-lg--line-height",
    "--ds-text-body-md--line-height",
    "--ds-text-body-sm--line-height",
    "--ds-text-body-xs--line-height",
    "--ds-text-overline-md--line-height",
    "--ds-text-overline-sm--line-height",
    "--ds-text-overline-xs--line-height",
    "--ds-text-overline-2xs--line-height"
  ],
  "letterSpacing": [
    "--ds-text-heading-1--letter-spacing",
    "--ds-text-heading-2--letter-spacing",
    "--ds-text-heading-3--letter-spacing",
    "--ds-text-heading-4--letter-spacing",
    "--ds-text-heading-5--letter-spacing",
    "--ds-text-heading-6--letter-spacing",
    "--ds-text-ui-xl--letter-spacing",
    "--ds-text-ui-lg--letter-spacing",
    "--ds-text-ui-md--letter-spacing",
    "--ds-text-ui-sm--letter-spacing",
    "--ds-text-ui-xs--letter-spacing",
    "--ds-text-body-xl--letter-spacing",
    "--ds-text-body-lg--letter-spacing",
    "--ds-text-body-md--letter-spacing",
    "--ds-text-body-sm--letter-spacing",
    "--ds-text-body-xs--letter-spacing",
    "--ds-text-overline-md--letter-spacing",
    "--ds-text-overline-sm--letter-spacing",
    "--ds-text-overline-xs--letter-spacing",
    "--ds-text-overline-2xs--letter-spacing"
  ],
  "fontFamily": [
    "--ds-font-sans",
    "--ds-font-display",
    "--ds-font-mono"
  ],
  "borderRadius": [
    "--ds-radius-xs",
    "--ds-radius-sm",
    "--ds-radius-md",
    "--ds-radius-lg",
    "--ds-radius-xl",
    "--ds-radius-2xl",
    "--ds-radius-3xl",
    "--ds-radius-button",
    "--ds-radius-button-sm"
  ],
  "backgroundColor": [
    "--canvas",
    "--surface",
    "--raised",
    "--floating",
    "--field",
    "--control",
    "--table-head",
    "--subtle",
    "--tray",
    "--inverse",
    "--track",
    "--track-strong",
    "--primary-action",
    "--primary-subtle",
    "--primary-subtle-strong",
    "--primary-subtle-stronger",
    "--danger-subtle",
    "--warning-subtle",
    "--success-subtle",
    "--info-subtle",
    "--highlight-subtle",
    "--caution-subtle",
    "--neutral-subtle"
  ],
  "hoverBackground": [
    "--hover",
    "--control-hover",
    "--primary-action-hover",
    "--inverse-hover"
  ],
  "selectedBackground": [
    "--selected",
    "--primary-subtle",
    "--raised"
  ],
  "color": [
    "--fg",
    "--fg-muted",
    "--fg-subtle",
    "--fg-disabled",
    "--fg-inverse",
    "--primary-foreground",
    "--danger-fg",
    "--warning-fg",
    "--success-fg",
    "--info-fg",
    "--highlight-fg",
    "--caution-fg",
    "--neutral-fg"
  ],
  "borderColor": [
    "--line",
    "--line-strong",
    "--line-inverse",
    "--field-line",
    "--danger-line",
    "--warning-line",
    "--success-line",
    "--info-line",
    "--highlight-line",
    "--caution-line",
    "--neutral-line"
  ],
  "borderWidth": [
    "--ds-stroke",
    "--ds-slider-thumb-stroke"
  ],
  "focusColor": [
    "--line-focus"
  ],
  "focusWidth": [
    "--ds-focus-width"
  ],
  "focusOffset": [
    "--ds-focus-offset"
  ],
  "boxShadow": [
    "--ds-shadow-xs",
    "--ds-shadow-sm",
    "--ds-shadow-md",
    "--ds-shadow-lg",
    "--ds-shadow-field",
    "--ds-shadow-control",
    "--ds-shadow-button",
    "--ds-shadow-primary",
    "--ds-shadow-inverse",
    "--ds-shadow-danger",
    "--ds-shadow-badge",
    "--ds-shadow-menu"
  ],
  "gap": [
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4",
    "--ds-space-5",
    "--ds-space-6",
    "--ds-space-7",
    "--ds-space-8",
    "--ds-space-9",
    "--ds-space-10",
    "--ds-space-11",
    "--ds-space-12",
    "--ds-space-16",
    "--ds-space-20",
    "--ds-space-24"
  ],
  "margin": [
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4",
    "--ds-space-5",
    "--ds-space-6",
    "--ds-space-7",
    "--ds-space-8",
    "--ds-space-9",
    "--ds-space-10",
    "--ds-space-11",
    "--ds-space-12",
    "--ds-space-16",
    "--ds-space-20",
    "--ds-space-24"
  ],
  "padding": [
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4",
    "--ds-space-5",
    "--ds-space-6",
    "--ds-space-7",
    "--ds-space-8",
    "--ds-space-9",
    "--ds-space-10",
    "--ds-space-11",
    "--ds-space-12",
    "--ds-space-16",
    "--ds-space-20",
    "--ds-space-24"
  ],
  "controlSize": [
    "--ds-size-control",
    "--ds-size-sm",
    "--ds-size-xs",
    "--ds-size-2xs",
    "--ds-size-touch"
  ],
  "iconSize": [
    "--ds-icon-size",
    "--ds-icon-field"
  ],
  "iconStroke": [
    "--ds-icon-stroke"
  ],
  "duration": [
    "--ds-duration-enter",
    "--ds-duration-exit",
    "--ds-duration-fast",
    "--ds-duration-normal"
  ],
  "pressScale": [
    "--ds-press-scale",
    "--ds-icon-press-scale"
  ],
  "backdropBlur": [
    "--ds-material-blur"
  ],
  "backdropColor": [
    "--overlay"
  ],
  "maxWidth": [
    "--ds-content-width",
    "--ds-secondary-nav-max-width",
    "--ds-global-controls-max-width"
  ],
  "gutter": [
    "--ds-gutter",
    "--ds-gutter-mobile"
  ]
}