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

export interface CompletionMenu {
  /** Line text before the token being completed. Stays put while cycling. */
  before: string;
  /** Line text after that token. Stays put while cycling. */
  rest: string;
  candidates: string[];
  /**
   * Which candidate is on the line. `-1` means the list is open and the
   * original text (plus any shared prefix) is still there.
   */
  index: number;
}

export interface CompletionOutcome {
  value: string;
  cursor: number;
  /** Left to choose from when Tab could not settle on one. */
  choices: string[];
  /** Index into `choices`, or `-1` when the line is not one of them yet. */
  selected: number;
  /** Set while Tab and Shift+Tab can still move through `choices`. */
  menu: CompletionMenu | null;
}

/** A finished word gets a space; a directory stays open for the next part. */
function insertedForm(candidate: string, rest: string): string {
  if (!candidate.endsWith("/") && !rest.startsWith(" ")) return `${candidate} `;
  return candidate;
}

function listed(
  before: string,
  shown: string,
  rest: string,
  candidates: string[],
): CompletionOutcome {
  return {
    value: before + shown + rest,
    cursor: before.length + shown.length,
    choices: candidates,
    selected: -1,
    menu: { before, rest, candidates, index: -1 },
  };
}

function chosen(menu: CompletionMenu): CompletionOutcome {
  const insert = insertedForm(menu.candidates[menu.index], menu.rest);
  return {
    value: menu.before + insert + menu.rest,
    cursor: menu.before.length + insert.length,
    choices: menu.candidates,
    selected: menu.index,
    menu,
  };
}

/** Move through an open list. The first step leaves the original text for a match. */
function step(menu: CompletionMenu, direction: 1 | -1): CompletionOutcome {
  const count = menu.candidates.length;
  const index =
    menu.index < 0
      ? direction === 1
        ? 0
        : count - 1
      : (menu.index + direction + count) % count;
  return chosen({ ...menu, index });
}

/**
 * What Tab does, in the same order as zsh.
 *
 * One match is filled in. Several matches are filled in as far as they agree
 * and listed; the next Tab walks forward through them and Shift+Tab walks
 * backward. Pass the `menu` from the previous press so the walk continues
 * instead of completing whatever the last match happened to be.
 */
export function applyCompletion(
  input: string,
  cursor: number,
  cwd: string,
  direction: 1 | -1 = 1,
  menu: CompletionMenu | null = null,
): CompletionOutcome | null {
  if (menu && menu.candidates.length > 1) return step(menu, direction);

  const { start, end, candidates } = complete(input, cursor, cwd);
  if (candidates.length === 0) return null;

  const before = input.slice(0, start);
  const typed = input.slice(start, end);
  const rest = input.slice(end);

  if (candidates.length === 1) {
    const insert = insertedForm(candidates[0], rest);
    return {
      value: before + insert + rest,
      cursor: before.length + insert.length,
      choices: [],
      selected: -1,
      menu: null,
    };
  }

  // Shift+Tab is reverse-menu-complete: it starts at the last match.
  if (direction === -1) return chosen({ before, rest, candidates, index: candidates.length - 1 });

  const shared = commonPrefix(candidates);
  const shown = shared.length > typed.length ? shared : typed;
  return listed(before, shown, rest, candidates);
}

/** `experience/sywa-ai.md` is listed as `sywa-ai.md`, the way zsh shows paths. */
export function choiceLabel(choice: string): string {
  return choice.replace(/^.*\/(?=.)/, "");
}
