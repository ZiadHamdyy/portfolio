import type { CommandResult, Output } from "../commands/types";
import { REPO } from "./fs";
import { pushHistory } from "./history";

/** One finished command: the prompt it was typed at, the line, and what it printed. */
export interface Entry {
  id: number;
  cwd: string;
  /** Exit status of the command before it, which decides if the prompt shows the red cross. */
  status: number;
  input: string;
  outputs: Output[];
}

export interface SessionState {
  /** What is on screen. `clear` empties this and leaves the challenge alone. */
  entries: Entry[];
  /** Commands that count for each challenge. `clear` does not touch these. */
  trails: Record<string, Entry[]>;
  nextId: number;
  cwd: string;
  previousCwd: string | null;
  lastExit: number;
  history: string[];
}

export type SessionAction =
  | {
      type: "commit";
      input: string;
      result: CommandResult;
      /** False for commands the site runs on its own, which should not enter history. */
      record?: boolean;
      /** The challenge this command belongs to. Other challenges do not see it. */
      challengeId?: string | null;
    }
  | { type: "interrupt"; input: string }
  | { type: "clear" }
  | { type: "reset-challenge"; id: string }
  | { type: "restore-challenge"; trails: Record<string, Entry[]> };

// Enough scrollback for a long visit without letting the page grow forever.
const MAX_ENTRIES = 150;

// What zsh reports after Ctrl+C: 128 + SIGINT.
const EXIT_INTERRUPTED = 130;

export function createSession(history: string[] = []): SessionState {
  return {
    entries: [],
    trails: {},
    nextId: 1,
    cwd: REPO,
    previousCwd: null,
    lastExit: 0,
    history,
  };
}

function remember(entries: Entry[], entry: Entry): Entry[] {
  return [...entries, entry].slice(-MAX_ENTRIES);
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "clear":
      return { ...state, entries: [], nextId: state.nextId + 1 };

    case "reset-challenge":
      return {
        ...state,
        trails: { ...state.trails, [action.id]: [] },
        cwd: REPO,
        previousCwd: null,
      };

    case "restore-challenge":
      return { ...state, trails: action.trails };

    case "interrupt": {
      const entry: Entry = {
        id: state.nextId,
        cwd: state.cwd,
        status: state.lastExit,
        input: action.input,
        outputs: [],
      };
      return {
        ...state,
        entries: remember(state.entries, entry),
        nextId: state.nextId + 1,
        lastExit: EXIT_INTERRUPTED,
      };
    }

    case "commit": {
      const { input, result } = action;
      const blank = input.trim() === "";

      let { cwd, previousCwd } = state;
      let history = action.record === false ? state.history : pushHistory(state.history, input);
      let cleared = false;

      for (const effect of result.effects ?? []) {
        if (effect.type === "cd") {
          previousCwd = cwd;
          cwd = effect.path;
        } else if (effect.type === "clear") {
          cleared = true;
        } else if (effect.type === "clear-history") {
          history = [];
        }
      }

      const entry: Entry = {
        id: state.nextId,
        cwd: state.cwd,
        status: state.lastExit,
        input,
        outputs: result.outputs,
      };

      const challengeId = action.record === false ? undefined : action.challengeId;
      const trails = !challengeId
        ? state.trails
        : {
              ...state.trails,
              [challengeId]: remember(state.trails[challengeId] ?? [], entry),
            };

      return {
        entries: cleared ? [] : remember(state.entries, entry),
        trails,
        nextId: state.nextId + 1,
        cwd,
        previousCwd,
        // An empty line leaves `$?` alone, so a red cross stays until a command succeeds.
        lastExit: blank ? state.lastExit : result.exitCode,
        history,
      };
    }
  }
}
