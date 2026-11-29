import { challengeForCode, decodeBase64, decodeHex, rot13 } from "./code";
import { gitEasterEgg } from "../commands/eggs";
import { errorText, fail, ok } from "../commands/result";
import type { Command, CommandResult } from "../commands/types";
import { isInsideRepo, lookup, resolvePath, type FsFile } from "../shell/fs";

function fileText(cwd: string, arg: string | undefined, usage: string): CommandResult | string {
  if (!arg) return fail(usage);
  const node = lookup(resolvePath(cwd, arg));
  if (!node) return fail(`${usage.split(" ")[0]}: ${arg}: No such file or directory`);
  if (node.type !== "file") return fail(`${usage.split(" ")[0]}: ${arg}: Is a directory`);
  const text = (node as FsFile).outputs
    .flatMap((output) => (output.kind === "text" ? output.lines : []))
    .join("\n")
    .trim();
  return text;
}

function isFailure(value: CommandResult | string): value is CommandResult {
  return typeof value !== "string";
}

const OTHER_NOTE = [
  "The other branch is named archive.",
  "This file is not in the work tree.",
  "",
  "  git show archive:.flag",
];
const OTHER_COMMIT = "91ab340";
const OTHER_FLAG = "archive-not-head";

export const captureCommands: Command[] = [
  {
    name: "base64",
    description: "decode a base64 file",
    category: "files",
    hidden: true,
    run: ({ args, cwd }) => {
      const usage = "usage: base64 -d <file>";
      const file = args.find((arg) => !arg.startsWith("-"));
      if (!args.includes("-d") && !args.includes("--decode")) return fail(usage);
      const text = fileText(cwd, file, usage);
      if (isFailure(text)) return text;
      const decoded = decodeBase64(text);
      if (decoded === null) return fail("base64: not valid base64");
      return ok({ kind: "text", lines: [decoded] });
    },
  },
  {
    name: "rot13",
    description: "rotate letters in a file by 13",
    category: "files",
    hidden: true,
    run: ({ args, cwd }) => {
      const usage = "usage: rot13 <file>";
      const text = fileText(cwd, args[0], usage);
      if (isFailure(text)) return text;
      return ok({ kind: "text", lines: [rot13(text)] });
    },
  },
  {
    name: "hex",
    description: "decode a hex file",
    category: "files",
    hidden: true,
    run: ({ args, cwd }) => {
      const usage = "usage: hex -d <file>";
      const file = args.find((arg) => !arg.startsWith("-"));
      if (!args.includes("-d")) return fail(usage);
      const text = fileText(cwd, file, usage);
      if (isFailure(text)) return text;
      const decoded = decodeHex(text);
      if (decoded === null) return fail("hex: not valid hex");
      return ok({ kind: "text", lines: [decoded] });
    },
  },
  {
    name: "capture",
    description: "open a solved challenge",
    category: "files",
    hidden: true,
    run: ({ args }) => {
      if (args.length === 0) return fail("usage: capture <code>");
      const code = args.join(" ").trim().toLowerCase();
      const challenge = challengeForCode(code);
      if (!challenge) return fail("capture: that code does not open the vault.");
      if (challenge === "photo") return ok({ kind: "capture" });
      return ok({ kind: "text", lines: ["The vault is open."] });
    },
  },
  {
    name: "git",
    description: "show the other branch",
    category: "files",
    hidden: true,
    run: ({ args, cwd }) => {
      if (!isInsideRepo(cwd)) return fail("fatal: not a git repository");
      if (args[0] === "log" && args.length === 1) {
        return ok({
          kind: "text",
          lines: [
            "commit 4f8a1c2 (HEAD -> main)",
            "    portfolio",
            "",
            `commit ${OTHER_COMMIT} (archive)`,
            "    the note is at notes/other.md",
          ],
        });
      }
      if (args[0] === "show" && args.length === 2) {
        if (args[1] === `${OTHER_COMMIT}:notes/other.md`) {
          return ok({ kind: "text", lines: OTHER_NOTE });
        }
        if (args[1] === "archive:.flag") return ok({ kind: "text", lines: [OTHER_FLAG] });
        return fail(`git: path '${args[1]}' does not exist in that tree`);
      }
      const egg = gitEasterEgg(args);
      if (egg) return egg;
      return fail("usage: git log | git show <commit>:<path>");
    },
  },
  {
    name: "source",
    description: "read a shell file",
    category: "files",
    hidden: true,
    run: ({ args, cwd }) => {
      const usage = "usage: source <file>";
      const text = fileText(cwd, args[0], usage);
      if (isFailure(text)) return text;
      return ok({ kind: "text", lines: text.split("\n") });
    },
  },
];
