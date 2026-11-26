/**
 * Theme ids map to `[data-theme="..."]` blocks in app/globals.css, where the
 * actual colors live.
 */
export const THEMES = [
  {
    id: "ghostty",
    name: "Ghostty Default",
    description: "the colors of my real terminal",
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    description: "cool blues and purples",
  },
  {
    id: "catppuccin",
    name: "Catppuccin Mocha",
    description: "soft pastels",
  },
  {
    id: "gruvbox",
    name: "Gruvbox Dark",
    description: "warm and retro",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_IDS: readonly ThemeId[] = THEMES.map((theme) => theme.id);

export const DEFAULT_THEME: ThemeId = "ghostty";

export const THEME_STORAGE_KEY = "portfolio:theme";

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && (THEME_IDS as readonly string[]).includes(value);
}

export function themeName(id: ThemeId): string {
  return THEMES.find((theme) => theme.id === id)?.name ?? id;
}
