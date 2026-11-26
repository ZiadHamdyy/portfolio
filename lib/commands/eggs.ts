import { errorText, fail } from "./result";
import type { Command } from "./types";

/** Not listed in `help`. Found by people who type what they would in a real shell. */
export const easterEggs: Command[] = [
  {
    name: "sudo",
    description: "run a command as root",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      if (args.length === 0) return fail("usage: sudo <command>");
      return {
        exitCode: 1,
        outputs: [
          errorText("visitor is not in the sudoers file. This incident will be reported."),
          { kind: "text", tone: "muted", lines: ["(It will not. But nice try.)"] },
        ],
      };
    },
  },
  {
    name: "vim",
    aliases: ["vi", "nvim"],
    description: "edit a file",
    category: "shell",
    hidden: true,
    run: () => ({
      exitCode: 0,
      outputs: [
        {
          kind: "text",
          rich: true,
          lines: [
            "Opening an editor inside a browser tab felt like a trap: you would never find the way out. `help` is safer.",
          ],
        },
      ],
    }),
  },
  {
    name: "rm",
    description: "remove files",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      const target = args.find((arg) => !arg.startsWith("-"));
      if (!target) return fail("usage: rm [-rf] file ...");
      return {
        exitCode: 1,
        outputs: [
          errorText(`rm: ${target}: Read-only file system`),
          {
            kind: "text",
            tone: "muted",
            lines: ["Everything here is static, so nothing was harmed."],
          },
        ],
      };
    },
  },
  {
    name: "npx",
    description: "run a package",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      if (args[0] !== "ziad-create-auth") {
        return fail(
          args.length === 0
            ? "usage: npx ziad-create-auth"
            : `npx: the only package this shell knows is ziad-create-auth, not ${args[0]}`,
        );
      }
      return {
        exitCode: 0,
        outputs: [
          {
            kind: "text",
            rich: true,
            lines: [
              "A browser tab cannot run Node, but on a real machine that one command adds authentication to a Node.js + Express.js project:",
              "",
              "+ Email & Password (access/refresh tokens + email verification)",
              "+ OAuth via Passport.js (Google, GitHub, Facebook)",
              "",
              "More in `projects create-auth`.",
            ],
          },
        ],
      };
    },
  },
];
