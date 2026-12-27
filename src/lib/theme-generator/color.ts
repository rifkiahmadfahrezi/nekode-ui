import type { ColorToken, Palette } from "./theme";

type Rgb = [number, number, number];

/** Accepts `abc`, `#abc`, `aabbcc` or `#aabbcc`; returns `#aabbcc` or null. */
export function normalizeHex(value: string): string | null {
  const hex = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${hex.replace(/./g, "$&$&")}`;
  return null;
}

export function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

function toLinear(channel: number) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** CSS `oklch()` string for a hex color (Björn Ottosson's OKLab matrices). */
export function hexToOklch(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(A, B);
  const round = (n: number, digits: number) => Number(n.toFixed(digits));
  // Grays have no meaningful hue; print 0 like shadcn does.
  if (chroma < 0.0005) return `oklch(${round(L, 3)} 0 0)`;
  const hue = ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return `oklch(${round(L, 3)} ${round(chroma, 3)} ${round(hue, 1)})`;
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG AA for normal-size text. */
export const MIN_CONTRAST = 4.5;

const TEXT_PAIRS: [text: ColorToken, surface: ColorToken][] = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["destructive", "background"],
];

export interface ContrastIssue {
  text: ColorToken;
  surface: ColorToken;
  ratio: number;
}

export function contrastIssues(palette: Palette): ContrastIssue[] {
  return TEXT_PAIRS.map(([text, surface]) => ({
    text,
    surface,
    ratio: contrast(palette[text], palette[surface]),
  })).filter((issue) => issue.ratio < MIN_CONTRAST);
}

/** Moves `text` toward black or white, just far enough to be readable. */
export function readableOn(text: string, surface: string): string {
  const target =
    contrast("#ffffff", surface) > contrast("#000000", surface) ? 255 : 0;
  const from = hexToRgb(text);
  for (let step = 0; step < 20; step++) {
    const mixed = rgbToHex(
      from.map((c) => c + (target - c) * (step / 20)) as Rgb,
    );
    if (contrast(mixed, surface) >= MIN_CONTRAST) return mixed;
  }
  return target ? "#ffffff" : "#000000";
}
