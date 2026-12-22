# VisionUI verification

These checks apply to changes from any source.

## What runs

| Check | What it verifies |
| --- | --- |
| `pnpm check:ai <plan>` | JSON syntax, duplicate keys, node structure, approved components, prop values and the exact semantic token slot |
| `pnpm check:design` | Protected inputs, source ownership, registry coverage, JSX and utility expressions, renderer inputs, copied examples, plan references and negative fixtures |
| `pnpm check:release` | Design checks plus lint, spacing, palette, generated artifacts, themes, component settings, snippets, library, dates and support workflows |
| `pnpm build` | Calls the release checks in the production configuration and binds the registry files to that build. Direct Next.js production builds use the same checks |
| `pnpm check:delivery` | Downloads default and customized registry and skill responses. Compares contents, dependencies and internal paths |
| `pnpm check:browser` | Runs every scenario in the browser inventory. Reports and captures go to `output/playwright/verification` |

Use Node 24 and the package manager pinned in package.json. For browser checks, install Chromium with `pnpm exec playwright install chromium` and run `pnpm start --hostname 127.0.0.1 --port 3000` after a successful build. A focused run such as `pnpm check:browser chat-layout` covers only that scenario. CI runs the full inventory on pushes and pull requests.

Enable local checks with `git config --local core.hooksPath .githooks` in a checkout without conflicting hooks. The pre-commit check reads the index. The pre-push check reads the tree of each proposed ref. Both use temporary snapshots and the local dependencies. CI installs from the frozen lockfile. Requiring the CI check on the protected branch is a separate repository setting.

## Review boundaries

- The AI input format remains data-only. A valid plan grants no permission to edit Foundations, the token map, CSS, renderer contracts or the checker. Never execute generated source as a plan.
- The TypeScript library has internal slots, callbacks and data props outside the JSON vocabulary. The source checker examines their actual JSX, follows imports, checks typed spreads, rejects presentation overrides in compositions and checks literal values shared with the plan contract. The route table requires explicit plan and component anchors for every Pattern and Page. It does not claim that a declarative plan describes every runtime branch.
- Structural layouts belong to registered components. The documentation shell, theme editor and Foundations visualizations have separate duties. New Studio modules default to composition checks. The stage routing functions are also checked. Additional component files require registry delivery. Unknown source types and unreviewed stylesheets fail.
- `scripts/render-data.json` lists individual data-rendering expressions by source and function. These cover chart and map coordinates, measured layout, virtual rows, color input samples, progress, media, pointer movement and Studio previews. New, moved, duplicated or unused entries fail. Review the underlying data and the resulting geometry when changing a renderer.
- `specs/verification.json` lists protected inputs and required browser scenarios. A maintainer reviews changes to each protected input and its recorded digest together. There is no automatic approval step. Production registry delivery rejects a mismatched source set with an uncached HTTP 503. A running server can continue serving the verified bytes it already loaded.
- The browser matrix follows navigation and exercises Light and Dark, Web and Native preview, and four density profiles. The inset check measures text, icons and controls, including neutral panels. Graphical fills and map drawing planes are data marks. Scrolling panes own their content geometry. The chat test verifies the right clearance against the active spacing token and checks focus after navigation.
- Native preview is browser-rendered. Device builds, operating system scrollbar policies, unusual input devices and untested combinations still need separate acceptance. Source checks cannot prove visual correctness. The orange Primary exception remains explicitly labeled and never counts as a normal-text WCAG AA pass.
