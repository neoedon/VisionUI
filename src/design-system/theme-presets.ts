import { defaultConfig, type ThemeConfig } from "./config";

// The six approved VisionUI inputs. Palette references and type sources are
// recorded in specs/astryx.md. Layout, sizing and elevation follow VisionUI.
type ThemePreset = { id: string; name: string; config: ThemeConfig };

export const themePresets = [
  {
    id: "astryx:neutral", name: "Neutral",
    config: {
      ...defaultConfig,
      primary: "#1B1B1B", primaryDark: "#F1F1F1", neutral: "gray",
      fontSans: "Figtree", fontDisplay: "Figtree", fontMono: "JetBrains Mono",
      headingWeight: 600, radius: 8,
      colors: {
        light: {
          canvas: "#F1F1F1", subtle: "#F1F1F1", tray: "#E2E2E2",
          fg: "#1B1B1B", "fg-muted": "#525252", "fg-subtle": "#616161",
        },
        dark: {
          canvas: "#1B1B1B", surface: "#262626", raised: "#303030", floating: "#303030",
          field: "#1B1B1B", control: "#303030", subtle: "#202020", tray: "#111111",
          fg: "#F1F1F1", "fg-muted": "#C6C6C6", "fg-subtle": "#B9B9B9",
        },
      },
    },
  },
  {
    id: "astryx:stone", name: "Stone",
    config: {
      ...defaultConfig,
      primary: "#25252A", primaryDark: "#F0F0F9", neutral: "zinc",
      fontSans: "Figtree", fontDisplay: "Manrope", fontMono: "JetBrains Mono",
      headingWeight: 700, radius: 6, buttonShape: "pill",
      colors: {
        light: {
          canvas: "#F0F0F7", subtle: "#F0F0F7", tray: "#E2E2E8", "table-head": "#F0F0F7",
          fg: "#25252A", "fg-muted": "#525259", "fg-subtle": "#5F5F64",
        },
        dark: {
          canvas: "#101018", surface: "#1B1B21", raised: "#25252A", floating: "#302F36",
          control: "#25252A", field: "#17171D", subtle: "#19191F", tray: "#101018",
          fg: "#F0F0F9", "fg-muted": "#C6C6CF", "fg-subtle": "#ABABB3",
        },
      },
    },
  },
  {
    id: "astryx:gothic", name: "Gothic",
    config: {
      ...defaultConfig,
      mode: "dark", primary: "#24292D", primaryDark: "#E8F1F6", neutral: "slate",
      fontSans: "Instrument Sans", fontDisplay: "Playfair Display", fontMono: "JetBrains Mono",
      headingWeight: 700, radius: 4, buttonShape: "match",
      colors: {
        light: {
          canvas: "#E8F1F6", subtle: "#F2F6FA", tray: "#DAE4EC", "table-head": "#E8F1F6",
          fg: "#101314", "fg-muted": "#3E454B", "fg-subtle": "#495056",
        },
        dark: {
          canvas: "#101314", surface: "#191D20", raised: "#24292D", floating: "#2B3136",
          control: "#24292D", field: "#141719", subtle: "#161A1C", tray: "#101314", "table-head": "#24292D",
          fg: "#E8F1F6", "fg-muted": "#B7C3CE", "fg-subtle": "#A7B1BB",
        },
      },
    },
  },
  {
    id: "astryx:matcha", name: "Matcha",
    config: {
      ...defaultConfig,
      primary: "#3E481D", primaryDark: "#C0CBA9", neutral: "tinted",
      fontSans: "DM Sans", fontDisplay: "Fraunces", fontMono: "JetBrains Mono",
      headingWeight: 600, radius: 12, buttonShape: "pill",
      colors: {
        light: {
          canvas: "#F0F0E0", subtle: "#F5F6ED", tray: "#DCE3CE", "table-head": "#F0F0E0",
          fg: "#3E481D", "fg-muted": "#4C5924", "fg-subtle": "#546327", "line-focus": "#3E481D",
        },
        dark: {
          canvas: "#12140E", surface: "#1A1C14", raised: "#24271B", floating: "#2B3020",
          control: "#24271B", field: "#15170F", subtle: "#171911", tray: "#12140E", "table-head": "#1E2016",
          fg: "#E4EAD8", "fg-muted": "#C0CBA9", "fg-subtle": "#B7C29E", "line-focus": "#C0CBA9",
        },
      },
    },
  },
  {
    id: "astryx:y2k", name: "Y2K",
    config: {
      ...defaultConfig,
      primary: "#2D241B", primaryDark: "#EDEFFC", neutral: "slate",
      fontSans: "Plus Jakarta Sans", fontDisplay: "Newsreader", fontMono: "JetBrains Mono",
      headingWeight: 700, radius: 0,
      colors: {
        light: {
          canvas: "#CCCFFA", subtle: "#FFF6ED", tray: "#E1E3FF", "table-head": "#F1E6DB",
          fg: "#2D241B", "fg-muted": "#4F453B", "fg-subtle": "#5A5146", "line-focus": "#431A88",
        },
        dark: {
          canvas: "#0E0F1A", surface: "#16182B", raised: "#1F2238", floating: "#2C3048",
          control: "#1F2238", field: "#121425", subtle: "#1A1D31", tray: "#0E0F1A", "table-head": "#1F2238",
          fg: "#EDEFFC", "fg-muted": "#D0D4EB", "fg-subtle": "#A6ACD6", "line-focus": "#BBAAFF",
        },
      },
    },
  },
  {
    id: "astryx:butter", name: "Butter",
    config: {
      ...defaultConfig,
      primary: "#225BFF", primaryDark: "#FDEE8C", neutral: "stone",
      fontSans: "Outfit", fontDisplay: "Outfit", fontMono: "JetBrains Mono",
      headingWeight: 600, radius: 16, buttonShape: "match",
      colors: {
        light: {
          canvas: "#FDFBE4", subtle: "#FFFCEC", tray: "#F3F2E2", "table-head": "#FDFBE4",
          fg: "#1D1C11", "fg-muted": "#4A4732", "fg-subtle": "#605F52", "line-focus": "#194CE8",
        },
        dark: {
          canvas: "#261A13", surface: "#2E2117", raised: "#3A2A1F", floating: "#403126",
          control: "#3A2A1F", field: "#271C14", subtle: "#2A1E15", tray: "#1D150E", "table-head": "#3A2A1F",
          fg: "#F3F2E2", "fg-muted": "#D6D3B8", "fg-subtle": "#C7C4B2", "line-focus": "#FDEE8C",
        },
      },
    },
  },
] as const satisfies readonly ThemePreset[];

export function presetById(id: string): ThemePreset | undefined {
  return themePresets.find(preset => preset.id === id);
}
