import { CODES, OTHER_COMMIT, type ChallengeId } from "./code";
import { resolvePath } from "../shell/fs";
import type { Entry } from "../shell/session";
import { tokenize } from "../shell/tokenize";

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
    id: "photograph",
    title: "The photograph",
    summary: "A file on this machine is not linked from the page.",
    steps: [
      { id: "found", label: "Find .capture" },
      { id: "briefing", label: "Read briefing.txt" },
      { id: "shard1", label: "Decode .shard1 with base64" },
      { id: "door1", label: "Enter .portrait" },
      { id: "shard2", label: "Decode shard2 with rot13" },
      { id: "door2", label: "Enter .darkroom" },
      { id: "shard3", label: "Decode shard3 with hex" },
      { id: "file", label: "Enter .negative" },
      { id: "vault", label: "Open the photograph" },
      { id: "signed", label: "Sign the certificate" },
    ],
    solution: [
      "ls -a",
      "cat .capture/briefing.txt",
      "base64 -d .capture/.shard1",
      "cd .capture/vault/.portrait",
      "rot13 shard2",
      "cd .darkroom",
      "hex -d shard3",
      "cd .negative",
      `capture ${CODES.photograph}`,
      "",
    ],
  },
  {
    id: "incident",
    title: "The incident",
    summary: "A refusal on this machine was written down.",
    steps: [
      { id: "briefing", label: "Read briefing.txt" },
      { id: "sudo", label: "Run sudo" },
      { id: "report", label: "Read report.txt" },
      { id: "vim", label: "Run vim" },
      { id: "editor", label: "Read editor.txt" },
      { id: "rm", label: "Run rm" },
      { id: "lock", label: "Read readonly.txt" },
      { id: "npx", label: "Run npx ziad-create-auth" },
      ...finish,
    ],
    solution: [
      "cat .capture/incident/briefing.txt",
      "sudo ls",
      "cat .capture/incident/report.txt",
      "vim",
      "cat .capture/incident/editor.txt",
      "rm .capture/incident/editor.txt",
      "cat .capture/incident/readonly.txt",
      "npx ziad-create-auth",
      `capture ${CODES.incident}`,
      "",
    ],
  },
  {
    id: "branch",
    title: "The other branch",
    summary: "HEAD is not the only commit.",
    steps: [
      { id: "briefing", label: "Read briefing.txt" },
      { id: "log", label: "Run git log" },
      { id: "show", label: "Show notes/other.md" },
      { id: "flag", label: "Show archive:.flag" },
      ...finish,
    ],
    solution: [
      "cat .capture/branch/briefing.txt",
      "git log",
      `git show ${OTHER_COMMIT}:notes/other.md`,
      "git show archive:.flag",
      `capture ${CODES.branch}`,
      "",
    ],
  },
  {
    id: "palette",
    title: "The palette",
    summary: "The code is split across the four themes.",
    steps: [
      { id: "briefing", label: "Read briefing.txt" },
      { id: "ghostty", label: "Switch to ghostty" },
      { id: "tokyo", label: "Switch to tokyo-night" },
      { id: "catppuccin", label: "Switch to catppuccin" },
      { id: "gruvbox", label: "Switch to gruvbox" },
      ...finish,
    ],
    solution: [
      "cat .capture/palette/briefing.txt",
      "theme ghostty",
      "theme tokyo-night",
      "theme catppuccin",
      "theme gruvbox",
      `capture ${CODES.palette}`,
      "",
    ],
  },
  {
    id: "history",
    title: "Planted history",
    summary: "The history command is only this visit.",
    steps: [
      { id: "briefing", label: "Read briefing.txt" },
      { id: "planted", label: "Read ~/.zsh_history" },
      { id: "recovered", label: "Read .zshrc" },
      ...finish,
    ],
    solution: [
      "cat .capture/history/briefing.txt",
      "cat ~/.zsh_history",
      "source .zshrc",
      `capture ${CODES.history}`,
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

function sawFromIncludes(entries: Entry[], commands: string[], fragment: string): boolean {
  return entries.some(
    (entry) =>
      commands.includes(head(entry.input)) &&
      textLines(entry).some((item) => item.includes(fragment)),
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

function opened(entries: Entry[], code: string): boolean {
  return entries.some((entry) => {
    if (failed(entry)) return false;
    const words = tokenize(entry.input).filter((token) => token.kind === "word");
    if (words[0]?.value.toLowerCase() !== "capture") return false;
    const given = words
      .slice(1)
      .map((token) => token.value)
      .join(" ")
      .trim()
      .toLowerCase();
    return given === code;
  });
}

function solved(entries: Entry[], code: string, signed: boolean): { vault: boolean; signed: boolean } {
  const vault = opened(entries, code);
  return { vault, signed: signed && vault };
}

function photographDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  const found = entries.some(
    (entry) =>
      listed(entry, ".capture") ||
      entry.cwd.includes("/.capture") ||
      (!failed(entry) && entry.input.includes(".capture")),
  );

  return {
    found,
    briefing: sawLine(entries, "CAPTURE THE FLAG"),
    shard1: printed(entries, "base64", ".portrait"),
    door1: entries.some((entry) => entered(entry, ".portrait")),
    shard2: printed(entries, "rot13", ".darkroom"),
    door2: entries.some((entry) => entered(entry, ".darkroom")),
    shard3: printed(entries, "hex", ".negative"),
    file: entries.some((entry) => entered(entry, ".negative")),
    ...solved(entries, CODES.photograph, signed),
  };
}

function incidentDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    briefing: sawLine(entries, "THE INCIDENT"),
    sudo: sawFromIncludes(entries, ["sudo"], "not in the sudoers file"),
    report: sawLine(entries, "THE REPORT"),
    vim: sawFromIncludes(entries, ["vim", "vi", "nvim"], "Opening an editor"),
    editor: sawLine(entries, "THE EDITOR"),
    rm: sawFromIncludes(entries, ["rm"], "Read-only file system"),
    lock: sawLine(entries, "THE LOCK"),
    npx: sawFromIncludes(entries, ["npx"], "A browser tab cannot run Node"),
    ...solved(entries, CODES.incident, signed),
  };
}

function branchDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    briefing: sawLine(entries, "THE OTHER BRANCH"),
    log: sawFromIncludes(entries, ["git"], "(HEAD -> main)"),
    show: sawFrom(entries, ["git"], "The other branch is named archive."),
    flag: sawFrom(entries, ["git"], CODES.branch),
    ...solved(entries, CODES.branch, signed),
  };
}

function switched(entries: Entry[], theme: string): boolean {
  return entries.some(
    (entry) =>
      head(entry.input) === "theme" &&
      entry.outputs.some((output) => output.kind === "theme-set" && output.theme === theme),
  );
}

function paletteDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    briefing: sawLine(entries, "THE PALETTE"),
    ghostty: switched(entries, "ghostty"),
    tokyo: switched(entries, "tokyo-night"),
    catppuccin: switched(entries, "catppuccin"),
    gruvbox: switched(entries, "gruvbox"),
    ...solved(entries, CODES.palette, signed),
  };
}

function historyDone(entries: Entry[], signed: boolean): Record<string, boolean> {
  return {
    briefing: sawLine(entries, "PLANTED HISTORY"),
    planted: sawLine(entries, "source .zshrc"),
    recovered: sawFrom(entries, ["source", "cat"], CODES.history),
    ...solved(entries, CODES.history, signed),
  };
}

const doneFor: Record<string, (entries: Entry[], signed: boolean) => Record<string, boolean>> = {
  photograph: photographDone,
  incident: incidentDone,
  branch: branchDone,
  palette: paletteDone,
  history: historyDone,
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
