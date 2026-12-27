import { createFileRoute } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import {
  Check,
  Code2,
  Copy,
  Eye,
  Link2,
  Moon,
  Sun,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useOrigin } from "@/hooks/use-origin";
import { baseOptions } from "@/lib/layout.shared";
import { seo } from "@/lib/seo";
import { decodeTheme, encodeTheme } from "@/lib/theme-generator/codec";
import {
  contrastIssues,
  normalizeHex,
  readableOn,
} from "@/lib/theme-generator/color";
import {
  themeCss,
  themeInstallCommand,
  themeVars,
} from "@/lib/theme-generator/output";
import { DEFAULT_THEME, PRESETS } from "@/lib/theme-generator/presets";
import {
  BORDER_WIDTHS,
  type ColorToken,
  type Mode,
  RADIUS_MAX,
  RADIUS_STEP,
  type Theme,
  TOKEN_GROUPS,
} from "@/lib/theme-generator/theme";
import { cn } from "@/lib/utils";

// Lazy load so shiki / fumadocs highlighter deps are only fetched when the CSS tab opens.
const DynamicCodeBlock = React.lazy(() =>
  import("fumadocs-ui/components/dynamic-codeblock").then((mod) => ({
    default: mod.DynamicCodeBlock,
  })),
);

export const Route = createFileRoute("/theme-generator")({
  validateSearch: (search: Record<string, unknown>): { t?: string } =>
    typeof search.t === "string" ? { t: search.t } : {},
  head: () =>
    seo({
      title: "Theme Generator — nekode/ui",
      description:
        "Customize shadcn/ui colors, radius, and border width on live components, then install the theme with one command.",
      path: "/theme-generator",
    }),
  component: ThemeGenerator,
});

const MODES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

const VIEWS = [
  { value: "preview", label: "Preview", icon: Eye },
  { value: "css", label: "CSS", icon: Code2 },
] as const;

async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message);
  } catch {
    toast.error("Could not copy. Check your browser's clipboard permission.");
  }
}

function ThemeGenerator() {
  const { t } = Route.useSearch();
  const navigate = Route.useNavigate();
  const origin = useOrigin();
  const [theme, setTheme] = React.useState<Theme>(DEFAULT_THEME);
  const [mode, setMode] = React.useState<Mode>("light");
  const [view, setView] = React.useState<"preview" | "css">("preview");
  const code = React.useMemo(() => encodeTheme(theme), [theme]);

  // The page is prerendered without a query string, so a shared theme can only
  // be read after hydration.
  React.useEffect(() => {
    if (!t) return;
    const shared = decodeTheme(t);
    if (shared) setTheme(shared);
    else toast.error("This theme link is not valid. Showing the default.");
  }, []);

  // Keep the theme in the URL, so refresh and share both work. Debounced
  // because dragging in the color picker fires many changes a second.
  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(
      () =>
        navigate({ search: { t: code }, replace: true, resetScroll: false }),
      300,
    );
    return () => clearTimeout(timer);
  }, [code, navigate]);

  function setColor(token: ColorToken, hex: string) {
    setTheme((prev) => ({
      ...prev,
      [mode]: { ...prev[mode], [token]: hex },
    }));
  }

  return (
    <HomeLayout {...baseOptions()}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <div>
          <h1 className="text-lg font-semibold">Theme Generator</h1>
          <p className="text-sm text-muted-foreground">
            Pick a preset, adjust colors, radius and borders, then install the
            theme in any shadcn/ui project.
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="flex w-full shrink-0 flex-col gap-6 lg:w-72">
            <PresetPicker code={code} mode={mode} onSelect={setTheme} />
            <ShapeControls
              theme={theme}
              onChange={(patch) => setTheme((prev) => ({ ...prev, ...patch }))}
            />
            <ColorControls
              theme={theme}
              mode={mode}
              onModeChange={setMode}
              onChange={setColor}
            />
          </div>

          <div className="order-first flex min-w-0 flex-1 flex-col gap-4 lg:sticky lg:order-none lg:top-20 lg:h-[calc(100dvh-6rem)] lg:self-start">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Segmented
                  label="View"
                  options={VIEWS}
                  value={view}
                  onChange={setView}
                />
                <Segmented
                  label="Preview mode"
                  options={MODES}
                  value={mode}
                  onChange={setMode}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    copyText(
                      `${origin}/theme-generator?t=${code}`,
                      "Share link copied",
                    )
                  }
                >
                  <Link2 className="size-3.5" /> Copy link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyText(themeCss(theme), "CSS copied")}
                >
                  <Copy className="size-3.5" /> Copy CSS
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    copyText(
                      themeInstallCommand(origin, code),
                      "Install command copied",
                    )
                  }
                >
                  <Terminal className="size-3.5" /> Copy install
                </Button>
              </div>
            </div>

            {/* Stays mounted while the CSS is shown, so the preview keeps its state. */}
            <PreviewFrame
              theme={theme}
              mode={mode}
              className={view === "preview" ? undefined : "hidden"}
            />
            {view === "css" && (
              <div className="min-h-0 flex-1 overflow-auto rounded-lg border bg-card p-4 [&_figure]:my-0">
                <p className="mb-3 text-sm text-muted-foreground">
                  Paste this at the end of your global CSS file, or run the
                  install command to replace your current variables.
                </p>
                <React.Suspense
                  fallback={
                    <p className="text-xs text-muted-foreground">
                      Loading CSS...
                    </p>
                  }
                >
                  <DynamicCodeBlock lang="css" code={themeCss(theme)} />
                </React.Suspense>
              </div>
            )}
          </div>
        </div>
      </div>
    </HomeLayout>
  );
}

function PreviewFrame({
  theme,
  mode,
  className,
}: {
  theme: Theme;
  mode: Mode;
  className?: string;
}) {
  const ref = React.useRef<HTMLIFrameElement>(null);

  const applyTheme = React.useCallback(() => {
    const root = ref.current?.contentDocument?.documentElement;
    if (!root) return;
    const vars = {
      ...themeVars(theme, "light"),
      ...themeVars(theme, mode),
      "border-width": `${theme.borderWidth}px`,
    };
    for (const [name, value] of Object.entries(vars))
      root.style.setProperty(`--${name}`, value);
    root.style.colorScheme = mode;
    root.classList.toggle("dark", mode === "dark");
  }, [theme, mode]);

  // Covers changes, and a frame that finished loading before hydration.
  // `onLoad` covers one that finishes later.
  React.useLayoutEffect(applyTheme, [applyTheme]);

  return (
    <iframe
      ref={ref}
      src="/theme-preview"
      title="Theme preview"
      onLoad={applyTheme}
      className={cn(
        "h-[70vh] w-full rounded-lg border bg-card lg:h-auto lg:min-h-0 lg:flex-1",
        className,
      )}
    />
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly {
    value: T;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 rounded-md border bg-muted/40 p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
        >
          <option.icon className="size-3.5" /> {option.label}
        </button>
      ))}
    </div>
  );
}

function PresetPicker({
  code,
  mode,
  onSelect,
}: {
  code: string;
  mode: Mode;
  onSelect: (theme: Theme) => void;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">Presets</h2>
      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map((preset) => {
          const palette = preset.theme[mode];
          const active = encodeTheme(preset.theme) === code;
          return (
            <button
              key={preset.name}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(preset.theme)}
              className="flex items-center gap-2 rounded-md border bg-card px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent aria-pressed:border-foreground"
            >
              <span className="flex -space-x-1" aria-hidden="true">
                {(["primary", "background", "border"] as const).map((token) => (
                  <span
                    key={token}
                    className="size-4 rounded-full border"
                    style={{ backgroundColor: palette[token] }}
                  />
                ))}
              </span>
              <span className="flex-1 truncate">{preset.name}</span>
              {active && <Check className="size-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ShapeControls({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (patch: Partial<Theme>) => void;
}) {
  const radiusId = React.useId();
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor={radiusId} className="font-medium">
            Radius
          </label>
          <span className="font-mono text-xs text-muted-foreground">
            {theme.radius}rem
          </span>
        </div>
        <input
          id={radiusId}
          type="range"
          min={0}
          max={RADIUS_MAX}
          step={RADIUS_STEP}
          value={theme.radius}
          onChange={(e) => onChange({ radius: e.currentTarget.valueAsNumber })}
          className="w-full accent-foreground"
        />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-medium">Border width</h2>
        <div
          role="group"
          aria-label="Border width"
          className="grid grid-cols-4 gap-2"
        >
          {BORDER_WIDTHS.map((width) => (
            <button
              key={width}
              type="button"
              aria-pressed={theme.borderWidth === width}
              onClick={() => onChange({ borderWidth: width })}
              className="rounded-md border bg-card py-1.5 font-mono text-xs transition-colors hover:bg-accent aria-pressed:border-foreground"
            >
              {width}px
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ColorControls({
  theme,
  mode,
  onModeChange,
  onChange,
}: {
  theme: Theme;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onChange: (token: ColorToken, hex: string) => void;
}) {
  const palette = theme[mode];
  const issues = contrastIssues(palette);
  const otherMode = mode === "light" ? "dark" : "light";
  const otherCount = contrastIssues(theme[otherMode]).length;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">Colors</h2>
        <Segmented
          label="Color mode"
          options={MODES}
          value={mode}
          onChange={onModeChange}
        />
      </div>

      {(issues.length > 0 || otherCount > 0) && (
        <div className="flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-destructive">
            <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
            Hard to read (below 4.5:1)
          </p>
          {issues.map(({ text, surface, ratio }) => (
            <div
              key={`${text}-${surface}`}
              className="flex items-center justify-between gap-2"
            >
              <span className="min-w-0">
                <span className="font-mono">{text}</span> on{" "}
                <span className="font-mono">{surface}</span>:{" "}
                {/* round down, so 4.49 never reads as a passing 4.5 */}
                {(Math.floor(ratio * 10) / 10).toFixed(1)}
              </span>
              <Button
                variant="outline"
                size="xs"
                aria-label={`Fix ${text} on ${surface}`}
                onClick={() =>
                  onChange(text, readableOn(palette[text], palette[surface]))
                }
              >
                Fix
              </Button>
            </div>
          ))}
          {otherCount > 0 && (
            <button
              type="button"
              className="self-start underline underline-offset-2"
              onClick={() => onModeChange(otherMode)}
            >
              {otherCount} in {otherMode} mode
            </button>
          )}
        </div>
      )}

      {TOKEN_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.5">
          <h3 className="text-xs text-muted-foreground">{group.label}</h3>
          {group.tokens.map((token) => (
            <ColorInput
              key={token}
              token={token}
              value={palette[token]}
              onChange={(hex) => onChange(token, hex)}
            />
          ))}
        </div>
      ))}
    </section>
  );
}

function ColorInput({
  token,
  value,
  onChange,
}: {
  token: ColorToken;
  value: string;
  onChange: (hex: string) => void;
}) {
  // Holds what is being typed until it is a full color; null shows `value`.
  const [draft, setDraft] = React.useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label={`${token} color`}
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        className="size-7 shrink-0 cursor-pointer rounded-md border bg-card p-0.5"
      />
      <span className="min-w-0 flex-1 truncate font-mono text-xs">{token}</span>
      <input
        type="text"
        aria-label={`${token} hex value`}
        spellCheck={false}
        value={draft ?? value}
        onChange={(e) => {
          const next = e.currentTarget.value;
          setDraft(next);
          // Wait for all six digits: `#abc` may be the start of `#abcdef`.
          const hex = normalizeHex(next);
          if (hex && next.replace(/[#\s]/g, "").length === 6) onChange(hex);
        }}
        onBlur={() => {
          const hex = draft && normalizeHex(draft);
          if (hex) onChange(hex);
          setDraft(null);
        }}
        className="h-7 w-20 rounded-md border bg-background px-2 font-mono text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </div>
  );
}
