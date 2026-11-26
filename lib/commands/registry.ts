import { captureCommands } from "../capture/commands";
import { contentCommands } from "./content";
import { easterEggs } from "./eggs";
import { fileCommands } from "./files";
import { shellCommands } from "./shell";
import type { Command, CommandCategory } from "./types";

/**
 * Every command the shell knows. The order matters: it is the order `help`
 * prints and the order suggestions prefer, so content comes first.
 */
export const commands: Command[] = [
  ...contentCommands,
  ...shellCommands,
  ...fileCommands,
  ...easterEggs,
  ...captureCommands,
];

const byName = new Map<string, Command>();
for (const command of commands) {
  for (const name of [command.name, ...(command.aliases ?? [])]) {
    if (byName.has(name)) throw new Error(`Duplicate command name: ${name}`);
    byName.set(name, command);
  }
}

/** Looks a command up by name or alias. Case is forgiven, as phones love to capitalize. */
export function findCommand(name: string): Command | undefined {
  return byName.get(name) ?? byName.get(name.toLowerCase());
}

export const visibleCommands: Command[] = commands.filter((command) => !command.hidden);

/** Names offered by tab completion and suggestions: commands first, then aliases. */
export const completableNames: string[] = [
  ...visibleCommands.map((command) => command.name),
  ...visibleCommands.flatMap((command) => command.aliases ?? []),
];

export const CATEGORY_LABELS: Record<CommandCategory, string> = {
  content: "about me",
  shell: "this shell",
  files: "files",
};

export function commandsIn(category: CommandCategory): Command[] {
  return visibleCommands.filter((command) => command.category === category);
}
