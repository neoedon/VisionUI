# VisionUI library coverage

The 19 December 2026 review covers **186 independently documented VisionUI components**. Each entry has an interactive preview, examples, anatomy, an API table and editable settings. The Web and Native views share React DOM. The Native numbers measure coverage in the studio’s mobile preview. No iOS or Android binary was tested.

| Reference inventory | Matched entries | Share |
| --- | ---: | ---: |
| React base | 73 / 73 | 100% |
| React Pro | 76 / 76 | 100% |
| Native base | 40 / 40 | 100% |
| Native Pro | 56 / 56 | 100% |
| Demo workflows | 7 / 7 | 100% |

See the [composite interaction review](./composite-interactions.md) for links to all 112 distinct Pro entries, the workflows under test and the registry delivery check.

## How to read the numbers

The [frozen inventory](./library-scope.json) stores names from the [React catalog](https://heroui.com/cn/docs/react/getting-started), [Pro catalog](https://heroui.pro/docs/react/components), Native catalog and local documentation indexes. The [calendar reference](https://heroui.com/cn/docs/react/components/calendar) helped identify interaction families. VisionUI provides its own implementations, styling and sample data. Reference source, assets and packages stay outside the project.

Each matched capability counts once per inventory. An entry can serve several inventories, so the rows overlap. Sheet appears in both Web editions. The audit pairs Text Area with Textarea, Modal with Dialog, Progress Bar with Progress, Segment with Segmented control and Date Time Picker with Date and time picker. Coverage measures component scope. It makes no claim about identical APIs, styling, example counts or every state of a third-party component.

Native select is a form field built from the shared Label, Select and feedback components. Its hidden form control handles submission. VisionUI renders the menu, focus states and option groups. Inline select reuses List box for multiple choices. Map renders caller-supplied coordinates and vector layers locally. The illustrated district in Travel is fictional. Chat replies, mail, scheduling, account data and financial activity are local examples. Audio tests use synthetic input.

## Booking and Schedule

Open **Patterns → Booking** or **Templates → Schedule**. Enter the two times for a single date or turn on **Across dates** and choose both dates in the calendar. Both clocks support typing and hour and minute menus. The default menu step is 15 minutes. Typed times accept any valid minute.

The two independent entries under **Date & time** are Time range picker and Date and time range picker. A named range submits `.start` and `.end` with local `HH:mm` values or local `YYYY-MM-DDTHH:mm` timestamps respectively. The end must follow the start. A session can start when another ends. A session ending at midnight occupies only the preceding days. Schedule lists the occupied part on each day. Changes stay in the mounted example.

## Verification

Run `pnpm check:library --list` to require every entry in each reference inventory. The check rejects missing inventories, reduced counts, missing components and Copy code examples that omit the primary component. It also checks live example registration, cross-links, TypeScript compilation of Copy code, registry imports, reference dependencies and all JSON plans in `plans/studio`. A name match is a starting point for functional review. Run `pnpm check:ai <plan.json>` before extending the library or composing a new pattern or page.

Use `pnpm check:components` for the 1,774 settings choices, installed defaults, exported snapshots, read-only prompts and shared controls. Run `pnpm check:themes`, `pnpm check:foundations`, `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build` before release. Run `pnpm check:dates` with TZ set to Asia/Shanghai, America/Los_Angeles and UTC to check 1,008 month layouts per run, leap dates, disabled spans, time increments and interval boundaries.

With the studio running on port 3000, open a Playwright CLI session and run each suite with `playwright-cli run-code --filename scripts/check-<suite>.pw`. The scripts create isolated contexts and close them in a finally block. Confirm that the CLI reports a result for every suite.

| Suite | What to verify |
| --- | --- |
| catalog | Search, all 186 detail pages in Web and Native layouts, visible content, settings, native controls and overflow |
| compound | Column sizing, keyboard ordering, expansion, virtual rows, incremental loading, sidebar preferences and responsive panels |
| compound-collections | Agenda editing, moving files and tasks, cross-page selection, carousel dialogs, nested menus and command search |
| compound-misc | Pointer reordering, hold completion and cancellation, queued prompts, map markers, choices, two-way swipes, RTL, chart width and ratings |
| compound-controls | Color presets, segmented navigation, file validation, activity, composed charts and mobile drawers |
| compound-editor, compound-writing | Selection tools, history, limits, JSON output, streamed blocks, code color inheritance, inert markup and grouped citations |
| pro-composition | Grouped fields, reset, multiple choices, real form values, leap-day bookings, nested settings, collapsible navigation, responsive card and KPI groups, cross-page actions, chat history and vertical dividers |
| menu-geometry, menus | Shared dropdown padding, all four corners, font groups, long lists, selected and disabled rows, Home, End, Escape, focus restoration, keyboard selection, menu actions and filtering |
| preview-backgrounds, component-reuse, studio-browser, segmented-layout | All previews, manual overrides, reload, theme isolation, shared settings in panels, patterns and pages, portals, keyboard hints, logo radii and 72 responsive label checks |
| calendar, forms, display | Keyboard and pointer input, ranges, invalid drafts, agenda changes, OTP, number limits, form validation, navigation, loading, selection, removal and progress |
| data | Add, find, edit, select, delete and restore a CRM contact. Verify dashboard filters, dialogs, drawers and toast actions |
| toast | [Toast feedback](./toast.md) in both themes. Check overlapping and expanded cards, concurrent tasks, retry, keyboard focus, swipe, timeout, reduced motion, narrow layouts and undo in Email |
| charts | Inspect eight chart families, compare bar and tick positions, change the dashboard period, add and remove an expense, filter and conceal wallet data and log an activity |
| recording | [Recording workspace](./recording-workspace.md), media continuity, transcript edits, modal focus, trash, settings, the three embedded patterns and downloaded instructions |
| support, support-layout | [Customer support](./customer-support.md) in Studio, expanded and as three patterns. Test selection, draft isolation, menus, issue transitions, handoff, layout, keyboard shortcuts and reuse prompts. Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-support.mts` for page and pattern consistency. |
| workspace | Move a task by dragging and by menu, resize the mailbox, archive and restore mail, save a reply and navigate the mobile list |
| messaging, media | Switch conversations, preserve drafts, remove attachments, handle clipboard and send failures, play audio, switch devices and release input streams |
| inline-status | Expand a reply’s steps, stop, retry and replay in place. Check focus, reduced motion, narrow layouts and independent conversations |
| streaming-response | Follow English and Chinese replies, stop and copy a partial answer, rate it, replay it and read history while the answer grows |
| voice-note | [Voice note](http://127.0.0.1:3000/#components/waveform) scrubbing, cancel and resume, rate changes, keyboard controls, reduced motion and narrow previews |
| touch, map | Wheel controls, swipe actions, number entry, leap dates, pan, zoom, select markers, cross the date line and check map settings in Travel |
| contrast | Both themes in default, hover, pressed and keyboard focus states. White on the exact Primary brand orange measures 3.57 to 1 and is a project exception below WCAG AA for normal text. The darker hover and pressed treatment measures 4.55 to 1 |

## Dropdown rule

The menu shell and scrolling viewport together allow **at most 8 CSS pixels on each side**. Use the shared MenuSurface, one spacing step for padding and scroll padding, and the corresponding concentric child radius. The menu shadow takes no layout space. Step down the parent radius when the shortest row would otherwise force browser scaling.

At the annotated 1,509 by 1,695 viewport, the Headings dropdown measured 4 px on all sides, 13 px outer radius, 9 px option radius and 12 px from the arrow to the trigger edge. At the density extremes the measured padding was 3 and 5 px. The same checks cover a zero radius, the largest radius preset and widths down to 320 px. Repeat these measurements when changing spacing, sizing, typography, focus or menu behavior.
