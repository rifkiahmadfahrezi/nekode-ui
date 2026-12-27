/** Editable color tokens. Order is part of the share-code format: only append,
 *  and bump CODE_VERSION in codec.ts when you do. */
export const COLOR_TOKENS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];
export type Mode = "light" | "dark";
/** Every value is a lowercase `#rrggbb` string. */
export type Palette = Record<ColorToken, string>;

export interface Theme {
  light: Palette;
  dark: Palette;
  /** rem, in steps of RADIUS_STEP */
  radius: number;
  /** px, one of BORDER_WIDTHS */
  borderWidth: number;
}

export const RADIUS_STEP = 0.125;
export const RADIUS_MAX = 1.5;
export const BORDER_WIDTHS = [1, 1.5, 2, 3] as const;

export const TOKEN_GROUPS: { label: string; tokens: ColorToken[] }[] = [
  { label: "Primary", tokens: ["primary", "primary-foreground", "ring"] },
  { label: "Page", tokens: ["background", "foreground"] },
  { label: "Lines", tokens: ["border", "input"] },
  {
    label: "Surfaces",
    tokens: ["card", "card-foreground", "popover", "popover-foreground"],
  },
  {
    label: "Secondary, muted and accent",
    tokens: [
      "secondary",
      "secondary-foreground",
      "muted",
      "muted-foreground",
      "accent",
      "accent-foreground",
    ],
  },
  { label: "Destructive", tokens: ["destructive"] },
];
