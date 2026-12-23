// Keep these instructions self-contained. Installed skills and copied prompts
// have no access to the studio, the original project or its conversation.
export type ProjectMode = "auto" | "new" | "existing";

const start = "Start a new project. Identify the roles, key tasks, records and ownership of each action. Map the happy path, empty, loading, error, retry, read-only and completed states before composing the first screen. Define which marks encode product identity, which controls change state, and which actions incur cost. Include editing, confirmation and recovery in the first working slice.";
const adapt = "Adapt the existing project. Trace each action across routes, repeated instances, dialogs, portals and dynamically added items. Capture the current flow with representative data. Preserve URLs, permissions, API contracts, shortcuts, submissions, data formats, time zones, state ownership and failure recovery. Migrate one workflow at a time. Compare the same fixtures before and after and check for duplicate handlers. Inventory protected assets and the latest approved theme export. Compare export schema, generated variables, component settings and host aliases by purpose in both modes. A host text alias may mean a background in the kit. Check portal scope, framework adapters, listener cleanup and media ownership. Report missing mappings to the maintainer.";

function projectInstructions(mode: ProjectMode) {
  if (mode === "new") return start;
  if (mode === "existing") return adapt;
  return [
    "Choose the workflow from the request and the existing code. A new screen in an existing product inherits its host contracts.",
    "- " + start,
    "- " + adapt,
  ].join("\n");
}

export function workflowGuidance(mode: ProjectMode = "auto") {
  return `## Project workflow
${projectInstructions(mode)}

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
- For conversations use one layout across languages. Align actions to the bubble top, keep receipts secondary, and distinguish wait duration from status. Show the newest message on entry and preserve deliberate scrollback during edits and reflow. Keep private notes separate from replies. Suggestions enter a draft. Respect send shortcuts, line breaks and IME composition. Prevent repeated submissions.`;
}
