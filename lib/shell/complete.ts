import { completableNames, findCommand } from "../commands/registry";
import { PRECOMMANDS } from "./highlight";
import { tokenize, type Token } from "./tokenize";

export interface Completion {
  /** The part of the input being completed, as [start, end). */
  start: number;
  end: number;
  candidates: string[];
}

/** What can follow the text left of the cursor: command names first, then arguments. */
export function complete(input: string, cursor: number, cwd: string): Completion {
  const before = input.slice(0, cursor);
  const tokens = tokenize(before);
  const last = tokens.at(-1);

  // Is the cursor touching the end of a word, or sitting after a space?
  const inWord = last?.kind === "word" && last.end === before.length;
  const current = inWord ? last.value : "";
  const start = inWord ? last.start : cursor;

  // Only the words of the command being typed matter.
  let words: Token[] = inWord ? tokens.slice(0, -1) : tokens;
  const lastOperator = words.findLastIndex((token) => token.kind === "operator");
  words = words.slice(lastOperator + 1);
  while (words.length > 0 && PRECOMMANDS.has(words[0].value)) words = words.slice(1);

  if (words.length === 0) {
    const typed = current.toLowerCase();
    return {
      start,
      end: cursor,
      candidates: completableNames.filter((name) => name.startsWith(typed)),
    };
  }

  const command = findCommand(words[0].value);
  const candidates =
    command?.complete?.({
      args: words.slice(1).map((token) => token.value),
      current,
      cwd,
    }) ?? [];
  return { start, end: cursor, candidates };
}

function commonPrefix(words: string[]): string {
  let prefix = words[0] ?? "";
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export interface CompletionOutcome {
  value: string;
  cursor: number;
  /** Left to choose from when Tab could not settle on one. */
  choices: string[];
}

/**
 * What pressing Tab does: a single match is filled in, several matches are
 * filled in as far as they agree and then listed.
 */
export function applyCompletion(
  input: string,
  cursor: number,
  cwd: string,
): CompletionOutcome | null {
  const { start, end, candidates } = complete(input, cursor, cwd);
  if (candidates.length === 0) return null;

  const typed = input.slice(start, end);
  const rest = input.slice(end);
  let insert: string;
  let choices: string[] = [];

  if (candidates.length === 1) {
    insert = candidates[0];
    // A finished word gets a space; a directory stays open for the next part.
    if (!insert.endsWith("/") && !rest.startsWith(" ")) insert += " ";
  } else {
    const shared = commonPrefix(candidates);
    insert = shared.length >= typed.length ? shared : typed;
    choices = candidates;
  }

  return {
    value: input.slice(0, start) + insert + rest,
    cursor: start + insert.length,
    choices,
  };
}

/** `experience/sywa-ai.md` is listed as `sywa-ai.md`, the way zsh shows paths. */
export function choiceLabel(choice: string): string {
  return choice.replace(/^.*\/(?=.)/, "");
}
