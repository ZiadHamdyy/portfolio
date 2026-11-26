import { isThemeId, THEME_IDS } from "../themes";
import { errorText, fail, ok } from "./result";
import type { Command } from "./types";

export const shellCommands: Command[] = [
  {
    name: "help",
    description: "show this list",
    category: "shell",
    run: () => ok({ kind: "help" }),
  },
  {
    name: "theme",
    args: "[name]",
    description: "list color themes, or switch to one",
    category: "shell",
    complete: ({ args, current }) =>
      args.length === 0
        ? THEME_IDS.filter((id) => id.startsWith(current.toLowerCase()))
        : [],
    run: ({ args, theme }) => {
      if (args.length === 0) return ok({ kind: "themes", current: theme });

      const wanted = args[0].toLowerCase();
      if (!isThemeId(wanted)) {
        return {
          exitCode: 1,
          outputs: [
            errorText(`theme: unknown theme: ${args[0]}`),
            { kind: "themes", current: theme },
          ],
        };
      }
      return {
        exitCode: 0,
        outputs: [{ kind: "theme-set", theme: wanted }],
        effects: [{ type: "set-theme", theme: wanted }],
      };
    },
  },
  {
    name: "neofetch",
    description: "the summary card from the welcome screen",
    category: "shell",
    run: () => ok({ kind: "neofetch" }),
  },
  {
    name: "history",
    args: "[-c]",
    description: "commands you have run (-c forgets them)",
    category: "shell",
    run: ({ args, history }) => {
      if (args[0] === "-c") {
        return { exitCode: 0, outputs: [], effects: [{ type: "clear-history" }] };
      }
      if (args.length > 0) return fail(`history: unknown option: ${args[0]}`);
      if (history.length === 0) return ok();
      return ok({
        kind: "history",
        items: history.map((line, index) => ({ index: index + 1, line })),
      });
    },
  },
  {
    name: "clear",
    description: "clear the screen (ctrl+l)",
    category: "shell",
    run: () => ({ exitCode: 0, outputs: [], effects: [{ type: "clear" }] }),
  },
];
