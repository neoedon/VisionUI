import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge that `text-ui-sm` is a font size, not a color,
// so `cn("text-ui-sm", "text-fg-muted")` keeps both.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["heading-1", "heading-2", "heading-3", "heading-4", "heading-5", "heading-6"] },
        { text: ["ui-xl", "ui-lg", "ui-md", "ui-sm", "ui-xs"] },
        { text: ["body-xl", "body-lg", "body-md", "body-sm", "body-xs"] },
        { text: ["overline-md", "overline-sm", "overline-xs", "overline-2xs"] },
      ],
      rounded: [{ rounded: ["button", "button-sm", (v: string) => /^(parent|concentric)-/.test(v)] }],
      shadow: [{ shadow: ["focus", "focus-primary", "focus-danger", "field", "control", "button", "primary", "inverse", "danger", "badge", "menu"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Flat groups only need an inset when their settings paint a background.
// Keep existing roomier component styles and explicit Padding settings.
export function surfaceClasses(base: string, defaults?: string, className?: string) {
  return cn(base, defaults?.includes("bg-") && "p-(--ds-space-1)", className, defaults);
}

export const focus = "outline-none focus-visible:outline-solid focus-visible:outline-(length:--ds-focus-width) focus-visible:outline-offset-(--ds-focus-offset) focus-visible:outline-line-focus";

// An inward offset keeps keyboard focus inside the scrolling menu even with
// the largest outline. The outline box is one more step inside the option.
export const menuFocus = cn(
  "outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-1 focus-visible:after:rounded-concentric-2",
  "focus-visible:after:outline-solid focus-visible:after:outline-(length:--ds-focus-width) focus-visible:after:-outline-offset-(length:--ds-focus-offset) focus-visible:after:outline-line-focus",
  "data-highlighted:group-focus-visible/options:after:pointer-events-none data-highlighted:group-focus-visible/options:after:absolute data-highlighted:group-focus-visible/options:after:inset-1 data-highlighted:group-focus-visible/options:after:rounded-concentric-2 data-highlighted:group-focus-visible/options:after:outline-solid data-highlighted:group-focus-visible/options:after:outline-(length:--ds-focus-width) data-highlighted:group-focus-visible/options:after:-outline-offset-(length:--ds-focus-offset) data-highlighted:group-focus-visible/options:after:outline-line-focus",
);

// Paint the fill inside the border. An inset shadow can leave a second
// antialiased edge around high-contrast swatches and slider thumbs.
export const clippedBorder = "border-(length:--ds-stroke) bg-clip-padding";
