import type { Palette, Theme } from "./theme";

/** Tailwind gray scales, keyed by shade. */
const GRAYS = {
  neutral: {
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e5e5e5",
    400: "#a3a3a3",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0a0a0a",
  },
  zinc: {
    50: "#fafafa",
    100: "#f4f4f5",
    200: "#e4e4e7",
    400: "#a1a1aa",
    600: "#52525b",
    700: "#3f3f46",
    800: "#27272a",
    900: "#18181b",
    950: "#09090b",
  },
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    400: "#94a3b8",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
    950: "#020617",
  },
  stone: {
    50: "#fafaf9",
    100: "#f5f5f4",
    200: "#e7e5e4",
    400: "#a8a29e",
    600: "#57534e",
    700: "#44403c",
    800: "#292524",
    900: "#1c1917",
    950: "#0c0a09",
  },
} as const;

type Accent = Pick<Palette, "primary" | "primary-foreground" | "ring">;

function palettes(
  gray: keyof typeof GRAYS,
  light: Accent,
  dark: Accent,
): Pick<Theme, "light" | "dark"> {
  const g = GRAYS[gray];
  return {
    light: {
      background: "#ffffff",
      foreground: g[950],
      card: "#ffffff",
      "card-foreground": g[950],
      popover: "#ffffff",
      "popover-foreground": g[950],
      secondary: g[100],
      "secondary-foreground": g[900],
      muted: g[100],
      "muted-foreground": g[600],
      accent: g[100],
      "accent-foreground": g[900],
      destructive: "#dc2626",
      border: g[200],
      input: g[200],
      ...light,
    },
    dark: {
      background: g[950],
      foreground: g[50],
      card: g[900],
      "card-foreground": g[50],
      popover: g[900],
      "popover-foreground": g[50],
      secondary: g[800],
      "secondary-foreground": g[50],
      muted: g[800],
      "muted-foreground": g[400],
      accent: g[800],
      "accent-foreground": g[50],
      destructive: "#f87171",
      border: g[800],
      input: g[700],
      ...dark,
    },
  };
}

const accent = (
  primary: string,
  foreground: string,
  ring = primary,
): Accent => ({
  primary,
  "primary-foreground": foreground,
  ring,
});

const brutal = palettes(
  "stone",
  accent("#fbbf24", "#0c0a09", "#0c0a09"),
  accent("#fbbf24", "#0c0a09"),
);

export interface ThemePreset {
  name: string;
  theme: Theme;
}

export const PRESETS: ThemePreset[] = [
  {
    name: "Neutral",
    theme: {
      ...palettes(
        "neutral",
        accent("#171717", "#fafafa", "#a3a3a3"),
        accent("#e5e5e5", "#171717", "#737373"),
      ),
      radius: 0.625,
      borderWidth: 1,
    },
  },
  {
    // Same colors as the docs site (src/styles/app.css).
    name: "Nekode",
    theme: {
      light: {
        background: "#f1ece1",
        foreground: "#141312",
        card: "#faf7f1",
        "card-foreground": "#141312",
        popover: "#faf7f1",
        "popover-foreground": "#141312",
        primary: "#141312",
        "primary-foreground": "#f1ece1",
        secondary: "#e6dfd0",
        "secondary-foreground": "#141312",
        muted: "#e6dfd0",
        "muted-foreground": "#5c574f",
        accent: "#e6dfd0",
        "accent-foreground": "#141312",
        destructive: "#b42318",
        border: "#d3c9b5",
        input: "#b8ad96",
        ring: "#e5412b",
      },
      dark: {
        background: "#141312",
        foreground: "#f1ece1",
        card: "#1e1c1a",
        "card-foreground": "#f1ece1",
        popover: "#1e1c1a",
        "popover-foreground": "#f1ece1",
        primary: "#f1ece1",
        "primary-foreground": "#141312",
        secondary: "#2a2825",
        "secondary-foreground": "#f1ece1",
        muted: "#2a2825",
        "muted-foreground": "#a9a294",
        accent: "#2a2825",
        "accent-foreground": "#f1ece1",
        destructive: "#f07565",
        border: "#2f2d2b",
        input: "#3c3a37",
        ring: "#ee5a45",
      },
      radius: 0.75,
      borderWidth: 1,
    },
  },
  {
    name: "Ocean",
    theme: {
      ...palettes(
        "slate",
        accent("#2563eb", "#ffffff"),
        accent("#60a5fa", "#0f172a"),
      ),
      radius: 0.5,
      borderWidth: 1,
    },
  },
  {
    name: "Forest",
    theme: {
      ...palettes(
        "stone",
        accent("#15803d", "#ffffff"),
        accent("#4ade80", "#052e16"),
      ),
      radius: 0.375,
      borderWidth: 1,
    },
  },
  {
    name: "Rose",
    theme: {
      ...palettes(
        "zinc",
        accent("#be123c", "#ffffff"),
        accent("#fb7185", "#4c0519"),
      ),
      radius: 1,
      borderWidth: 1,
    },
  },
  {
    name: "Violet",
    theme: {
      ...palettes(
        "zinc",
        accent("#7c3aed", "#ffffff"),
        accent("#a78bfa", "#2e1065"),
      ),
      radius: 0.75,
      borderWidth: 1.5,
    },
  },
  {
    name: "Brutal",
    theme: {
      light: { ...brutal.light, border: "#0c0a09", input: "#0c0a09" },
      // Dark inputs are filled with 30% of `input`, so white would wash them out.
      dark: { ...brutal.dark, border: "#fafaf9", input: "#78716c" },
      radius: 0,
      borderWidth: 2,
    },
  },
];

export const DEFAULT_THEME = PRESETS[0].theme;
