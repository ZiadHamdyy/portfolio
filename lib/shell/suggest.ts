import { complete } from "./complete";

/**
 * The grey text after the cursor. Like zsh-autosuggestions it prefers the
 * newest history line that starts with what was typed. First-time visitors
 * have no history, so it falls back to the first completion.
 *
 * Returns only the part still to be typed, or "" when there is nothing to offer.
 */
export function suggest(input: string, history: string[], cwd: string): string {
  if (input.trim() === "") return "";

  for (let index = history.length - 1; index >= 0; index -= 1) {
    const line = history[index];
    if (line.length > input.length && line.startsWith(input)) {
      return line.slice(input.length);
    }
  }

  const { start, candidates } = complete(input, input.length, cwd);
  const typed = input.slice(start);
  const match = candidates.find(
    (candidate) => candidate.length > typed.length && candidate.startsWith(typed),
  );
  return match ? match.slice(typed.length) : "";
}
