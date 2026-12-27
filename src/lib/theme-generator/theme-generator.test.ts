import { describe, expect, it } from "vitest";
import { decodeTheme, encodeTheme } from "./codec";
import {
  contrast,
  contrastIssues,
  hexToOklch,
  MIN_CONTRAST,
  normalizeHex,
  readableOn,
} from "./color";
import { themeCss, themeRegistryItem } from "./output";
import { DEFAULT_THEME, PRESETS } from "./presets";

describe("share code", () => {
  it.each(PRESETS)("round-trips $name", ({ theme }) => {
    const code = encodeTheme(theme);
    expect(code).toMatch(/^[\w-]+$/);
    expect(decodeTheme(code)).toEqual(theme);
  });

  it("rejects codes it did not make", () => {
    const code = encodeTheme(DEFAULT_THEME);
    for (const bad of ["", "1", "1abc", `2${code.slice(1)}`, `${code}AAAA`])
      expect(decodeTheme(bad)).toBeNull();
    // radius and border width out of range
    expect(
      decodeTheme(encodeTheme({ ...DEFAULT_THEME, radius: 5 })),
    ).toBeNull();
    expect(
      decodeTheme(encodeTheme({ ...DEFAULT_THEME, borderWidth: 20 })),
    ).toBeNull();
  });
});

describe("color", () => {
  it("converts hex to oklch", () => {
    expect(hexToOklch("#ffffff")).toBe("oklch(1 0 0)");
    expect(hexToOklch("#000000")).toBe("oklch(0 0 0)");
    expect(hexToOklch("#ff0000")).toBe("oklch(0.628 0.258 29.2)");
  });

  it("normalizes typed hex values", () => {
    expect(normalizeHex(" ABC ")).toBe("#aabbcc");
    expect(normalizeHex("#A1b2C3")).toBe("#a1b2c3");
    expect(normalizeHex("#12")).toBeNull();
  });

  it("measures and repairs contrast", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    for (const surface of ["#ffffff", "#777777", "#fbbf24", "#0a0a0a"])
      expect(
        contrast(readableOn("#888888", surface), surface),
      ).toBeGreaterThanOrEqual(MIN_CONTRAST);
  });

  it.each(PRESETS)("$name has readable text in both modes", ({ theme }) => {
    expect(contrastIssues(theme.light)).toEqual([]);
    expect(contrastIssues(theme.dark)).toEqual([]);
  });
});

describe("output", () => {
  const theme = { ...DEFAULT_THEME, radius: 0.5, borderWidth: 2 };

  it("writes both modes, radius and border width", () => {
    const css = themeCss(theme);
    expect(css).toContain(":root {\n  --radius: 0.5rem;");
    expect(css).toContain(".dark {\n  --background:");
    expect(css).toContain("--default-border-width: 2px;");
  });

  it("builds a registry:theme item", () => {
    const item = themeRegistryItem(theme);
    expect(item.type).toBe("registry:theme");
    expect(item.cssVars.theme["default-border-width"]).toBe("2px");
    expect(item.cssVars.light["sidebar-primary"]).toBe(
      item.cssVars.light.primary,
    );
    expect(item.cssVars.dark.radius).toBeUndefined();
  });
});
