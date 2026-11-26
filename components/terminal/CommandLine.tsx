import type { ReactNode } from "react";
import { highlight, type HighlightStyle } from "@/lib/shell/highlight";

const STYLE_CLASS: Record<HighlightStyle, string | undefined> = {
  plain: undefined,
  command: "hl-command",
  unknown: "hl-unknown",
  precommand: "hl-precommand",
  autodir: "hl-autodir",
  path: "hl-path",
  string: "hl-string",
};

/** `blink` while focused, `hollow` when focus is elsewhere, `solid` while the site types. */
export type CursorState = "blink" | "hollow" | "solid";

interface CursorProps {
  index: number;
  state: CursorState;
}

/**
 * A command line with zsh-style syntax highlighting. With `cursor` it also
 * draws the block cursor and, when the cursor is at the end, the grey
 * autosuggestion after it.
 */
export function CommandLine({
  value,
  cwd,
  cursor,
  suggestion = "",
}: {
  value: string;
  cwd: string;
  cursor?: CursorProps;
  suggestion?: string;
}) {
  const nodes: ReactNode[] = [];

  // Remounting the cursor on every edit restarts its blink, like a real terminal.
  const block = (char: string) =>
    cursor && (
      <span
        key={`${cursor.index}:${value.length}`}
        className="cursor-block"
        data-state={cursor.state}
      >
        {char}
      </span>
    );

  for (const span of highlight(value, cwd)) {
    const className = STYLE_CLASS[span.style];
    const holdsCursor = cursor && cursor.index >= span.start && cursor.index < span.end;

    if (holdsCursor) {
      nodes.push(
        <span key={span.start} className={className}>
          {value.slice(span.start, cursor.index)}
          {block(value[cursor.index])}
          {value.slice(cursor.index + 1, span.end)}
        </span>,
      );
    } else {
      nodes.push(
        <span key={span.start} className={className}>
          {value.slice(span.start, span.end)}
        </span>,
      );
    }
  }

  if (cursor && cursor.index >= value.length) {
    nodes.push(
      <span key="tail" className="hl-ghost">
        {/* A non-breaking space keeps an empty cursor cell from collapsing. */}
        {block(suggestion[0] ?? "\u00a0")}
        {suggestion.slice(1)}
      </span>,
    );
  }

  return <>{nodes}</>;
}
