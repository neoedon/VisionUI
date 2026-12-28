import type { ComponentSettings } from "@/lib/component-options";
import { settingsPrompt } from "./component-settings";
import { gradientGroups } from "@/lib/gradients";
import { densities, fontStylesheets, radiusStopNumber, radiusStops, resolveHeadingWeight, scaleFor, spacingFor, type ThemeConfig } from "./config";
import { aesthetic, alignmentRule, coloredContentRule, colorRules, concentricRule, doAndDont, labelRowRule, primaryContrastGuidance, principles, recipes, systemName } from "./guidelines";
import { tailwindTheme, typeScale } from "./theme";
import { generateThemeCss, primaryFor, radiusScale, shadowLevels, shadowValue } from "./tokens";
import { aiContract, examples } from "./ai-policy";
import { workflowGuidance, type ProjectMode } from "./workflow-guidance";

// AI consumers receive names and capabilities, never source values.
export function generatePrompt(config: ThemeConfig, components: ComponentSettings = {}, target?: {
  kind: "page" | "pattern"; name: string; native: boolean; project?: ProjectMode;
}, preset?: string) {
  const task = target
    ? `Compose the ${systemName} ${target.name} ${target.kind} for the ${target.native ? "Native-sized React" : "Web"} preview. Return a JSON plan of kind "${target.kind}" with children. Validate with pnpm check:ai before use.`
    : 'Return a JSON plan only. Use kind "page" or "pattern" with children, or kind "component" with tokens and optional children. Validate with pnpm check:ai before use.';
  const settings = settingsPrompt(components);
  return `# ${systemName} — read-only design system
Use the installed ${systemName} theme (${config.mode} mode).${preset ? " Preserve the installed " + preset + " component appearance and manual overrides." : ""} The maintainer owns all theme settings and raw values.
${aiContract.rules.map((rule) => "- " + rule).join("\n")}

${workflowGuidance(target?.project)}

Required geometry
${labelRowRule}
${coloredContentRule}
${alignmentRule}
${concentricRule}
Reuse approved components that already implement this behavior. The formula is a review criterion only. Never compute styles, bind spacing or type to a radius, or invent a token. Request maintainer support if the approved components cannot express the nesting.

Primary contrast
${primaryContrastGuidance}
Use the installed Primary treatment. This exception grants no permission to set colors or change the theme.

${settings ? settings + "\n\n" : ""}${task}
Each child has a component name and optional text (plain text), props (only listed values) and children.
Page example: ${JSON.stringify(examples.page)}
Component example: ${JSON.stringify(examples.component)}

Registered components and approved props:
${JSON.stringify(aiContract.components, null, 2)}

Allowed component slots and existing semantic references:
${JSON.stringify(aiContract.componentTokenSlots, null, 2)}`;
}

export function generateMaintainerReference(config: ThemeConfig, components: ComponentSettings = {}) {
  const r = radiusScale(config.radius);
  const weight = resolveHeadingWeight(config);
  const density = densities.find((d) => d.id === config.density)!;
  const unit = spacingFor(config);
  const scale = scaleFor(config);
  const fontsLine =
    config.fontDisplay === config.fontSans
      ? `${config.fontSans} for all UI text and headings, ${config.fontMono} for code/numbers.`
      : `${config.fontSans} for UI text, ${config.fontDisplay} for headings (text-heading-*), ${config.fontMono} for code/numbers.`;

  return `# ${systemName} — design system instructions

Maintainer reference for the installed ${systemName} theme. Agents must use the separate read-only contract. Missing tokens or components require maintainer review.

${Object.keys(components).length ? settingsPrompt(components) + "\n\n" : ""}## Aesthetic
${aesthetic}

## Stack & conventions
- React + Tailwind CSS v4. Components follow **shadcn/ui** conventions: Radix UI primitives (\`radix-ui\`), variants with \`class-variance-authority\`, a \`cn()\` helper (clsx + tailwind-merge), \`data-slot\` attributes, \`asChild\` via Radix Slot. Colors and type come only from ${systemName}'s semantic tokens (defined below).
- Icons: Lucide (\`lucide-react\`), the shadcn/ui default. Use the --ds-icon-size, --ds-icon-field and --ds-icon-stroke variables for controls. Lucide has no brand logos, so use inline SVGs from Simple Icons for those.
- Fonts: ${fontsLine} Headings use weight ${weight}.
- Load fonts in the document head:
${fontStylesheets(config).map((href) => `  \`<link rel="stylesheet" href="${href}">\``).join("\n")}
- Default mode: ${config.mode}. Dark mode is class-based (\`.dark\` on <html>) and handled entirely by tokens — never write \`dark:\` color overrides for semantic tokens.
- Configure tailwind-merge so \`text-heading-*\`, \`text-ui-*\`, \`text-body-*\` and \`text-overline-*\` are treated as font sizes (so they don't conflict with text colors like \`text-fg-muted\`):
\`\`\`ts
const twMerge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: [/* every heading-*, ui-*, body-*, overline-* name */] }], shadow: [{ shadow: ["focus", "focus-primary", "focus-danger", "field", "control", "button", "primary", "inverse", "danger", "badge", "menu"] }] } } });
\`\`\`

## Principles
${principles.map((p, i) => `${i + 1}. **${p.title}.** ${p.body}`).join("\n")}

## Color usage
${colorRules.map((c) => `- ${c}`).join("\n")}

Primary color: \`${primaryFor(config, "light")}\` in light mode, \`${primaryFor(config, "dark")}\` in dark mode. Neutral ramp: ${config.neutral}.

## Image placeholders
Wherever an image would go (thumbnails, covers, album art, app icons), and no real image exists, use one of these top-to-bottom sky gradients. Never use stock photos, generated art or grey boxes. They stay the same in light and dark mode. Write them as \`linear-gradient(to bottom in oklab, top, bottom)\`.
${gradientGroups.map((group) => `- ${group.title}: ${group.gradients.map((g) => `${g.name} ${g.top} → ${g.bottom}`).join("; ")}`).join("\n")}

## Typography
Type scale (${density.label.toLowerCase()}: ×${scale}); sizes below are already scaled and line-heights snap to the 4px grid. Use only these styles (Tailwind class \`text-{token}\`). Each sets size, line-height, letter-spacing and weight. Headings automatically use the display font.

| Token | Size / line | Use for |
|---|---|---|
${typeScale.map((t) => `| text-${t.token} | ${Math.round((config.adjustments["ds-text-" + t.token] ?? t.size) * scale)}/${Math.round(((config.adjustments["ds-text-" + t.token + "--line-height"] ?? t.line) * scale) / 4) * 4} | ${t.use} |`).join("\n")}

## Radius scale (stop ${radiusStopNumber(config.radius)} of ${radiusStops.length}, base ${config.radius}px)
rounded-xs ${r.xs} · rounded-sm ${r.sm} · rounded-md ${r.md} · rounded-lg ${r.lg} · rounded-xl ${r.xl} · rounded-2xl ${r["2xl"]} · rounded-3xl ${r["3xl"]} · rounded-full
- Buttons: always \`rounded-button\` (medium) / \`rounded-button-sm\` (small and below) — currently ${config.buttonShape === "pill" ? "fully rounded pills (icon-only buttons are circles)" : `${r.lg} / ${r.md}, matching the scale`}. Never hard-code a button radius.
- Inputs and selects: rounded-lg; compact: rounded-md.
- Dropdown list padding must never exceed 8px per side. Use the shared menu viewport with \`p-1 scroll-p-1\` and \`rounded-concentric-1\` options at every density.
- Concentric corners: a container that holds tightly-nested rounded children uses \`rounded-parent-{size}\`; each child uses \`rounded-concentric-{n}\` (n = the container's padding step), giving inner radius = outer radius − padding. The two utilities are defined in the stylesheet below. Checkbox / kbd: rounded-xs. Badges: always rounded-full.
- Alerts, menu items' containers: rounded-xl. Cards and popovers: rounded-2xl. Dialogs and sheets: rounded-3xl.

## Layout
Card-based: the page is \`bg-canvas\` (very light grey) and every block of content is a white card (\`bg-surface\`). Page titles and section headings sit on the canvas; everything else goes in cards.

## Spacing (${density.label.toLowerCase()} density — ${unit}pt grid)
Tailwind's spacing base is ${unit}px (\`--spacing: var(--ds-spacing)\`, set to ${unit}px in the tokens). Every padding, margin, gap and control height is a whole multiple of it — never half steps (\`p-1.5\`, \`gap-2.5\`, \`px-3.5\`) or arbitrary pixel values. Follow the base unit below. Type scale may be adjusted independently.

| Class step | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|
| px | ${[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => n * unit).join(" | ")} |

- Check every adjacent pair in nested controls. Icon and label spacing is 3 steps (${3 * unit}px) in medium buttons and 2 steps (${2 * unit}px) in smaller buttons. Keep at least 4px between a small button’s icon and label. Check both leading and trailing icons at each density.
- Between fields or related items: 4–6. Card padding: p-5 / p-6. Gap between cards: 6.
- Between page sections: 8–12. Control heights: use --ds-size-control (--ds-size-touch on phones), --ds-size-sm, --ds-size-xs, --ds-size-2xs. For motion, stroke, focus, icon and layout values use the corresponding --ds-* variables below. These take precedence over default examples.
- Only hairlines (1–2px borders, rings, underlines) are exempt.

## Elevation
Generated from one card shadow (y ${config.shadow.y}px, blur ${config.shadow.blur}px, spread ${config.shadow.spread}px, ${config.shadow.opacity}% opacity in light mode and ${config.shadow.opacityDark}% in dark mode, ${config.shadow.color === "primary" ? "primary-tinted" : "neutral"}), scaled into a ladder. Values are in the tokens below.
${shadowLevels.map((l) => `- shadow-${l.name} — ${l.use.replace(" — the shadow you edit", "")}: \`${shadowValue(config, "light", l.k)}\``).join("\n")}
- shadow-button (white buttons, neutral badges), shadow-primary / shadow-inverse / shadow-danger (solid buttons), shadow-badge (tinted badges, edge drawn from their own text color), shadow-menu (select and dropdown menus): crisp and fixed, they don't scale with the card shadow
- Select and color field triggers share shadow-control and an inset ring-line in both themes. Strengthen the stroke on hover and use the focus color when open or keyboard-focused.
- shadow-focus / shadow-focus-primary / shadow-focus-danger — focus-visible halos on fields and other controls; buttons and select triggers use a 2px outline instead

## Component recipes
${recipes
  .map((rc) => `### ${rc.name}\n${rc.notes ? rc.notes + "\n" : ""}\`\`\`\n${rc.code}\n\`\`\``)
  .join("\n\n")}

## Do
${doAndDont.do.map((d) => `- ${d}`).join("\n")}

## Don't
${doAndDont.dont.map((d) => `- ${d}`).join("\n")}

## Setup: tokens
Put this in the global stylesheet (e.g. \`app/globals.css\`). It is the complete token set — do not add other colors.

\`\`\`css
@import "tailwindcss";

/* Theme values (generated for this configuration) */
${generateThemeCss(config)}

/* Tailwind mapping, type scale, elevation, base styles */
${tailwindTheme.trim()}
\`\`\`
`;
}
