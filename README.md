# VisionUI

VisionUI extends [Cards](https://cards.uidesigncourse.com) with a [Foundations editor](http://127.0.0.1:3000/foundations). The public upstream site does not distribute these local changes.

## Studio

[Brand](http://127.0.0.1:3000/) and [Foundations](http://127.0.0.1:3000/foundations) open the same editor. Pick a workspace and a category on the left. Brand has General, Guide and Assets. Other sections support Web and Native, a phone-sized browser preview. The right panel edits the same theme used by the preview, navigation, dialogs and controls.

### New projects and existing products

Open [Pages → Customer support](http://127.0.0.1:3000/#pages/customer-support) and expand the workspace to try the sample conversations. **Reuse** offers separate instructions for new builds and migrations. The support page and its three patterns also provide validated JSON plans. See the [review and test guide](specs/customer-support.md) for the design decisions, local demo limits and verification steps.

Open [Pages → Recording workspace](http://127.0.0.1:3000/#pages/recording-workspace) to review a bilingual recording, edit a transcript, compare copy options and recover a draft from trash. The [recording review guide](specs/recording-workspace.md) links the three reusable patterns and documents how to test media continuity, focus return and saved preferences.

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

[Components](http://127.0.0.1:3000/#components/input) lets you set defaults for each component. The studio saves only changed fields for each theme. Tabs on the same origin receive updates. The same defaults apply across the workspace, including Brand, Foundations, editor controls, dialogs, nested components, Patterns and Pages in Web and Native. Undo and Redo cover both component edits and theme edits. Reset in the component panel clears that component. Reset theme leaves component choices intact.

[Kbd](http://127.0.0.1:3000/#components/kbd) has separate **Horizontal padding** and **Vertical padding** controls. The defaults are two spacing steps on each side and one above and below. Existing files and links with a single Kbd `Padding` setting apply that value to both axes.

Use **Export JSON** in a component panel for that component, or **Export → JSON → Components JSON** for the full `visionui-components.json` file. The full theme JSON also includes this file under `componentSettings`. The file contains a version and a `components` object keyed by component and field name. Omitted fields use the built-in defaults. In an installed VisionUI library a maintainer can replace `lib/visionui-components.json` with the full export, or merge a single component into its `components` object. CSS and Tailwind exports contain the theme only.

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

**AI tokens** lists only approved semantic references grouped by component property. **AI rules** validates JSON without executing it. Try the examples, or use `pnpm check:ai plan.json` and check for a zero exit status before accepting a plan. The validator covers property use and component membership. It does not render plans, authenticate a user or restrict an agent with direct filesystem access.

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

VisionUI is a standard Next.js app (`pnpm build` then `pnpm start`), so it runs on any Node host. Before you deploy:

- Change `siteUrl` and `repoUrl` in `src/design-system/guidelines.ts`.
- Remove or replace the Plausible analytics tag in `src/app/layout.tsx`. It currently reports to cards.uidesigncourse.com.

Pages are static. Registry responses support CDN caching. Skill downloads require revalidation because instructions can change while the theme URL stays the same.

## Contributing

Issues and pull requests are welcome. Before opening a PR, run `pnpm lint` and `pnpm build`. Design changes belong in `src/design-system/` so the site and the copied prompt stay in sync.

## License

[MIT](LICENSE). VisionUI builds on shadcn/ui, Radix UI, the Tailwind CSS default palette, Lucide, Simple Icons and the Inter and DM Mono fonts. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for their licenses. VisionUI is not affiliated with shadcn.
