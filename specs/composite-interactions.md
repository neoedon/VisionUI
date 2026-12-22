# Composite interaction review

The [reference inventory](./library-scope.json) contains 76 Web Pro and 56 Native Pro entries. Twenty entries occur in both catalogs, giving **112 distinct entries**. The links below open the local VisionUI examples. Native-only entries open Studio’s mobile layout. The related browser suites exercise the workflows described under each group.

## What the checks establish

1. **Source and distribution**. Run `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm check:library --list`, `pnpm check:components`, `pnpm check:themes` and `pnpm build`. The component tests validate 1,774 settings choices against their allowed use, the saved snapshot, prompts and registry defaults. The [composition plan](../plans/studio/composite-interactions.json) records the shared components. Public React props in the API tables do not expand the AI plan allowlist.
2. **Interaction**. Use the [browser suite instructions](./README.md#verification) and run all `scripts/check-*.pw` suites against Studio. Exercise pointer and keyboard actions, cancellation, disabled controls, reloading, scrolling and responsive layouts. Each suite uses an isolated context. A CLI response must have a result. Check any reported errors and the contents of result arrays.
3. **Layout and theme changes**. The catalog sweep visits 186 detail pages in each of two layouts. The [inset sweep](./colored-insets.md) visits 186 details, 15 pattern routes, 11 page routes and the component gallery in each layout, light and dark, with four profiles. This yields 3,408 route visits. Run the menu and contrast suites separately for open, hovered, pressed and keyboard states. The orange Primary exception is documented in the [suite table](./README.md#verification).

### Installing a configured theme

Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-registry-delivery.mts` while Studio is running. To check a production build on another port, append its origin. The [delivery check](../scripts/check-registry-delivery.mts) fetches the default registry, a registry with every field configured and its generated AI guide. It compares the delivered files with the source tree, resolves local imports including lazy modules, checks package declarations and reads the settings back from both outputs.

Short component links keep their previous encoding. Large ones use a versioned DEFLATE payload so a full configuration fits in an HTTP request. The older format remains readable. Both pass through the same component snapshot reader. The editable theme JSON stays unchanged.

### Boundaries

The catalog checks establish presence, API-example compilation and rendering. The suites below cover specific behaviors. The Native view uses React DOM in Chrome. Platform-specific gesture arbitration, haptics, assistive technology and device performance still require iOS and Android runtime verification. Maps use supplied coordinates and vector layers. Authentication, scheduling and chat use local sample data. Audio tests use synthetic input. HeroUI Pro and VisionUI expose different React APIs, and this review does not certify parity for every upstream prop, example or interaction state.

## Workflows and component links

### Navigation and panels

[App layout](http://127.0.0.1:3000/#components/app-layout) · [Navbar](http://127.0.0.1:3000/#components/navbar) · [Sidebar](http://127.0.0.1:3000/#components/sidebar) · [Floating TOC](http://127.0.0.1:3000/#components/floating-toc) · [Resizable](http://127.0.0.1:3000/#components/resizable) · [Split view](http://127.0.0.1:3000/#components/split-view/native) · [Sheet](http://127.0.0.1:3000/#components/sheet)

Persist panel state, collapse and resize panes, open the narrow drawer, restore focus and navigate the mailbox.

[compound](../scripts/check-compound.pw), [compound-controls](../scripts/check-compound-controls.pw), [workspace](../scripts/check-workspace.pw)

### Menus and search

[Command](http://127.0.0.1:3000/#components/command) · [Context menu](http://127.0.0.1:3000/#components/context-menu) · [Hover card](http://127.0.0.1:3000/#components/hover-card) · [Inline select](http://127.0.0.1:3000/#components/inline-select) · [Native select](http://127.0.0.1:3000/#components/native-select) · [Autocomplete](http://127.0.0.1:3000/#components/autocomplete/native) · [Combo box](http://127.0.0.1:3000/#components/combo-box/native)

Filter with multiple terms, move through a submenu, check and retain a choice, submit form values, preview references and dismiss overlays.

[compound-collections](../scripts/check-compound-collections.pw), [compound-writing](../scripts/check-compound-writing.pw), [menus](../scripts/check-menus.pw), [menu-geometry](../scripts/check-menu-geometry.pw), [pro-composition](../scripts/check-pro-composition.pw)

### Data and actions

[Action bar](http://127.0.0.1:3000/#components/action-bar) · [Data grid](http://127.0.0.1:3000/#components/data-grid) · [Table](http://127.0.0.1:3000/#components/table/native) · [Cell color picker](http://127.0.0.1:3000/#components/cell-color-picker) · [Cell select](http://127.0.0.1:3000/#components/cell-select) · [Cell slider](http://127.0.0.1:3000/#components/cell-slider) · [Cell switch](http://127.0.0.1:3000/#components/cell-switch)

Resize with pointer or keyboard, pin columns, expand a row, edit values and apply bulk actions. Cancel a move or load the next virtualized batch.

[compound](../scripts/check-compound.pw), [compound-misc](../scripts/check-compound-misc.pw), [compound-controls](../scripts/check-compound-controls.pw), [data](../scripts/check-data.pw)

### Collections

[Carousel](http://127.0.0.1:3000/#components/carousel) · [File tree](http://127.0.0.1:3000/#components/file-tree) · [Kanban](http://127.0.0.1:3000/#components/kanban) · [Item card](http://127.0.0.1:3000/#components/item-card) · [Item card group](http://127.0.0.1:3000/#components/item-card-group) · [List view](http://127.0.0.1:3000/#components/list-view)

Move files and tasks, retain selections across pages, scroll a long list, pause a carousel and use its modal view.

[compound-collections](../scripts/check-compound-collections.pw), [compound-misc](../scripts/check-compound-misc.pw), [workspace](../scripts/check-workspace.pw), [pro-composition](../scripts/check-pro-composition.pw)

### Choices and steps

[Checkbox button group](http://127.0.0.1:3000/#components/checkbox-button-group) · [Radio button group](http://127.0.0.1:3000/#components/radio-button-group) · [Segmented control](http://127.0.0.1:3000/#components/segmented-control) · [Stepper](http://127.0.0.1:3000/#components/stepper) · [Toggle button](http://127.0.0.1:3000/#components/toggle-button/native) · [Toggle button group](http://127.0.0.1:3000/#components/toggle-button-group/native)

Set single or multiple values, skip a disabled item, expand a selected label and reset a form.

[compound-controls](../scripts/check-compound-controls.pw), [compound-misc](../scripts/check-compound-misc.pw), [segmented-layout](../scripts/check-segmented-layout.pw), [pro-composition](../scripts/check-pro-composition.pw), [forms](../scripts/check-forms.pw)

### Numbers and input

[Number pad](http://127.0.0.1:3000/#components/number-pad/native) · [Number field](http://127.0.0.1:3000/#components/number-field/native) · [Number stepper](http://127.0.0.1:3000/#components/number-stepper) · [Phone number field](http://127.0.0.1:3000/#components/phone-number-field/native) · [Wheel picker](http://127.0.0.1:3000/#components/wheel-picker/native) · [Wheel picker group](http://127.0.0.1:3000/#components/wheel-picker-group/native) · [Rating](http://127.0.0.1:3000/#components/rating)

Check limits, step direction, disabled behavior, fractional display and keyboard, wheel and pointer input.

[forms](../scripts/check-forms.pw), [touch](../scripts/check-touch.pw), [compound-misc](../scripts/check-compound-misc.pw)

### Scheduling

[Agenda](http://127.0.0.1:3000/#components/agenda) · [Calendar](http://127.0.0.1:3000/#components/calendar/native) · [Date field](http://127.0.0.1:3000/#components/date-field/native) · [Date picker](http://127.0.0.1:3000/#components/date-picker/native) · [Date range picker](http://127.0.0.1:3000/#components/date-range-picker/native) · [Date and time picker](http://127.0.0.1:3000/#components/date-and-time-picker/native) · [Range calendar](http://127.0.0.1:3000/#components/range-calendar/native) · [Time picker](http://127.0.0.1:3000/#components/time-picker/native) · [Wheel date time picker](http://127.0.0.1:3000/#components/wheel-date-time-picker/native) · [Wheel time picker](http://127.0.0.1:3000/#components/wheel-time-picker/native)

Switch views, create and edit events, handle leap days, validate endpoints, book a same-day session and schedule across midnight.

[calendar](../scripts/check-calendar.pw), [compound-collections](../scripts/check-compound-collections.pw), [pro-composition](../scripts/check-pro-composition.pw), [touch](../scripts/check-touch.pw)

### Data visualization

[Area chart](http://127.0.0.1:3000/#components/area-chart) · [Bar chart](http://127.0.0.1:3000/#components/bar-chart) · [Chart crosshair](http://127.0.0.1:3000/#components/chart-crosshair/native) · [Chart indicator](http://127.0.0.1:3000/#components/chart-indicator/native) · [Chart tooltip](http://127.0.0.1:3000/#components/chart-tooltip) · [Composed chart](http://127.0.0.1:3000/#components/composed-chart) · [Line chart](http://127.0.0.1:3000/#components/line-chart) · [Live chart](http://127.0.0.1:3000/#components/live-chart/native) · [Pie chart](http://127.0.0.1:3000/#components/pie-chart) · [Radar chart](http://127.0.0.1:3000/#components/radar-chart) · [Radial chart](http://127.0.0.1:3000/#components/radial-chart) · [Stacked meter](http://127.0.0.1:3000/#components/stacked-meter/native)

Inspect chart values, stacked and grouped bars, target lines and custom tooltips. Check chart settings and reuse of Tooltip.

[charts](../scripts/check-charts.pw), [compound-controls](../scripts/check-compound-controls.pw), [compound-misc](../scripts/check-compound-misc.pw), [studio-browser](../scripts/check-studio-browser.pw)

### Metrics and summaries

[Badge](http://127.0.0.1:3000/#components/badge/native) · [Empty state](http://127.0.0.1:3000/#components/empty-state) · [KPI](http://127.0.0.1:3000/#components/kpi) · [KPI group](http://127.0.0.1:3000/#components/kpi-group) · [Loader](http://127.0.0.1:3000/#components/loader) · [Number value](http://127.0.0.1:3000/#components/number-value) · [Progress](http://127.0.0.1:3000/#components/progress/native) · [Progress circle](http://127.0.0.1:3000/#components/progress-circle/native) · [Timeline](http://127.0.0.1:3000/#components/timeline) · [Trend chip](http://127.0.0.1:3000/#components/trend-chip) · [Widget](http://127.0.0.1:3000/#components/widget)

Check status and progress, KPI grouping, date filters, empty results and dashboard cards at different widths.

[display](../scripts/check-display.pw), [charts](../scripts/check-charts.pw), [pro-composition](../scripts/check-pro-composition.pw)

### Motion and touch

[Fab](http://127.0.0.1:3000/#components/fab/native) · [Flip card](http://127.0.0.1:3000/#components/flip-card/native) · [Holo card](http://127.0.0.1:3000/#components/holo-card) · [Morph button](http://127.0.0.1:3000/#components/morph-button/native) · [Morph tabs](http://127.0.0.1:3000/#components/morph-tabs/native) · [Pressable feedback](http://127.0.0.1:3000/#components/pressable-feedback) · [Progress button](http://127.0.0.1:3000/#components/progress-button/native) · [Slide button](http://127.0.0.1:3000/#components/slide-button/native) · [Social auth button](http://127.0.0.1:3000/#components/social-auth-button/native) · [Swipeable row](http://127.0.0.1:3000/#components/swipeable-row/native) · [Swipeable tabs](http://127.0.0.1:3000/#components/swipeable-tabs/native)

Check hold completion and cancellation, slide confirmation, disabled destinations, RTL swiping, dismissal and keyboard alternatives.

[compound-misc](../scripts/check-compound-misc.pw), [touch](../scripts/check-touch.pw)

### Location

[Map](http://127.0.0.1:3000/#components/map)

Select and reposition a pin, pan, zoom, cross the date line and inspect a map embedded in Travel.

[map](../scripts/check-map.pw), [compound-misc](../scripts/check-compound-misc.pw)

### Writing and files

[Code block](http://127.0.0.1:3000/#components/code-block) · [Drop zone](http://127.0.0.1:3000/#components/drop-zone) · [Markdown](http://127.0.0.1:3000/#components/markdown) · [Rich text editor](http://127.0.0.1:3000/#components/rich-text-editor)

Validate uploads, copy text, append blocks, inspect a table, override code color and test selection formatting, undo, redo and JSON output.

[compound-controls](../scripts/check-compound-controls.pw), [compound-editor](../scripts/check-compound-editor.pw), [compound-writing](../scripts/check-compound-writing.pw), [messaging](../scripts/check-messaging.pw)

### Conversations

[Chat attachment](http://127.0.0.1:3000/#components/chat-attachment) · [Chat conversation](http://127.0.0.1:3000/#components/chat-conversation) · [Chat list view](http://127.0.0.1:3000/#components/chat-list-view) · [Chat loader](http://127.0.0.1:3000/#components/chat-loader) · [Chat message](http://127.0.0.1:3000/#components/chat-message) · [Chat message actions](http://127.0.0.1:3000/#components/chat-message-actions) · [Chat source](http://127.0.0.1:3000/#components/chat-source) · [Emoji picker](http://127.0.0.1:3000/#components/emoji-picker) · [Emoji reaction button](http://127.0.0.1:3000/#components/emoji-reaction-button)

Retain drafts, remove attachments, browse history, inspect grouped sources, preview a citation and recover from clipboard errors.

In Chat message, replay the response and stop halfway through a list. Check that Copy includes only the Markdown received so far. Switch ratings, clear one, then retry. In Chat conversation, scroll up during the Chinese reply and return with Jump to latest. Studio supplies preset phrases with punctuation pauses. Applications supply the accumulated text and cancel their own stream.

[streaming-response](../scripts/check-streaming-response.pw), [messaging](../scripts/check-messaging.pw), [compound-writing](../scripts/check-compound-writing.pw), [pro-composition](../scripts/check-pro-composition.pw), [support](../scripts/check-support.pw)

### Prompts and activity

[Agent progress](http://127.0.0.1:3000/#components/agent-progress) · [Approval card](http://127.0.0.1:3000/#components/approval-card) · [Chain of thought](http://127.0.0.1:3000/#components/chain-of-thought) · [Chat tool](http://127.0.0.1:3000/#components/chat-tool) · [Model selector](http://127.0.0.1:3000/#components/model-selector) · [Prompt input](http://127.0.0.1:3000/#components/prompt-input) · [Prompt suggestion](http://127.0.0.1:3000/#components/prompt-suggestion) · [Reasoning](http://127.0.0.1:3000/#components/reasoning) · [Text shimmer](http://127.0.0.1:3000/#components/text-shimmer)

Queue and recall prompts, use context tokens, retry a send, review progress and resolve approval states.

In [Chat loader](http://127.0.0.1:3000/#components/chat-loader), use Replay to follow a local meeting recap. Open the status with Enter or Space. Stop the task, retry it and check that the answer appears in the same message. In [Chat](http://127.0.0.1:3000/#pages/chat), switch conversations while a reply is pending. Only Studio simulates the steps. The reusable controls display the events and elapsed seconds supplied by their caller.

[inline-status](../scripts/check-inline-status.pw), [messaging](../scripts/check-messaging.pw), [compound-misc](../scripts/check-compound-misc.pw), [compound-controls](../scripts/check-compound-controls.pw)

### Audio

[Audio player](http://127.0.0.1:3000/#components/audio-player) · [Mic selector](http://127.0.0.1:3000/#components/mic-selector) · [Speech input](http://127.0.0.1:3000/#components/speech-input) · [Voice visualizer](http://127.0.0.1:3000/#components/voice-visualizer) · [Waveform](http://127.0.0.1:3000/#components/waveform)

Play and pause audio, switch devices, release streams, inspect waveforms and check settings migration. In Waveform, drag during playback and press Escape before releasing. Playback should resume at the original position. Repeat while paused and release to move without starting playback. Press the rate to cycle through 1×, 1.5×, 2× and 0.75×. The control stays in place.

[media](../scripts/check-media.pw), [voice-note](../scripts/check-voice-note.pw), [component-reuse](../scripts/check-component-reuse.pw)

## Additional scheduling controls

[Time range picker](http://127.0.0.1:3000/#components/time-range-picker) and [Date and time range picker](http://127.0.0.1:3000/#components/date-and-time-range-picker) are independent VisionUI controls used by [Booking](http://127.0.0.1:3000/#patterns/booking) and [Schedule](http://127.0.0.1:3000/#pages/schedule). The date suite covers leap dates, disabled spans, adjacent sessions and midnight boundaries. Run `pnpm check:dates` with `TZ` set to UTC, Asia/Shanghai and America/Los_Angeles.
