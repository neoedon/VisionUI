"use client";

import * as React from "react";
import { Contrast } from "lucide-react";
import { ColorSwatch } from "@/components/color-swatch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ComponentName } from "@/design-system/component-docs";
import { semanticTokens, type TokenMap } from "@/design-system/tokens";
import { useTheme } from "./theme-provider";

const choices = {
  theme: "Follow theme",
  light: "Light",
  dark: "Dark",
  "light-grid": "Light grid",
  "dark-grid": "Dark grid",
};
type Background = keyof typeof choices;

function isBackground(value: string | null): value is Background {
  return value !== null && Object.hasOwn(choices, value);
}

const Palette = React.createContext<{ light: TokenMap; dark: TokenMap } | null>(null);

export function PreviewBackgrounds({ children }: React.PropsWithChildren) {
  const { config, theme } = useTheme();
  const palette = React.useMemo(() => ({
    light: semanticTokens(config, "light"),
    dark: semanticTokens(config, "dark"),
  }), [config]);
  return <Palette key={theme.id} value={palette}>{children}</Palette>;
}

// A preview changes only the backdrop. The sample keeps its real theme and component settings.
function Paint({ value, swatch = false }: { value: Background; swatch?: boolean }) {
  const palette = React.useContext(Palette);
  if (value === "theme") return swatch ? <Contrast aria-hidden className="size-(--ds-icon-size)" /> : null;
  if (!palette) throw Error("Preview backgrounds require a preview palette.");
  const colors = value.startsWith("dark") ? palette.dark : palette.light;
  const grid = value.endsWith("-grid");
  const image = grid ? `repeating-conic-gradient(${colors.canvas} 0 25%, transparent 25% 50%)` : undefined;
  if (swatch) {
    return <ColorSwatch value={colors.surface} image={image} className="size-(--ds-icon-size) rounded-xs" />;
  }
  return (
    <span aria-hidden data-preview-background={value}
      className="pointer-events-none absolute inset-0 -z-10 bg-size-[var(--ds-space-4)_var(--ds-space-4)]"
      style={{ backgroundColor: colors.surface, backgroundImage: image }} />
  );
}

export function usePreviewBackground(name: ComponentName) {
  const { theme, config } = useTheme();
  const key = `visionui:preview:${theme.id}:${name}`;
  const [value, setValue] = React.useState<Background>(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (isBackground(saved)) return saved;
    } catch { /* Storage may be disabled. */ }
    return "theme";
  });

  function choose(next: string) {
    if (!isBackground(next)) return;
    setValue(next);
    try {
      if (next === "theme") sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, next);
    } catch { /* Keep the current preview usable without storage. */ }
  }

  const control = (
    <Select value={value} onValueChange={choose}>
      <SelectTrigger size="small" className="w-fit" aria-label={name + " preview background"} aria-description={choices[value]}>
        <SelectValue><Paint value={value} swatch /></SelectValue>
      </SelectTrigger>
      <SelectContent align="end" className="w-max">
        {Object.entries(choices).map(([id, label]) => isBackground(id) && (
          <SelectItem key={id} value={id} textValue={label}>
            <Paint value={id} swatch />{label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  const backdrop = value === "theme" ? (config.mode === "dark" ? "dark-grid" : "light-grid") : value;
  return { control, backdrop: <Paint value={backdrop} /> };
}
