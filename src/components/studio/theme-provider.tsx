"use client";

import * as React from "react";
import { ComponentDefaults } from "@/components/ui/component-defaults";
import { defaultConfig, configId, encodeConfig, fontStylesheets, type ThemeConfig } from "@/design-system/config";
import { componentId } from "@/design-system/component-settings";
import { systemMark } from "@/design-system/guidelines";
import { activeTheme, createThemeStore, type SavedTheme, type Snapshot } from "@/design-system/theme-library";
import { themeVariables, variablesToCss } from "@/design-system/tokens";
import { componentFile, readComponentFile, type ConfigurableComponent } from "@/lib/component-options";

type Ctx = Snapshot & Pick<ReturnType<typeof createThemeStore>,
  "selectTheme" | "createTheme" | "importTheme" | "renameTheme" | "deleteTheme" | "publishTheme" | "setBrandName" | "setBrandCopy" | "setLogo" | "undo" | "redo"
> & {
  theme: SavedTheme;
  mark: string;
  themes: SavedTheme[];
  update: (patch: Partial<ThemeConfig>) => void;
  setComponent: (name: ConfigurableComponent, choices: Record<string, string>) => void;
  storageError: boolean;
  reset: () => void;
  canUndo: boolean;
  canRedo: boolean;
  shareUrl: () => string;
  installCommand: () => string;
  skillCommand: () => string;
};

const ThemeContext = React.createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(createThemeStore);
  const { library, past, future, storageError } = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const theme = activeTheme(library);
  const { config, components } = theme;

  React.useEffect(() => store.connect(window), [store]);
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", config.mode === "dark");
  }, [config.mode]);

  const appIcon = theme.logos?.appIcon;

  const update = React.useCallback((patch: Partial<ThemeConfig>) => {
    store.commit((s) => ({ ...s, config: { ...s.config, ...patch } }));
  }, [store]);

  const value = React.useMemo<Ctx>(() => {
    const id = componentId(components);
    const endpoint = (path: string) => {
      const url = window.location.origin + path;
      return id ? `'${url}?c=${id}'` : url;
    };
    const { selectTheme, createTheme, importTheme, renameTheme, deleteTheme, publishTheme, undo, redo } = store;
    return {
      config, components, storageError, update, theme, themes: library.themes,
      brandName: theme.brandName, setBrandName: store.setBrandName,
      brandCopy: theme.brandCopy, setBrandCopy: store.setBrandCopy,
      logos: theme.logos, mark: theme.logos?.mark ?? systemMark, setLogo: store.setLogo,
      selectTheme, createTheme, importTheme, renameTheme, deleteTheme, publishTheme, undo, redo,
      setComponent: (name, choices) => store.commit((s) => {
        const next = readComponentFile(componentFile({ ...s.components, [name]: choices }));
        return next ? { ...s, components: next } : s;
      }),
      reset: () => update({ ...defaultConfig, mode: config.mode }),
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      shareUrl: () => `${window.location.origin}${window.location.pathname}#t=${encodeURIComponent(encodeConfig(config))}&c=${id}`,
      installCommand: () => `npx shadcn@latest add ${endpoint("/r/" + configId(config) + ".json")}`,
      skillCommand: () => `mkdir -p .claude/skills/visionui && curl -fsSL ${endpoint("/skill/" + configId(config) + ".md")} -o .claude/skills/visionui/SKILL.md`,
    };
  }, [config, components, storageError, theme, library.themes, store, past.length, future.length, update]);

  const variables = React.useMemo(() => themeVariables(config), [config]);
  const css = React.useMemo(() => variablesToCss(variables), [variables]);

  return (
    <ThemeContext.Provider value={value}>
      {/* React hoists the active icon links and removes them on reset. Keep Next's defaults intact. */}
      {appIcon && <>
        <link rel="icon" type="image/png" sizes="any" href={appIcon} />
        <link rel="apple-touch-icon" type="image/png" href={appIcon} />
      </>}
      {/* Later in the document than the SSR defaults, so these win. */}
      <style id="ds-theme">{css}</style>
      {fontStylesheets(config).map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      <ComponentDefaults settings={components} variables={variables.light}>{children}</ComponentDefaults>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
