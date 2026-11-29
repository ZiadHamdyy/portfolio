import { CODES, type ChallengeId } from "./code";
import { resolvePath } from "../shell/fs";
import type { Entry } from "../shell/session";

export interface ChallengeStep {
  id: string;
  label: string;
}

export interface Challenge {
  id: ChallengeId;
  title: string;
  /** Shown on the challenge list. It does not contain the code. */
  summary: string;
  steps: ChallengeStep[];
  /**
   * The command that completes each step, in the same order.
   * Blank when the step is signing the certificate.
   */
  solution: string[];
}

const finish: ChallengeStep[] = [
  { id: "vault", label: "Open the vault" },
  { id: "signed", label: "Sign the certificate" },
];

/**
 * Challenges the Dock app can start. A new challenge is another entry here;
 * the window already renders the list.
 */
export const challenges: Challenge[] = [
  {
    id: "photo",
    title: "Get my photo",
    summary: "A file on this machine is not linked from the page.",
    steps: [
      { id: "found", label: "Find .capture" },
      { id: "enter", label: "Enter photo" },
      { id: "briefing", label: "Read briefing.txt" },
      { id: "shard1", label: "Decode .shard1" },
      { id: "door1", label: "Enter .portrait" },
      { id: "shard2", label: "Decode shard2" },
      { id: "door2", label: "Enter .darkroom" },
      { id: "shard3", label: "Decode shard3" },
      { id: "file", label: "Enter .negative" },
      { id: "vault", label: "Capture the photo" },
      { id: "signed", label: "Sign the certificate" },
    ],
    solution: [
      "ls -a",
      "cd .capture/photo",
      "cat briefing.txt",
      "base64 -d .shard1",
      "cd .capture/photo/.portrait",
      "rot13 shard2",
      "cd .darkroom",
      "hex -d shard3",
      "cd .negative",
      `capture ${CODES.photo}`,
      "",
    ],
  },
  {
    id: "number",
    title: "Reveal my second private number",
    summary: "Decode shards to recover my second private number.",
    steps: [
      { id: "found", label: "Find .capture" },
      { id: "enter", label: "Enter number" },
      { id: "briefing", label: "Read briefing.txt" },
      { id: "prefix", label: "Decode prefix.hex" },
      { id: "middle", label: "Decode middle.b64" },
      { id: "suffix", label: "Read suffix.txt" },
      { id: "vault", label: "Capture the number" },
      { id: "signed", label: "Sign the certificate" },
    ],
    solution: [
      "ls -a",
      "cd .capture/number",
      "cat briefing.txt",
      "hex -d prefix.hex",
      "base64 -d middle.b64",
      "cat suffix.txt",
      `capture ${CODES.number}`,
      "",
    ],
  },
  {
    id: "terminal",
    title: "Get my terminal styles",
    summary: "Recover the repo URL for my terminal setup.",
    steps: [
      { id: "found", label: "Find .capture" },
      { id: "enter", label: "Enter terminal" },
      { id: "briefing", label: "Read briefing.txt" },
      { id: "protocol", label: "Decode protocol.hex" },
      { id: "owner", label: "Decode owner.b64" },
      { id: "repo", label: "Decode repo.r13" },
      { id: "vault", label: "Capture terminal styles repo" },
      { id: "signed", label: "Sign the certificate" },
    ],
    solution: [
      "ls -a",
      "cd .capture/terminal",
      "cat briefing.txt",
      "hex -d protocol.hex",
      "base64 -d owner.b64",
      "rot13 repo.r13",
      `capture ${CODES.terminal}`,
      "",
    ],
  },
  {
    id: "nvim",
    title: "Get my Neovim config and styles",
    summary: "Recover the repo URL for my Neovim setup.",
    steps: [
      { id: "found", label: "Find .capture" },
      { id: "enter", label: "Enter nvim" },
      { id: "briefing", label: "Read briefing.txt" },
      { id: "styles", label: "Read styles.txt" },
      { id: "host", label: "Decode host.b64" },
      { id: "repo", label: "Decode repo.r13" },
      { id: "vault", label: "Capture Neovim config repo" },
      { id: "signed", label: "Sign the certificate" },
    ],
    solution: [
      "ls -a",
      "cd .capture/nvim",
      "cat briefing.txt",
      "cat styles.txt",
      "base64 -d host.b64",
      "rot13 repo.r13",
      `capture ${CODES.nvim}`,
      "",
    ],
  },
];

export interface StepProgress extends ChallengeStep {
  done: boolean;
}

function head(input: string): string {
  return input.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
}

function failed(entry: Entry): boolean {
  return entry.outputs.some(
    (output) =>
      output.kind === "not-found" || (output.kind === "text" && output.tone === "error"),
  );
}

function textLines(entry: Entry): string[] {
  return entry.outputs.flatMap((output) => (output.kind === "text" ? output.lines : []));
}

function sawLine(entries: Entry[], line: string): boolean {
  return entries.some((entry) => textLines(entry).some((item) => item.trim() === line));
}

function sawFrom(entries: Entry[], commands: string[], line: string): boolean {
  return entries.some(
    (entry) =>
      commands.includes(head(entry.input)) &&
      textLines(entry).some((item) => item.trim() === line),
  );
}

function listed(entry: Entry, name: string): boolean {
  return entry.outputs.some(
    (output) =>
      output.kind === "ls" &&
      output.groups.some((group) => group.entries.some((item) => item.name === name)),
  );
}

/** A `cd`, or a bare directory name, that landed inside `segment`. */
function entered(entry: Entry, segment: string): boolean {
  if (entry.cwd.includes(`/${segment}`)) return true;
  if (failed(entry)) return false;

  const tokens = entry.input.trim().split(/\s+/);
  const command = tokens[0]?.toLowerCase();
  const target = command === "cd" ? tokens[1] : tokens.length === 1 ? tokens[0] : undefined;
  if (!target || target === "-" || target.startsWith("-")) return false;

  return resolvePath(entry.cwd, target).includes(`/${segment}`);
}

function printed(entries: Entry[], command: string, line: string): boolean {
  return sawFrom(entries, [command], line);
}

function ranOnFile(entries: Entry[], command: string, fragment: string): boolean {
  return entries.some(
    (entry) => head(entry.input) === command && entry.input.includes(fragment) && !failed(entry),
  );
}

function opened(entries: Entry[], code: string): boolean {
  return entries.some((entry) => {
    if (failed(entry)) return false;
    const match = entry.input.trim().match(/^capture\s+(.+)$/i);
    if (!match) return false;
    const given = match[1].trim().toLowerCase();
    return given === code;
  });
}

function solved(entries: Entry[], code: string, signed: boolean): { vault: boolean; signed: boolean } {
  const vault = opened(entries, code);
  return { vault, signed: signed && vault };
}

function photoDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  const found = foundCapture(entries);

  return {
    found,
    enter: entries.some((entry) => entered(entry, "photo")),
    briefing: sawLine(entries, "CAPTURE THE FLAG"),
    shard1: printed(entries, "base64", ".portrait"),
    door1: entries.some((entry) => entered(entry, ".portrait")),
    shard2: printed(entries, "rot13", ".darkroom"),
    door2: entries.some((entry) => entered(entry, ".darkroom")),
    shard3: printed(entries, "hex", ".negative"),
    file: entries.some((entry) => entered(entry, ".negative")),
    ...solved(entries, CODES.photo, signed),
  };
}

function foundCapture(entries: Entry[]): boolean {
  const found = entries.some(
    (entry) =>
      listed(entry, ".capture") ||
      entry.cwd.includes("/.capture") ||
      (!failed(entry) && entry.input.includes(".capture")),
  );
  return found;
}

function terminalDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    found: foundCapture(entries),
    enter: entries.some((entry) => entered(entry, "terminal")),
    briefing: sawLine(entries, "GET MY TERMINAL STYLES"),
    protocol: ranOnFile(entries, "hex", "protocol.hex"),
    owner: ranOnFile(entries, "base64", "owner.b64"),
    repo: ranOnFile(entries, "rot13", "repo.r13"),
    ...solved(entries, CODES.terminal, signed),
  };
}

function numberDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    found: foundCapture(entries),
    enter: entries.some((entry) => entered(entry, "number")),
    briefing: sawLine(entries, "MY SECOND PRIVATE NUMBER"),
    prefix: ranOnFile(entries, "hex", "prefix.hex"),
    middle: ranOnFile(entries, "base64", "middle.b64"),
    suffix: ranOnFile(entries, "cat", "suffix.txt"),
    ...solved(entries, CODES.number, signed),
  };
}

function nvimDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    found: foundCapture(entries),
    enter: entries.some((entry) => entered(entry, "nvim")),
    briefing: sawLine(entries, "GET MY NEOVIM CONFIG AND STYLES"),
    styles: sawLine(entries, "My Neovim style snapshot:"),
    host: printed(entries, "base64", "https://github.com/ziadhamdyy"),
    repo: printed(entries, "rot13", "nvim"),
    ...solved(entries, CODES.nvim, signed),
  };
}

const doneFor: Record<string, (entries: Entry[], signed: boolean) => Record<string, boolean>> = {
  photo: photoDone,
  number: numberDone,
  terminal: terminalDone,
  nvim: nvimDone,
};

/** Which steps of a challenge the session has actually completed. */
export function challengeProgress(
  challengeId: string,
  entries: Entry[],
  signed: boolean,
): StepProgress[] {
  const challenge = challenges.find((item) => item.id === challengeId);
  if (!challenge) return [];
  const done = doneFor[challengeId]?.(entries, signed) ?? {};
  return challenge.steps.map((step) => ({ ...step, done: done[step.id] ?? false }));
}
