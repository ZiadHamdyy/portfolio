import type { ThemeId } from "../themes";

/**
 * What a command wants on screen. Commands return plain data so they stay
 * testable without a DOM; components/terminal/outputs turns each kind into UI.
 */
export type Output =
  | {
      kind: "text";
      lines: string[];
      tone?: "plain" | "muted" | "error";
      /** When true, `backticked` words become clickable commands. */
      rich?: boolean;
    }
  | { kind: "not-found"; command: string; suggestion?: string }
  | { kind: "notice"; text: string; link?: { label: string; href: string } }
  | { kind: "about" }
  | { kind: "experience"; slug?: string }
  | { kind: "projects"; slug?: string }
  | { kind: "skills" }
  | { kind: "education" }
  | { kind: "certifications" }
  | { kind: "volunteering" }
  | { kind: "contact" }
  | { kind: "help" }
  | { kind: "neofetch"; welcome?: boolean }
  | { kind: "open-usage" }
  | { kind: "themes"; current: ThemeId }
  | { kind: "theme-set"; theme: ThemeId }
  | { kind: "history"; items: HistoryItem[] }
  | { kind: "ls"; groups: LsGroup[]; long: boolean }
  | { kind: "capture" };

export interface HistoryItem {
  index: number;
  line: string;
}

export interface LsEntry {
  name: string;
  type: "dir" | "file";
  mode: string;
  links: number;
  size: number;
}

export interface LsGroup {
  /** Shown as `path:` above the listing when several paths were asked for. */
  title?: string;
  entries: LsEntry[];
}

/** Things the terminal has to do in the browser after a command ran. */
export type Effect =
  | { type: "clear" }
  | { type: "clear-history" }
  | { type: "cd"; path: string }
  | { type: "set-theme"; theme: ThemeId }
  | { type: "open-url"; url: string }
  | { type: "download"; href: string; filename: string };

export interface CommandResult {
  outputs: Output[];
  exitCode: number;
  effects?: Effect[];
}

/** The shell state a command can read. */
export interface ShellEnv {
  /** Absolute path of the current directory. */
  cwd: string;
  /** Where `cd -` goes back to. */
  previousCwd: string | null;
  history: string[];
  theme: ThemeId;
}

export interface CommandContext extends ShellEnv {
  /** The name the command was invoked with (may be an alias). */
  name: string;
  args: string[];
}

export interface CompletionRequest {
  /** Arguments already typed before the word being completed. */
  args: string[];
  /** The partial word under the cursor. */
  current: string;
  cwd: string;
}

export type CommandCategory = "content" | "shell" | "files";

export interface Command {
  name: string;
  aliases?: string[];
  /** One line for `help`. */
  description: string;
  /** Argument hint for `help`, e.g. `[name]`. */
  args?: string;
  category: CommandCategory;
  /** Hidden commands work and highlight as valid, but are not advertised. */
  hidden?: boolean;
  /** What clicking the command in `help` runs. Defaults to the bare name. */
  example?: string;
  complete?: (request: CompletionRequest) => string[];
  run: (context: CommandContext) => CommandResult;
}
