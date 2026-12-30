# VisionUI

VisionUI extends [Cards](https://cards.uidesigncourse.com) with a [Foundations editor](http://127.0.0.1:3000/foundations). The public upstream site does not distribute these local changes.

## Studio

[Brand](http://127.0.0.1:3000/) and [Foundations](http://127.0.0.1:3000/foundations) open the same editor. Pick a workspace and a category on the left. Brand has General, Guide and Assets. Other sections support Web and Native, a phone-sized browser preview. The right panel edits the same theme used by the preview, navigation, dialogs and controls.

### Guides, templates and themes

Start on [Button → Properties](http://127.0.0.1:3000/#components/button/properties). Each component has Overview, Properties and Accessibility tabs. Use the arrow keys or Home and End to move between tabs. Share a tab, section or individual example. **Try in Properties** opens the same example. Button, Input, Badge and Calendar support local edits and validated JSON. **Copy review** captures manual accessibility checks and notes for the current preview. **Used in templates** links to working examples. Open **Reuse** in a template to find the corresponding component guides.

[All templates](http://127.0.0.1:3000/#templates/all-templates) groups the 12 original pages and ten interactive examples in ten categories. Try [Canvas editor](http://127.0.0.1:3000/#templates/canvas-editor) for a layered print and PNG export, [Checkout wizard](http://127.0.0.1:3000/#templates/checkout-wizard) for a local order and receipt, [Kanban board](http://127.0.0.1:3000/#templates/kanban-board), [Course detail](http://127.0.0.1:3000/#templates/course-detail), [Prompt library](http://127.0.0.1:3000/#templates/prompt-library) or [Shell nav](http://127.0.0.1:3000/#templates/shell-nav). Search by task, category or component, press Enter to preview a match, or copy the JSON plan. Existing `#pages/…` links still work.

Choose a preset in [Themes](http://127.0.0.1:3000/#themes/all-presets) or use **Style → Theme preset** while viewing a component or template. The studio switches to the same editable theme everywhere. Switch presets within the report, sign-in form, prompt library or course to compare the same data and interaction state. Comparing two presets in the catalog leaves the active theme unchanged.

The first selection creates a separate local draft with the current brand and component choices. Later selections reopen that draft, including any edits. Reset theme restores the preset’s visual settings and keeps the current mode. Deleting a preset draft leaves the built-in preset available for a fresh start. The [Butter bookmark](http://127.0.0.1:3000/#themes/butter) selects Butter on opening. See the [integration notes and review guide in Chinese](specs/astryx.md) for source references, coverage and next steps.

### New projects and existing products

Open [Templates → Customer support](http://127.0.0.1:3000/#templates/customer-support) and expand the workspace to try the sample conversations. **Reuse** offers separate instructions for new builds and migrations. The support page and its three patterns also provide validated JSON plans. See the [review and test guide](specs/customer-support.md) for the design decisions, local demo limits and verification steps.

Open [Templates → Recording workspace](http://127.0.0.1:3000/#templates/recording-workspace) to review a bilingual recording, edit a transcript, compare copy options and recover a draft from trash. The [recording review guide](specs/recording-workspace.md) links the three reusable patterns and documents how to test media continuity, focus return and saved preferences.

### Local themes

Open the current theme beside the brand logo. On small screens, use the theme name beside the workspace navigation. Choose **New theme** to copy the active settings or clear **Copy current theme** to start from VisionUI defaults. Select a theme to switch to it. The checkmark identifies the active theme.

Each theme saves its own colors, typography, mode, logos, component settings and published snapshot. The download button exports one theme as JSON without switching to it. The pencil renames a theme. Deletion asks for confirmation and cannot be undone. Deleting the last theme restores a fresh default.

Edit **Brand name** in **Brand → Assets → Logos**. The name saves automatically for the active theme. The toolbar, browser title, brand previews and download filenames update together. Clearing the field or selecting **Reset** restores VisionUI and keeps your theme name and logos. The limit is 60 characters.

In **Brand → General**, select the pencil on **Description**, **Audience** or **Voice & tone** to edit up to 4,000 characters per field. Edits save automatically, including line breaks. Select **Done** to return to the preview. Clearing a field or resetting it restores its default. The default description follows the brand name. Custom text stays as written when the brand changes. Copying a theme preserves all three fields, and both full JSON exports include them under `brandCopy`. Older files open with the default text.

Use **Upload** on the mark or App icon. PNG, JPG, WebP and SVG files up to 10 MB are processed locally. The mark keeps its proportions. Rectangular app icons get transparent padding. Each uploaded image is stored as a PNG up to 1024 px and 256 KB. Larger images are scaled down. **Reset** restores that image alone. Copying a theme copies its brand name and both uploads. Both full JSON export options include `brandName` and embed uploaded images under `logos`. Share links, CSS and component-only exports omit the brand data.

**Stroke → Focus offset** has a range of 0–3 px in 1 px steps. The default is 2 px. Older themes that used 4 px load at 3 px.

Choose **Import JSON** in **Themes** to load a full theme export up to 1 MB from this browser or another device. VisionUI reads the file locally and adds a separate draft. Your current selection and edits stay in place. Duplicate names get a number, and older Foundations exports use the filename. Select the new theme to use it. Component-only files do not contain a full theme.

The library lives in this browser under `visionui:themes`. Tabs on the same origin share the active theme. Changing themes clears the undo history. Old Cards settings migrate to **My theme** on the first visit. A shared link opens a matching theme or creates a separate copy. Export a backup before clearing site data or moving to another device.

### Component settings

Each [component preview](http://127.0.0.1:3000/#components/all-components) has a background menu next to the details arrow. **Follow theme** shows a light or dark checkerboard. Choosing **Light**, **Dark**, **Light grid** or **Dark grid** keeps that background fixed when you change modes. The choice applies to the component's overview, Usage and Examples in both Web and Native previews. This tab remembers it separately for each theme across reloads. The sample keeps its own styles. Changing the backdrop leaves history, exports and prompts untouched.

[Components](http://127.0.0.1:3000/#components/input) lets you set defaults for each component. The studio saves only changed fields for each theme. Tabs on the same origin receive updates. The same defaults apply across the workspace, including Brand, Foundations, editor controls, dialogs, nested components, Patterns and Templates in Web and Native. Undo and Redo cover both component edits and theme edits. Reset in the component panel clears that component. Reset theme leaves component choices intact.

[Kbd](http://127.0.0.1:3000/#components/kbd) has separate **Horizontal padding** and **Vertical padding** controls. The defaults are two spacing steps on each side and one above and below. Existing files and links with a single Kbd `Padding` setting apply that value to both axes.

### Standalone export

Open **Export → Download standalone ZIP**. Unzip it in a new directory, run `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm dev`. The project includes the same Weekly report example, UI sources, component settings, fonts linked from the document head, light and dark CSS, initial mode and a Studio backup. Keep `theme.json` private if it contains brand assets. The project runs without a Studio server. The root layout loads `public/visionui-theme.css` verbatim to preserve the precision of translucent colors. Keep that stylesheet link when integrating the exported UI. Match the font files, mode, content width and browser when comparing renders.

Open `/preview` in the exported project to browse the same component examples and templates as Studio. Deep links include `/preview#components/button` and `/preview#templates/recording-workspace`. The preview displays the exported brand name and mark. Before publishing a project without the gallery, remove `src/app/preview` and its link from the home page.

**Export → JSON** and the library download both preserve the public preset key, manual choices and brand data. A copy or import gets its own draft ID. Legacy exports without a key use the original component defaults. Theme names never select styling. A shared URL or install command includes the public preset key when present.

**Export → JSON → Components JSON** is the installation file for the matching version of `lib/visionui-components.json`. Presets wrap the original validated settings file under `componentSettings` alongside `preset` and `buttonShape`. Non-preset installations keep the original settings format. **Export JSON** in an individual component panel exports only its overrides. CSS and Tailwind downloads omit the React component behavior.

**Copy prompt** on a component, pattern or page includes the live settings as read-only context. **Connect AI** includes the prompt, skill and install command for the current snapshot. **Publish** saves a theme and component snapshot in this browser. Copy its link to share it with someone who can reach this host. A localhost link stays on this machine. Publishing does not deploy a site.

## Required geometry

**Label rows hug their content.** The tallest text line box, wrapped label, count or icon sets the content height. Preserve the vertical insets as type scales. For a single line, measure from the row's inner edges to each content box independently. The left item needs equal top, bottom and left insets. The right item needs equal top, bottom and right insets. Keep these rules at every nesting level in components, patterns and pages.

**Leave room inside colored backgrounds.** For visible fills and tints other than pure black or pure white, keep at least 2 CSS pixels on every side between the inner border (or fill edge) and the content layout box. Include text line boxes, counts and icons. Use approved spacing tokens and recheck at each density, type scale and interaction state.

**Align across components.** Share a layout column and spacing for items on the same axis. In [Foundations](http://127.0.0.1:3000/#foundations/color/native), check that the logo and workspace icons stay centered on the same vertical axis as density changes. Adjust Type scale and verify that the Stroke row follows the rendered line height.

**Check adjacent elements.** Measure both leading and trailing icon gaps, including controls nested inside cards. At the default density, [Share](http://127.0.0.1:3000/#components/tooltip) uses a 12 px gap and the small Export JSON button uses 8 px. Keep at least 4 px between small buttons’ icons and labels at every density.

Evenly inset nested corners must share a center. For each corner, **inner radius = max(0, outer radius − actual inset)**. A 24 px outer radius with an 8 px inset needs a 16 px inner radius. Count any border that occupies space between the two outlines. Repeat at each level.

Open the [live component](http://127.0.0.1:3000/#components/concentric-corners), switch sides and change Radius or Spacing in Style. Check the resulting corners on the segmented control and on open menus. On SwiftUI platforms, [ConcentricRectangle](https://developer.apple.com/documentation/swiftui/concentricrectangle) follows the enclosing shape, which can be a system surface or a custom container.

This geometry is a rendered acceptance criterion. Agents must reuse approved components with the required behavior and refer missing capabilities to a maintainer. The formula never grants permission to supply computed values or to use a spacing or type token for a radius.

## Foundations

After `pnpm dev`, open **Foundations** from the home page. **All variables** shows every runtime custom property. **Tailwind** lists build-time names separately. Expand a row for both modes, related bindings and controls. Use **Modified** to compare against the VisionUI defaults. The local browser stores the active theme. Export CSS, Tailwind or JSON for maintainer handoff.

**AI tokens** lists approved semantic references by component property. **AI rules** checks a JSON plan without executing it. Use `pnpm check:ai plan.json` for a readable report or `pnpm --silent check:ai --json plan.json` for machine-readable diagnostics. Both read stdin if the file is omitted and exit with status 1 for blocked input.

The checker rejects nested Buttons, including through a wrapper. In page and pattern plans, put SelectTrigger and SelectContent under Select, SelectValue under SelectTrigger, and SelectItem under SelectContent or SelectGroup. A group goes in SelectContent and can include a SelectLabel. A single Select can represent the entire control. Component plans can describe just one fragment. See the [grouped options](plans/studio/mcp/select-group.json) and [independent actions](plans/studio/mcp/button-group.json) examples.

## Installation

Install the configured theme and components separately as a maintainer. Use the local studio’s Install tab to get a link for the active theme. Other machines need a reachable studio host. The examples below use this checkout’s default configuration.

### Option 1: Install the components (shadcn/ui projects)

You need a project that uses Tailwind CSS v4 and has shadcn/ui set up with Radix. If you're starting from scratch:

```bash
npx create-next-app@latest my-app
cd my-app
npx shadcn@latest init
```

Install VisionUI in that project.

```bash
npx shadcn@latest add http://127.0.0.1:3000/r/visionui.json
```

This installs:

- **Tokens:** neutral and primary ramps, semantic colors for light and dark mode, the type scale, radius scale and shadows. These are added to your global CSS, and your existing Tailwind palette is left in place.
- **Components** in `components/ui/`: accordion, alert, avatar, badge, brand icons, button, card, checkbox, dialog, image placeholder, input, label, radio, radio group, select, separator, slider, switch, tabs, textarea, tile group, tooltip and more.
- **Helpers** in `lib/`: `utils` (`cn()`) and `gradients`.
- **Dependencies:** `class-variance-authority`, `clsx`, `lucide-react`, `radix-ui` and `tailwind-merge`.

Last step: the CLI prints the font `<link>` tags for your settings. Paste them into your document `<head>` (in Next.js, `app/layout.tsx`). Open **Connect AI → Install** to retrieve the same tags.

### Option 2: Paste the AI prompt

Copy the rules for the installed design system. Agents return declarative JSON plans using the approved component names and token slots. Neither the prompt nor the skill contains raw CSS values.

### Option 3: Use the generated skill

The Skill tab gives a command for your host. Rerun it to refresh an installed copy when the guidance or settings change. Both the skill and copied prompts cover new work and migrations, with separate checks for components, composed patterns and complete tasks. The default copy in `skills/visionui/SKILL.md` includes the policy from `src/design-system/ai-policy.ts` and the geometry guidance from `guidelines.ts` through `prompt.ts`. Run `pnpm check:foundations` to check component references, property restrictions and generated bindings. Run `pnpm skill` to refresh the default skill.

## Running the studio locally

Run these commands from the VisionUI project directory with Node and pnpm. The studio stores themes in the browser and needs no database.

```bash
pnpm install
pnpm dev       # http://localhost:3000
```

Other commands:

```bash
pnpm lint      # ESLint, spacing, tokens, generated artifacts and design checks
pnpm check:design   # JSX, copied samples, plans, renderer contracts and negative tests
pnpm check:release  # complete static release checks
pnpm check:themes  # theme migration, switching, isolation, export and import
pnpm check:library --list  # catalog, plans, missing components and scenarios
pnpm check:dates       # calendar math and invalid ranges
pnpm check:components  # shared component usage, settings, prompts and installed defaults
pnpm build     # verify inputs and build the production app
pnpm start     # serve the production build
```

See [VisionUI verification](specs/verification.md) for the production browser and delivery checks, local Git hooks and CI. Checks leave the theme and generated skill unchanged.

With the development server on port 3000 and a Playwright CLI session open, run `playwright-cli run-code --filename scripts/check-studio-browser.pw`. It uses an isolated browser context to compare the Kbd example, the Foundations search shortcut, a Native pattern and the brand images against the active theme. It also changes all four Tooltip settings and checks that Revenue and Analytics match the component example as the pointer moves between data points.

See the [library scope and review checklist](specs/README.md) for interactive checks and coverage definitions.

Run `playwright-cli run-code --filename scripts/check-preview-backgrounds.pw` to exercise the background menus on all registered previews, including mode changes, manual overrides, reset and reload.

Run `playwright-cli run-code --filename scripts/check-component-reuse.pw` to compare the shared component examples with their uses in the toolbar, settings, dialogs, patterns and pages. Run `playwright-cli run-code --filename scripts/check-segmented-layout.pw` to check Web and Native labels at nine viewport widths with four combinations of type scale, spacing and icon size.

### Standalone visual regression

With a built Studio running locally, run `pnpm exec playwright install chromium` and `pnpm check:standalone`. Set `STUDIO_ORIGIN` to use another Studio URL. To run one complete theme locally, use e.g. `pnpm check:standalone matcha`. GitHub Actions runs all six themes on pushes and pull requests.

Each theme has four cases covering Light and Dark with both preset defaults and manual radius, spacing, type scale, Button shape, font family and type style. Each case downloads a ZIP through Studio, installs its locked dependencies in a fresh directory, starts the project, and compares every registered component and template against Studio at the same preview width. It also checks the theme stylesheet and the primary button in four interaction states. The test requires access to the configured web fonts.

The gate requires identical RGB pixels, element geometry and computed styles. A copy of the [Matcha software-rendering investigation](tests/fixtures/matcha-light-app-layout/验收记录.md) preserves the two original images and six RGB pairs. Reproducing exactly that signature on the default Light App layout triggers a second full-frame comparison using the normal Chromium compositor. That second image must match exactly. For other pixel-only differences, the runner retains the initial images and repeats the affected pages in a fresh browser. Those pages must be pixel-identical. Geometry, computed-style and runtime failures block the run. Reports, actual RGB differences and paired screenshots appear under `output/playwright/standalone-regression/run-*` and in the CI artifacts.

To reproduce one configuration, run `pnpm check:standalone matcha --case=light-default`. The CI matrix always runs all four configurations for each theme.

## Where things live

| File | What it is |
| --- | --- |
| `src/design-system/guidelines.ts` | **The aesthetic**: name, principles, color rules, do/don't, component recipes. Edit this to make the system yours. |
| `src/design-system/theme-library.ts` | Named themes, browser storage, migration and history. |
| `src/design-system/theme-export.ts` | Named theme exports for the library and the global Export dialog. |
| `src/design-system/config.ts` | What's customizable: defaults, fonts, color and theme presets, share-link encoding. |
| `src/design-system/tokens.ts` | Turns a config into CSS variables (neutral and primary ramps, semantic tokens for light and dark, shadcn bridge, radius scale). |
| `src/design-system/theme.ts` | Tailwind v4 `@theme` mapping, type scale, shadows. `pnpm theme` writes it to `src/app/theme.css` as an explicit maintainer action. |
| `src/design-system/prompt.ts` | Builds the read-only AI prompt and maintainer reference. |
| `src/design-system/registry.ts` | Builds the shadcn registry item served at `/r/<settings>.json`. |
| `src/lib/component-options.ts` | Approved component fields, snapshot parsing and utility lookup. |
| `src/components/ui/*` | The component library. |
| `src/components/studio/*` | Workspace navigation, toolbar, previews and AI handoff. |
| `src/components/foundations/*` | Shared editor shell, global controls, variable catalog and export. |
| `plans/studio/*` | JSON plans for the studio and sample pages. |

## Deploying your own copy

VisionUI is a standard Next.js app (`pnpm build` then `pnpm start`), so it runs on any Node host. Before you deploy, change `siteUrl` and `repoUrl` in `src/design-system/guidelines.ts`.

Pages are static. Registry responses support CDN caching. Skill downloads require revalidation because instructions can change while the theme URL stays the same.

## Contributing

Issues and pull requests are welcome. Before opening a PR, run `pnpm lint` and `pnpm build`. Design changes belong in `src/design-system/` so the site and the copied prompt stay in sync.

## License

[MIT](LICENSE). VisionUI builds on shadcn/ui, Radix UI, the Tailwind CSS default palette, Lucide, Simple Icons and the Inter and DM Mono fonts. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for their licenses. VisionUI is not affiliated with shadcn.

## Hosted Studio and MCP

Open [VisionUI Studio](https://neoedon.github.io/VisionUI/) and choose **Connect AI → MCP** to copy the public Streamable HTTP endpoint. For Claude Code:

```sh
claude mcp add --transport http visionui https://visionui-mcp.neoedon.workers.dev/mcp
```

VisionUI MCP 1.1 provides six read-only tools. They use the shipped catalog. Saved drafts stay in the browser.

1. Read `get_rules` for the project rules, approved props and semantic token slots.
2. Call `search_components` with `{"query":"选择语言，然后添加","limit":5}` to find Select and Button. Search accepts component names, part names and task keywords. The optional limit is 1–30, with 10 results by default.
3. Call `get_component` with `{"name":"SelectTrigger"}`. The `react` section documents the Studio implementation. Only `plan.props` lists writable JSON props for the requested name. An empty object means the part is registered with no writable props. A null value means it is outside the plan vocabulary. Omit `SelectTrigger.size` to use the default medium size. The [select and add plan](plans/studio/mcp/select-and-add.json) pairs it with a medium Button. Supply values, event handlers and layout in the reviewed host.
4. For whole views, use `list_templates` and `get_template`. Submit any proposed JSON object as `plan` to `validate_plan`. For blocked plans the tool sets `isError` and returns both readable text and `structuredContent.diagnostics`. Each diagnostic includes a code, path, severity, message, suggestion and allowed values where applicable. If `truncated` is true, fix the reported errors and check again.
5. Verify layout, focus, contrast and insets in a browser. Sibling nodes alone do not establish that controls share a row. For related controls rendered on one line, compare their visible border boxes at desktop and narrow widths, including after type and density changes.

Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/ai-contract.test.mjs` to check catalog coverage, context boundaries and CLI errors. For local integration testing, install the Worker dependencies with `npm ci --prefix worker`, run `npm --prefix worker run dev -- --local --port 18787`, then run `node worker/verify.mjs` in a second terminal. This exercises all six tools, compares CLI and MCP diagnostics and validates every listed template.

The Pages workflow builds and tests Studio under its repository path. The static ZIP inputs come from the same verified production build. Customized install and skill URLs use the Worker. After changing the catalog, rules or registry sources, maintainers deploy the matching Worker from the same checkout with Node 24:

```sh
pnpm install --frozen-lockfile
pnpm check:release
npm ci --prefix worker
npm --prefix worker run deploy
node worker/verify.mjs https://visionui-mcp.neoedon.workers.dev/mcp
```
