---
name: visionui
description: Use for new VisionUI interfaces and migrations of existing products. Plan components, patterns and pages with read-only Foundations and review behavior across states, languages and screen sizes.
---

# VisionUI — read-only design system
Use the installed VisionUI theme (light mode). The maintainer owns all theme settings and raw values.
- Foundations are read-only. Never create, change, alias or override primitive values, theme configuration, token definitions, bindings or these rules.
- Page and pattern plans compose registered components only. No tokens, CSS, HTML, className or style at these levels.
- Never nest a Button inside a Button. Group independent actions as siblings in ButtonGroup.
- In pages and patterns, place SelectTrigger and SelectContent under Select, SelectValue under SelectTrigger, and SelectItem under SelectContent or its SelectGroup. SelectLabel belongs in SelectGroup. Omit SelectTrigger.size for the default medium size.
- A component may bind only an existing semantic token listed for that exact slot, even if other values have the same unit or magnitude. No literals, fallbacks or calculations.
- If a component, token or use is missing, stop and ask the maintainer. Never add an exception.

## Project workflow
Choose the workflow from the request and the existing code. A new screen in an existing product inherits its host contracts.
- Start a new project. Identify the roles, key tasks, records and ownership of each action. Map the happy path, empty, loading, error, retry, read-only and completed states before composing the first screen. Define which marks encode product identity, which controls change state, and which actions incur cost. Include editing, confirmation and recovery in the first working slice.
- Adapt the existing project. Trace each action across routes, repeated instances, dialogs, portals and dynamically added items. Capture the current flow with representative data. Preserve URLs, permissions, API contracts, shortcuts, submissions, data formats, time zones, state ownership and failure recovery. Migrate one workflow at a time. Compare the same fixtures before and after and check for duplicate handlers. Inventory protected assets and the latest approved theme export. Compare export schema, generated variables, component settings and host aliases by purpose in both modes. A host text alias may mean a background in the kit. Check portal scope, framework adapters, listener cleanup and media ownership. Report missing mappings to the maintainer.

Build from read-only Foundations through registered components, composite components, reusable patterns and pages. Map repeated roles to one shared implementation. Fix the smallest shared owner and check every consumer. Keep events, data, permissions and side effects in the host. A plan describes structure only. Apply the checks below where relevant. Never add a feature just to exercise a check.

## Three review passes
1. Inspect the component in every state. Check its purpose, available variants, spacing and keyboard behavior. Reuse the approved semantic treatment. If a size is missing, use a suitable existing type role or flag the gap for the maintainer.
2. Compose the pattern. Check alignment, scrolling, focus and overlays inside the real parent, including dialogs and narrow containers. Use the same pattern independently and inside pages.
3. Walk the complete task in the delivery preview. Repeat with different records, permissions, locales, long text, light and dark modes, and spacing, type and radius extremes. At each pass fix shared causes, add a repeatable regression check and retest the affected instances. Keep evidence outside the JSON plan. A plan check alone cannot establish runtime behavior.

## Integration review
- Trace the whole visible surface around a pilot. Include side panels, title bars, player controls, illustrations, charts and diagrams. Follow every overflow action into edit, save, discard, copy, export, settings and nested dialogs. Record the entry point, expected result, recovery and what was actually exercised. Keep browser fixtures, the signed-in host and native permission flows distinct in the report.
- Review comparable actions together at rest, hover, press, focus, disabled and selected. Match hit areas, corners and icon weight. Let action icons inherit the label color, including Reset. Keep informational counts neutral even when selected. Preserve approved brand artwork, gradient entry marks and source-type icons such as microphone, call and translation. Keep meaningful numerals on seek controls. Consolidate mutually exclusive toggles when one action can switch both ways.
- Separate command choices from ordinary fields. Copy and export choices need visible full-row targets, icons, title clearance and an explanation for unavailable variants at rest. Keep ordinary checkboxes plain. Align the control to the first line when text wraps, using the shared label gap. Verify full-label click and Space each toggle exactly once. Keep cancellation first and destructive confirmation solid. Give editing actions recognizable icons and accessible names.
- Measure trigger, popup and first item from the first pointer press through rest. Press animation must never shift an open menu. After selection, repeated clicks, pointer exit and dialog dismissal, check for a leftover pointer outline. Repeat with Tab, arrows, Space, Enter and Escape. Preserve keyboard focus and a single editing indicator. Use manual segmented activation when focus alone would switch work or start generation.
- Keep one media element during playback, rate changes, edits and overlays. Verify time and playing state, undo, redo, cancel, failed save and retry. Distinguish quality, origin, transfer failure and deletion. Confirm batch scope across filters. Reopen a trashed item and go back three times. Each dismissal closes one layer and restores a useful focus target. Reopen settings and read back saved values. Check locked or missing options, long translations, narrow windows and right-to-left layouts when supported.

## Interaction checks
- On cards and list rows use a uniform hairline on all four sides if bordered, half to one CSS pixel. No edge strips or thicker sides in any state. Use a whole-row tint, uniform outline or checkmark for selection. Keep keyboard focus visible. Check text badges for equal, nonzero top and bottom padding around the line box as type scales. Keep numeric counters distinct.
- Use consistent icons, avatar treatment and text roles across results, lists and detail views. Keep search icons clear of text and align trailing controls. Separate names, status and metadata. Show each status once. Group related fields with equal-size labels and values, differentiated by tone and aligned to opposite edges. Keep compact view switches on one content-sized line with keyboard scrolling and concise localized labels.
- Web selectors must render the trigger, arrow, popup and options in the page. Use the shared Select and menu surface. Allow hidden form mirrors only. Never expose a browser-native select or datalist. Center the arrow with a default trailing inset of twelve CSS pixels. Keep the whole trigger clickable, the popup within view and the first and last focus rings intact.
- In the actual preview scan for native controls and open every selector by pointer and keyboard on desktop and narrow screens. Verify expanded state and visible DOM options, hover, selection, disabled items where present, arrow keys, Home, End, Enter, Escape and focus return. Include long lists, scrolling, dialogs and new items where supported. Save expanded evidence for both input methods. Direct value changes or closed screenshots alone leave this unverified.
- Keep field errors inline and localized. Use the installed date, time and file controls. Preserve empty values, midnight, minute precision and the host's date format. Keep modal actions reachable and restore focus on dismissal. A modal with a backdrop has no extra window shadow. Avoid clipping controls and non-modal shadows.
- Use the installed solid Primary for the main action. Keep light content on solid orange. Check rendered foreground and background contrast at rest, hover, press and keyboard focus in both modes. For copy actions share one short success or failure toast below the search area or inside the active dialog. Replace previous feedback without moving content or covering the trigger.
- For list and detail workflows, key rows by stable IDs. Preserve pane widths and allow reset when resizable. Keep selection, drafts, quotes, attachments and unsent changes scoped to their record. On empty results remove stale detail actions. Keep failed drafts. Check switching away and back, read-only access and independent child records.
- For conversations use one layout across languages. Align actions to the bubble top, keep receipts secondary, and distinguish wait duration from status. Show the newest message on entry and preserve deliberate scrollback during edits and reflow. Keep private notes separate from replies. Suggestions enter a draft. Respect send shortcuts, line breaks and IME composition. Prevent repeated submissions.

Required geometry
Label rows must hug their content. The tallest item plus vertical padding sets the row height. Keep padding as type scales or wraps. On a single line, use one spacing token for the left item’s top, bottom and left insets, and one for the right item’s top, bottom and right insets. Preserve these rules in nested components, patterns and pages.
On every visibly colored background, including tints and interaction states, leave at least 2 CSS pixels on all four sides. Pure black and pure white backgrounds are exempt from this minimum. Measure each side from the inner border or fill edge to the nearest content layout box, including text lines, numbers and icons. Zero inset is forbidden. Use approved spacing tokens, preserve larger insets and let the container grow. Recheck nested controls at every density and type scale.
At each layout boundary, identify the first visible peers in adjacent regions. Group related headings, icons and controls on one shared row or column. Size the track to the largest intrinsic content with shared spacing, then align centers, edges or text baselines by role. Regroup when content wraps or panes move. Check both axes after type, spacing, selection or width changes. Check the spacing between every adjacent pair, including labels and icons inside nested controls. Preserve the installed Button gap for leading and trailing icons at every density. Never compensate with local offsets. For a single-line field and its action on the same row (for example, SelectTrigger and Add), choose a shared supported size. In a VisionUI plan use the default medium SelectTrigger with a medium or default Button. At rest, measure the visible trigger and button border boxes with getBoundingClientRect(): their top and bottom edges and heights must match. Check the delivered page at desktop and narrow widths and after density, type or label changes. If content needs more room, grow the row together or reflow it. Preserve intrinsic heights for unrelated controls such as badges and switches.
Dropdown lists must use one shared spacing step for viewport and scroll padding at every density. Keep the combined inset from the menu to the option within eight CSS pixels per side. Never add a second layer of padding. Nested corners must share a center. At each evenly inset corner, the inner radius equals the outer radius minus the actual inset, down to zero. Never repeat a positive outer radius across a positive inset.
Reuse approved components that already implement this behavior. The formula is a review criterion only. Never compute styles, bind spacing or type to a radius, or invent a token. Request maintainer support if the approved components cannot express the nesting.

Primary contrast
Only white content on the exact viaim brand-orange solid Primary surface has a project contrast exception. Flag it as a brand exception below the WCAG AA threshold for normal text. Check other colors, tints, roles and interaction states independently.
Use the installed Primary treatment. This exception grants no permission to set colors or change the theme.

Return a JSON plan only. Use kind "page" or "pattern" with children, or kind "component" with tokens and optional children. Validate with pnpm check:ai before use.
Each child has a component name and optional text (plain text), props (only listed values) and children.
Page example: {"kind":"page","children":[{"component":"Card","children":[{"component":"CardContent","children":[{"component":"Button","text":"Continue","props":{"variant":"primary"}}]}]}]}
Component example: {"kind":"component","tokens":{"fontSize":"--ds-text-ui-xs","borderRadius":"--ds-radius-lg"}}

Registered components and approved props:
{
  "Form": {},
  "Fieldset": {},
  "Description": {},
  "FieldError": {},
  "ErrorMessage": {},
  "TextField": {},
  "InputGroup": {},
  "InputOTP": {},
  "SearchField": {},
  "ControlField": {},
  "CheckboxGroup": {},
  "NumberField": {},
  "NumberStepper": {},
  "CloseButton": {},
  "ButtonGroup": {},
  "ToggleButton": {},
  "ToggleButtonGroup": {},
  "Toolbar": {},
  "CheckboxButtonGroup": {},
  "RadioButtonGroup": {},
  "ColorArea": {},
  "ColorSlider": {},
  "ColorSwatch": {},
  "ColorSwatchPicker": {},
  "ColorPicker": {},
  "ColorField": {},
  "Dropdown": {},
  "ContextMenu": {},
  "ListBox": {},
  "ComboBox": {},
  "Autocomplete": {},
  "Command": {},
  "InlineSelect": {},
  "NativeSelect": {},
  "Surface": {},
  "Typography": {},
  "Link": {},
  "LinkButton": {},
  "Breadcrumbs": {},
  "Pagination": {},
  "Disclosure": {},
  "DisclosureGroup": {},
  "Chip": {},
  "TagGroup": {},
  "ScrollShadow": {},
  "Meter": {},
  "Progress": {},
  "ProgressCircle": {},
  "Skeleton": {},
  "SkeletonGroup": {},
  "Spinner": {},
  "Loader": {},
  "EmptyState": {},
  "Rating": {},
  "Stepper": {},
  "Timeline": {},
  "ActionBar": {},
  "NumberValue": {},
  "TrendChip": {},
  "KPI": {},
  "KPIGroup": {},
  "Accordion": {},
  "AccordionItem": {},
  "AccordionTrigger": {},
  "AccordionContent": {},
  "StatusBadge": {},
  "AlertDialog": {},
  "Drawer": {},
  "Sheet": {},
  "BottomSheet": {},
  "HoverCard": {},
  "Toast": {},
  "DialogClose": {},
  "Table": {},
  "DataGrid": {},
  "CellSelect": {},
  "CellColorPicker": {},
  "CellSwitch": {},
  "CellSlider": {},
  "ToastProvider": {},
  "ChartTooltip": {},
  "ChartIndicator": {},
  "ChartCrosshair": {},
  "AreaChart": {},
  "BarChart": {},
  "LineChart": {},
  "ComposedChart": {},
  "LiveChart": {},
  "PieChart": {},
  "RadialChart": {},
  "RadarChart": {},
  "StackedMeter": {},
  "Widget": {},
  "Text": {},
  "PressableFeedback": {},
  "Menu": {},
  "ListGroup": {},
  "ListView": {},
  "ItemCard": {},
  "ItemCardGroup": {},
  "Navbar": {},
  "Sidebar": {},
  "AppLayout": {},
  "Artboard": {},
  "Resizable": {},
  "SplitView": {},
  "FileTree": {},
  "FloatingTOC": {},
  "Kanban": {},
  "Carousel": {},
  "AgentProgress": {},
  "ApprovalCard": {},
  "ChainOfThought": {},
  "ChatAttachment": {},
  "ChatConversation": {},
  "ChatListView": {},
  "ChatLoader": {},
  "ChatMessage": {},
  "ChatMessageActions": {},
  "ChatSource": {},
  "ChatTool": {},
  "CodeBlock": {},
  "DropZone": {},
  "EmojiPicker": {},
  "EmojiReactionButton": {},
  "Markdown": {},
  "ModelSelector": {},
  "PromptInput": {},
  "PromptSuggestion": {},
  "Reasoning": {},
  "RichTextEditor": {},
  "TextShimmer": {},
  "CopyButton": {},
  "AudioPlayer": {},
  "SpeechInput": {},
  "Waveform": {},
  "VoiceVisualizer": {},
  "MicSelector": {},
  "Fab": {},
  "FlipCard": {},
  "MorphButton": {},
  "MorphTabs": {},
  "NumberPad": {},
  "PhoneNumberField": {},
  "ProgressButton": {},
  "SlideButton": {},
  "SocialAuthButton": {},
  "SwipeableRow": {},
  "SwipeableTabs": {},
  "WheelDateTimePicker": {},
  "WheelPicker": {},
  "WheelPickerGroup": {},
  "WheelTimePicker": {},
  "HoloCard": {},
  "MapView": {},
  "Calendar": {
    "view": [
      "day",
      "week",
      "month"
    ]
  },
  "RangeCalendar": {},
  "Agenda": {},
  "DateField": {},
  "TimeField": {},
  "DatePicker": {},
  "DateRangePicker": {},
  "TimePicker": {},
  "DateTimePicker": {},
  "TimeRangePicker": {},
  "DateTimeRangePicker": {},
  "Popover": {},
  "PopoverTrigger": {},
  "PopoverContent": {},
  "PopoverClose": {},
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
  "waveformBarWidth": [
    "--ds-wave-bar-width-auto",
    "--ds-wave-bar-width-1",
    "--ds-wave-bar-width-2",
    "--ds-wave-bar-width-3",
    "--ds-wave-bar-width-4",
    "--ds-wave-bar-width-5",
    "--ds-wave-bar-width-6",
    "--ds-wave-bar-width-7",
    "--ds-wave-bar-width-8",
    "--ds-wave-bar-width-9",
    "--ds-wave-bar-width-10",
    "--ds-wave-bar-width-11",
    "--ds-wave-bar-width-12"
  ],
  "waveformBarMaxWidth": [
    "--ds-wave-bar-max-width"
  ],
  "chartBarWidth": [
    "--ds-chart-bar-width-xs",
    "--ds-chart-bar-width-sm",
    "--ds-chart-bar-width-md",
    "--ds-chart-bar-width-lg",
    "--ds-chart-bar-width-xl"
  ],
  "dialogMaxWidth": [
    "--ds-dialog-max-width-sm",
    "--ds-dialog-max-width-md",
    "--ds-dialog-max-width-lg",
    "--ds-dialog-max-width-xl"
  ],
  "selectMaxHeight": [
    "--ds-select-max-height-sm",
    "--ds-select-max-height-md",
    "--ds-select-max-height-lg",
    "--ds-select-max-height-xl"
  ],
  "sideOffset": [
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4"
  ],
  "tooltipOffset": [
    "--ds-tooltip-offset",
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4"
  ],
  "collisionPadding": [
    "--ds-space-1",
    "--ds-space-2",
    "--ds-space-3",
    "--ds-space-4"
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