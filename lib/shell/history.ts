export const HISTORY_STORAGE_KEY = "portfolio:history";
export const HISTORY_LIMIT = 200;

/**
 * Adds a line the way the real shell is configured to: a repeat of the last
 * command is not stored twice, and a line that starts with a space is not
 * stored at all (oh-my-zsh sets HIST_IGNORE_DUPS and HIST_IGNORE_SPACE).
 */
export function pushHistory(history: string[], line: string): string[] {
  if (line.trim() === "" || line.startsWith(" ")) return history;
  const entry = line.trimEnd();
  if (history.at(-1) === entry) return history;
  return [...history, entry].slice(-HISTORY_LIMIT);
}

/**
 * Up and Down as oh-my-zsh binds them: step to the nearest history line that
 * starts with `prefix`. `from` is the line currently shown, or
 * `history.length` when the visitor has not started walking yet.
 */
export function searchHistory(
  history: string[],
  prefix: string,
  from: number,
  direction: -1 | 1,
): number | null {
  for (let index = from + direction; index >= 0 && index < history.length; index += direction) {
    if (history[index].startsWith(prefix)) return index;
  }
  return null;
}

/** Reads saved history, tolerating anything that is not a list of strings. */
export function parseHistory(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .slice(-HISTORY_LIMIT);
  } catch {
    return [];
  }
}
