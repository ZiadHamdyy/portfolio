import { themeName, THEMES, type ThemeId } from "@/lib/themes";
import { Cmd } from "./parts";

const SWATCH_COLORS = ["red", "green", "yellow", "blue", "magenta", "cyan"];

/**
 * A strip of a theme's colors. Setting data-theme on the strip itself scopes
 * that palette's CSS variables to it, whatever theme the page is using.
 */
function Swatches({ theme }: { theme: ThemeId }) {
  return (
    <span
      data-theme={theme}
      className="inline-flex overflow-hidden rounded-[4px] border border-line align-middle"
      aria-hidden="true"
    >
      <span className="h-[1em] w-[2ch]" style={{ background: "var(--term-bg)" }} />
      {SWATCH_COLORS.map((color) => (
        <span
          key={color}
          className="h-[1em] w-[2ch]"
          style={{ background: `var(--ansi-${color})` }}
        />
      ))}
    </span>
  );
}

/** `theme` with no argument: the choices, with the active one starred like `git branch`. */
export function ThemeList({ current }: { current: ThemeId }) {
  return (
    <div className="reveal pt-[0.2em]">
      <ul className="space-y-[0.3em]">
        {THEMES.map((theme) => {
          const active = theme.id === current;
          return (
            <li
              key={theme.id}
              className="grid grid-cols-[14ch_1fr] items-center gap-x-[2ch] md:grid-cols-[14ch_auto_1fr]"
            >
              <span>
                <span className="whitespace-pre text-ansi-green" aria-hidden="true">
                  {active ? "* " : "  "}
                </span>
                <Cmd command={`theme ${theme.id}`}>{theme.id}</Cmd>
              </span>
              <span className="leading-none">
                <Swatches theme={theme.id} />
              </span>
              <span className="col-span-2 pl-[2ch] text-muted md:col-span-1 md:pl-0">
                {theme.name}, {theme.description}
                {active && " (active)"}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-[0.7em] text-muted">usage: theme &lt;name&gt;</p>
    </div>
  );
}

export function ThemeSet({ theme }: { theme: ThemeId }) {
  return (
    <p className="reveal flex flex-wrap items-center gap-x-[2ch]">
      <span>
        Theme set to <span className="font-bold text-fg">{themeName(theme)}</span>. It
        will be remembered on this device.
      </span>
      <Swatches theme={theme} />
    </p>
  );
}
