import { errorText, fail, ok } from "./result";
import type { Command, CommandResult } from "./types";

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
  {
    name: "exit",
    aliases: ["logout", ":q"],
    description: "leave the shell",
    category: "shell",
    hidden: true,
    run: () =>
      ok({
        kind: "text",
        lines: ["The tab stays open. Closing it is the window's job, up in the corner."],
      }),
  },
  {
    name: "ssh",
    args: "[user@]host",
    description: "connect to another machine",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      if (args.length === 0) return fail("usage: ssh [user@]host");
      const target = args[0].toLowerCase();
      const host = target.replace(/^.*@/, "").replace(/:.*/, "");
      if (host === "github" || host === "github.com" || host.endsWith(".github.com")) {
        return {
          exitCode: 1,
          outputs: [
            errorText("ssh: port 22 is the browser."),
            { kind: "text", tone: "muted", rich: true, lines: ["try `open github`"] },
          ],
        };
      }
      return {
        exitCode: 1,
        outputs: [
          errorText("ssh: this machine has one user and no network."),
          {
            kind: "text",
            tone: "muted",
            lines: ["The host on the welcome card is the page you are on."],
          },
        ],
      };
    },
  },
  {
    name: "docker",
    args: "<command>",
    description: "talk to a container daemon",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      if (args.length === 0) return fail("usage: docker <command>");
      if (args[0] === "ps") {
        return ok(
          { kind: "text", lines: ["CONTAINER ID   IMAGE   STATUS   NAMES", ""] },
          { kind: "text", tone: "muted", lines: ["The only thing running is this tab."] },
        );
      }
      if (args[0] === "compose") {
        return {
          exitCode: 1,
          outputs: [
            errorText("docker: this page is static."),
            { kind: "text", tone: "muted", lines: ["There is no compose file."] },
          ],
        };
      }
      return fail("docker: this shell has no daemon.");
    },
  },
  {
    name: "curl",
    args: "<url>",
    description: "fetch a url",
    category: "shell",
    hidden: true,
    run: ({ args }) => {
      const target = args[0];
      if (!target) return fail("usage: curl <url>");
      const normalized = target.toLowerCase();
      if (normalized.includes("github.com")) {
        return {
          exitCode: 1,
          outputs: [
            errorText("curl: outbound HTTP is blocked in this tab."),
            { kind: "text", tone: "muted", rich: true, lines: ["try `open github`"] },
          ],
        };
      }
      return {
        exitCode: 1,
        outputs: [
          errorText("curl: outbound HTTP is blocked in this tab."),
          { kind: "text", tone: "muted", lines: ["This shell cannot reach external URLs."] },
        ],
      };
    },
  },
];

/**
 * Replies for `git` subcommands that are not part of a challenge.
 * `git log` and `git show` stay with the branch challenge.
 */
export function gitEasterEgg(args: string[]): CommandResult | null {
  if (args[0] === "status") {
    return ok({
      kind: "text",
      lines: ["On branch main", "nothing to commit, working tree clean"],
    });
  }
  if (args[0] === "commit") {
    return {
      exitCode: 1,
      outputs: [
        errorText("fatal: the working tree is read-only"),
        {
          kind: "text",
          tone: "muted",
          lines: ["Everything here is static, so nothing was committed."],
        },
      ],
    };
  }
  if (args[0] === "push") {
    return {
      exitCode: 1,
      outputs: [errorText("Everything is already public. You are looking at it.")],
    };
  }
  return null;
}
