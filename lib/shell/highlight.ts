import { findCommand } from "../commands/registry";
import { stat } from "./fs";
import { tokenize } from "./tokenize";

/**
 * The zsh-syntax-highlighting styles that are set in the real shell:
 * commands green, unknown words bold red, precommands and directories you can
 * auto-cd into green underlined, existing paths underlined, quotes yellow.
 */
export type HighlightStyle =
  | "plain"
  | "command"
  | "unknown"
  | "precommand"
  | "autodir"
  | "path"
  | "string";

export interface HighlightSpan {
  start: number;
  end: number;
  style: HighlightStyle;
}

// Words that take another command after them.
export const PRECOMMANDS = new Set(["sudo"]);

/** Colors a command line. The spans cover the whole input, in order. */
export function highlight(input: string, cwd: string): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  const push = (start: number, end: number, style: HighlightStyle) => {
    if (end > start) spans.push({ start, end, style });
  };

  let position = 0;
  let expectCommand = true;

  for (const token of tokenize(input)) {
    push(position, token.start, "plain");
    position = token.end;

    if (token.kind === "operator") {
      push(token.start, token.end, "plain");
      expectCommand = true;
      continue;
    }

    if (expectCommand) {
      if (PRECOMMANDS.has(token.value)) {
        push(token.start, token.end, "precommand");
        continue;
      }
      expectCommand = false;
      const style: HighlightStyle = findCommand(token.value)
        ? "command"
        : token.value !== "" && stat(cwd, token.value)?.type === "dir"
          ? "autodir"
          : "unknown";
      push(token.start, token.end, style);
      continue;
    }

    const base: HighlightStyle =
      token.value !== "" && stat(cwd, token.value) ? "path" : "plain";
    let cursor = token.start;
    for (const [quoteStart, quoteEnd] of token.quoted) {
      push(cursor, quoteStart, base);
      push(quoteStart, quoteEnd, "string");
      cursor = quoteEnd;
    }
    push(cursor, token.end, base);
  }

  push(position, input.length, "plain");
  return spans;
}
