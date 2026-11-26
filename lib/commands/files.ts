import {
  completePath,
  displayPath,
  HOME,
  lookup,
  resolvePath,
  sortNodes,
  type FsDir,
  type FsNode,
} from "../shell/fs";
import { errorText, fail, ok } from "./result";
import type { Command, CommandResult, LsEntry, LsGroup, Output } from "./types";

function toEntry(node: FsNode, name = node.name): LsEntry {
  if (node.type === "dir") {
    const subdirectories = node.children.filter((child) => child.type === "dir");
    return {
      name,
      type: "dir",
      mode: "drwxr-xr-x",
      links: subdirectories.length + 2,
      size: (node.children.length + 2) * 32,
    };
  }
  return { name, type: "file", mode: "-rw-r--r--", links: 1, size: node.size };
}

function listDirectory(directory: FsDir, path: string, all: boolean): LsEntry[] {
  const entries = sortNodes(directory.children)
    .filter((child) => !child.unlisted)
    .filter((child) => all || !child.name.startsWith("."))
    .map((child) => toEntry(child));
  if (!all) return entries;

  const parent = lookup(resolvePath(path, ".."));
  return [
    toEntry(directory, "."),
    ...(parent ? [toEntry(parent, "..")] : []),
    ...entries,
  ];
}

// Flags that real `ls` accepts and that change nothing in this listing.
const IGNORED_LS_FLAGS = "Gh1F";

function runLs(
  args: string[],
  cwd: string,
  preset: { long: boolean; all: boolean },
): CommandResult {
  let { long, all } = preset;
  const paths: string[] = [];

  for (const arg of args) {
    if (arg.length > 1 && arg.startsWith("-")) {
      for (const flag of arg.slice(1)) {
        if (flag === "l") long = true;
        else if (flag === "a") all = true;
        else if (!IGNORED_LS_FLAGS.includes(flag)) {
          return fail([`ls: illegal option -- ${flag}`, "usage: ls [-al] [file ...]"]);
        }
      }
    } else {
      paths.push(arg);
    }
  }
  if (paths.length === 0) paths.push(".");

  const errors: string[] = [];
  const files: LsEntry[] = [];
  const directories: LsGroup[] = [];

  for (const path of paths) {
    const absolute = resolvePath(cwd, path);
    const node = lookup(absolute);
    if (!node) errors.push(`ls: ${path}: No such file or directory`);
    else if (node.type === "file") files.push(toEntry(node, path));
    else directories.push({ title: path, entries: listDirectory(node, absolute, all) });
  }

  // Like the real thing, a lone directory is listed without its name on top.
  const labelled = paths.length > 1;
  const groups: LsGroup[] = [
    ...(files.length > 0 ? [{ entries: files }] : []),
    ...directories.map((group) => (labelled ? group : { entries: group.entries })),
  ];

  const outputs: Output[] = [];
  if (errors.length > 0) outputs.push(errorText(...errors));
  if (groups.length > 0) outputs.push({ kind: "ls", groups, long });
  return { outputs, exitCode: errors.length > 0 ? 1 : 0 };
}

const completeAnyPath: Command["complete"] = ({ current, cwd }) =>
  current.startsWith("-") ? [] : completePath(cwd, current);

export const fileCommands: Command[] = [
  {
    name: "ls",
    args: "[-la] [path]",
    description: "list the files behind this portfolio",
    category: "files",
    complete: completeAnyPath,
    run: ({ args, cwd }) => runLs(args, cwd, { long: false, all: false }),
  },
  {
    name: "cd",
    args: "[dir]",
    description: "change directory (watch the prompt)",
    category: "files",
    example: "cd projects",
    complete: ({ args, current, cwd }) =>
      args.length === 0 ? completePath(cwd, current, true) : [],
    run: ({ args, cwd, previousCwd }) => {
      if (args.length > 1) return fail("cd: too many arguments");

      const target = args[0];
      const goingBack = target === "-";
      const path =
        target === undefined
          ? HOME
          : goingBack
            ? (previousCwd ?? cwd)
            : resolvePath(cwd, target);

      const node = lookup(path);
      if (!node) return fail(`cd: no such file or directory: ${target}`);
      if (node.type !== "dir") return fail(`cd: not a directory: ${target}`);

      return {
        exitCode: 0,
        // `cd -` says where it landed, as zsh does.
        outputs: goingBack ? [{ kind: "text", lines: [displayPath(path)] }] : [],
        effects: [{ type: "cd", path }],
      };
    },
  },
  {
    name: "cat",
    args: "<file>",
    description: "print a file",
    category: "files",
    example: "cat README.md",
    complete: completeAnyPath,
    run: ({ args, cwd }) => {
      if (args.length === 0) {
        return {
          exitCode: 1,
          outputs: [
            errorText("usage: cat <file>"),
            { kind: "text", tone: "muted", rich: true, lines: ["try `cat README.md`"] },
          ],
        };
      }

      const outputs: Output[] = [];
      let failed = false;
      for (const arg of args) {
        const node = lookup(resolvePath(cwd, arg));
        if (!node) {
          outputs.push(errorText(`cat: ${arg}: No such file or directory`));
          failed = true;
        } else if (node.type === "dir") {
          outputs.push(errorText(`cat: ${arg}: Is a directory`));
          failed = true;
        } else {
          outputs.push(...node.outputs);
        }
      }
      return { outputs, exitCode: failed ? 1 : 0 };
    },
  },
  {
    name: "pwd",
    description: "print the current directory",
    category: "files",
    run: ({ cwd }) => ok({ kind: "text", lines: [cwd] }),
  },
  // The two `ls` aliases from the real ~/.zshrc.
  {
    name: "ll",
    description: "ls -l",
    category: "files",
    hidden: true,
    complete: completeAnyPath,
    run: ({ args, cwd }) => runLs(args, cwd, { long: true, all: false }),
  },
  {
    name: "la",
    description: "ls -la",
    category: "files",
    hidden: true,
    complete: completeAnyPath,
    run: ({ args, cwd }) => runLs(args, cwd, { long: true, all: true }),
  },
];
