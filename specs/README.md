# VisionUI library coverage

The 18 December 2026 review covers **183 independently documented VisionUI components**. Each entry has an interactive preview, examples, anatomy, an API table and editable settings. The Web and Native views share React DOM. The Native numbers measure coverage in the studio’s mobile preview. No iOS or Android binary was tested.

| Reference inventory | Matched entries | Share | Minimum at 95% |
| --- | ---: | ---: | ---: |
| React base | 73 / 73 | 100% | 70 |
| React Pro | 75 / 76 | 98.7% | 73 |
| Native base | 40 / 40 | 100% | 38 |
| Native Pro | 56 / 56 | 100% | 54 |
| Demo workflows | 7 / 7 | 100% | 7 |

## How to read the numbers

The [frozen inventory](./library-scope.json) stores names from the [React catalog](https://heroui.com/cn/docs/react/getting-started), [Pro catalog](https://heroui.pro/docs/react/components), Native catalog and local documentation indexes. The [calendar reference](https://heroui.com/cn/docs/react/components/calendar) helped identify interaction families. VisionUI provides its own implementations, styling and sample data. Reference source, assets and packages stay outside the project.

Each matched capability counts once per inventory. An entry can serve several inventories, so the rows overlap. Sheet appears in both Web editions. The audit pairs Text Area with Textarea, Modal with Dialog, Progress Bar with Progress, Segment with Segmented control and Date Time Picker with Date and time picker. Coverage measures component scope. It makes no claim about identical APIs, styling, example counts or every state of a third-party component.

Native Select is the remaining Web Pro item. VisionUI requires page-rendered menus with keyboard support. The existing Select handles those workflows. Map renders caller-supplied coordinates and vector layers locally. The illustrated district in Travel is fictional. Chat replies, mail, scheduling, account data and financial activity are local examples. Audio tests use synthetic input.

## Verification

Run `pnpm check:library --list` to compare the catalog with the reference names and minimum counts. It also checks live example registration, cross-links, TypeScript compilation of Copy code, registry imports, reference dependencies and all JSON plans in `plans/studio`. A name match is a starting point for functional review. Run `pnpm check:ai <plan.json>` before extending the library or composing a new pattern or page.

Use `pnpm check:components` for the 1,625 settings choices, installed defaults, exported snapshots, read-only prompts and shared controls. Run `pnpm check:themes`, `pnpm check:foundations`, `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build` before release. Run `pnpm check:dates` with TZ set to Asia/Shanghai, America/Los_Angeles and UTC to check 1,008 month layouts per run, leap dates, disabled spans and time increments.

With the studio running on port 3000, open a Playwright CLI session and run each suite with `playwright-cli run-code --filename scripts/check-<suite>.pw`. The scripts create isolated contexts and close them in a finally block. Confirm that the CLI reports a result for every suite.

| Suite | What to verify |
| --- | --- |
| catalog | Search, all 183 detail pages in Web and Native layouts, visible content, settings, native controls and overflow |
| menu-geometry, menus | Shared dropdown padding, all four corners, font groups, long lists, selected and disabled rows, Home, End, Escape, focus restoration, keyboard selection, menu actions and filtering |
| preview-backgrounds, component-reuse, studio-browser, segmented-layout | All previews, manual overrides, reload, theme isolation, shared settings in panels, patterns and pages, portals, keyboard hints, logo radii and 72 responsive label checks |
| calendar, forms, display | Keyboard and pointer input, ranges, invalid drafts, agenda changes, OTP, number limits, form validation, navigation, loading, selection, removal and progress |
| data | Add, find, edit, select, delete and restore a CRM contact. Verify dashboard filters, dialogs, drawers and toast actions |
| charts | Inspect eight chart families, compare bar and tick positions, change the dashboard period, add and remove an expense, filter and conceal wallet data and log an activity |
| support, support-layout | [Customer support](./customer-support.md) in Studio, expanded and as three patterns. Test selection, draft isolation, menus, issue transitions, handoff, layout, keyboard shortcuts and reuse prompts. Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-support.mts` for page and pattern consistency. |
| workspace | Move a task by dragging and by menu, resize the mailbox, archive and restore mail, save a reply and navigate the mobile list |
| messaging, media | Switch conversations, preserve drafts, remove attachments, handle clipboard and send failures, play audio, switch devices and release input streams |
| touch, map | Wheel controls, swipe actions, number entry, leap dates, pan, zoom, select markers, cross the date line and check map settings in Travel |
| contrast | Both themes in default, hover, pressed and keyboard focus states. White on the exact Primary brand orange measures 3.57 to 1 and is a project exception below WCAG AA for normal text. The darker hover and pressed treatment measures 4.55 to 1 |

## Dropdown rule

The menu shell and scrolling viewport together allow **at most 8 CSS pixels on each side**. Use the shared MenuSurface, one spacing step for padding and scroll padding, and the corresponding concentric child radius. The menu shadow takes no layout space. Step down the parent radius when the shortest row would otherwise force browser scaling.

At the annotated 1,509 by 1,695 viewport, the Headings dropdown measured 4 px on all sides, 13 px outer radius, 9 px option radius and 12 px from the arrow to the trigger edge. At the density extremes the measured padding was 3 and 5 px. The same checks cover a zero radius, the largest radius preset and widths down to 320 px. Repeat these measurements when changing spacing, sizing, typography, focus or menu behavior.
