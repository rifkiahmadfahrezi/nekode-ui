import { hexToRgb, rgbToHex } from "./color";
import {
  BORDER_WIDTHS,
  COLOR_TOKENS,
  type Palette,
  RADIUS_MAX,
  RADIUS_STEP,
  type Theme,
} from "./theme";

/** First character of every code, so old links can be told apart later. */
const CODE_VERSION = "1";
const PALETTE_BYTES = COLOR_TOKENS.length * 3;
const TOTAL_BYTES = PALETTE_BYTES * 2 + 2;

/** Packs a theme into a short URL-safe string: light colors, dark colors,
 *  radius, border width. The whole theme lives in the link, nothing is stored. */
export function encodeTheme(theme: Theme): string {
  const bytes = [theme.light, theme.dark].flatMap((palette) =>
    COLOR_TOKENS.flatMap((token) => hexToRgb(palette[token])),
  );
  bytes.push(Math.round(theme.radius / RADIUS_STEP), theme.borderWidth * 2);
  return (
    CODE_VERSION +
    btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")
  );
}

/** Returns null for anything that `encodeTheme` could not have produced. */
export function decodeTheme(code: string): Theme | null {
  if (!code.startsWith(CODE_VERSION) || !/^[\w-]+$/.test(code)) return null;
  let binary: string;
  try {
    binary = atob(code.slice(1).replace(/-/g, "+").replace(/_/g, "/"));
  } catch {
    return null;
  }
  if (binary.length !== TOTAL_BYTES) return null;
  const bytes = Array.from(binary, (char) => char.charCodeAt(0));

  const palette = (start: number) =>
    Object.fromEntries(
      COLOR_TOKENS.map((token, i) => {
        const at = start + i * 3;
        return [token, rgbToHex([bytes[at], bytes[at + 1], bytes[at + 2]])];
      }),
    ) as Palette;

  const radius = bytes[TOTAL_BYTES - 2] * RADIUS_STEP;
  const borderWidth = bytes[TOTAL_BYTES - 1] / 2;
  if (
    radius > RADIUS_MAX ||
    !(BORDER_WIDTHS as readonly number[]).includes(borderWidth)
  )
    return null;

  return {
    light: palette(0),
    dark: palette(PALETTE_BYTES),
    radius,
    borderWidth,
  };
}
