import { hexToOklch } from "./color";
import { COLOR_TOKENS, type Mode, type Palette, type Theme } from "./theme";

/** Sidebar tokens follow the main palette, so the sidebar never keeps the old
 *  colors after a theme is applied. */
const SIDEBAR_TOKENS = {
  sidebar: "card",
  "sidebar-foreground": "card-foreground",
  "sidebar-primary": "primary",
  "sidebar-primary-foreground": "primary-foreground",
  "sidebar-accent": "accent",
  "sidebar-accent-foreground": "accent-foreground",
  "sidebar-border": "border",
  "sidebar-ring": "ring",
} as const satisfies Record<string, keyof Palette>;

/** CSS variables (without the leading `--`) for one mode. */
export function themeVars(theme: Theme, mode: Mode): Record<string, string> {
  const palette = theme[mode];
  const vars: Record<string, string> = {};
  if (mode === "light") vars.radius = `${theme.radius}rem`;
  for (const token of COLOR_TOKENS) vars[token] = hexToOklch(palette[token]);
  for (const [name, token] of Object.entries(SIDEBAR_TOKENS))
    vars[name] = vars[token];
  return vars;
}

/** Tailwind reads this for `border`, `border-b`, `divide-x`, and so on. */
function tailwindVars(theme: Theme) {
  return { "default-border-width": `${theme.borderWidth}px` };
}

function cssBlock(selector: string, vars: Record<string, string>) {
  const lines = Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`);
  return `${selector} {\n${lines.join("\n")}\n}`;
}

export function themeCss(theme: Theme): string {
  return `${[
    cssBlock(":root", themeVars(theme, "light")),
    cssBlock(".dark", themeVars(theme, "dark")),
    cssBlock("@theme inline", tailwindVars(theme)),
  ].join("\n\n")}\n`;
}

/** shadcn registry item, installable with `shadcn add <url>`. */
export function themeRegistryItem(theme: Theme) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "nekode-theme",
    type: "registry:theme",
    title: "Custom theme",
    description: "Theme made with the nekode/ui theme generator.",
    cssVars: {
      theme: tailwindVars(theme),
      light: themeVars(theme, "light"),
      dark: themeVars(theme, "dark"),
    },
  };
}

export function themeInstallCommand(origin: string, code: string) {
  return `npx shadcn@latest add ${origin}/r/theme/${code}.json`;
}
