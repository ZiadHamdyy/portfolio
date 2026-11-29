import type { FsDir, FsFile } from "../shell/fs";

/**
 * One directory per challenge under `.capture`.
 * Photograph doors are nested and `unlisted`, so decoding is the only way in:
 *
 *   .shard1  --base64-->  .portrait
 *   shard2   --rot13--->  .darkroom
 *   shard3   --hex----->  .negative
 *   riddle               the two letters on the welcome banner
 */

function textFile(name: string, lines: string[], unlisted = false): FsFile {
  return {
    type: "file",
    name,
    size: lines.join("\n").length,
    unlisted: unlisted || undefined,
    outputs: [{ kind: "text", lines }],
  };
}

function hiddenDir(name: string, children: FsDir["children"]): FsDir {
  return { type: "dir", name, children, unlisted: true };
}

function dir(name: string, children: FsDir["children"]): FsDir {
  return { type: "dir", name, children };
}

export function captureDirectory(): FsDir {
  return {
    type: "dir",
    name: ".capture",
    children: [
      dir("photo", [
        textFile("briefing.txt", [
          "CAPTURE THE FLAG",
          "",
          "A photo is in this directory. cat will not print it.",
          "Four shards, joined by hyphens, form one code.",
          "The command that takes that code is named capture.",
          "",
          "Shard 1 of 4 is in this directory. A plain ls will not show it.",
          "Decode it with:",
          "",
          "  base64 -d .shard1",
          "",
          "What it prints is a directory inside this one. It is not listed,",
          "even with -a. Type the name.",
        ]),
        textFile(".shard1", ["LnBvcnRyYWl0"]),
        hiddenDir(".portrait", [
          textFile("note.txt", [
            "Shard 2 of 4 is the other file in this directory.",
            "Decode it with:",
            "",
            "  rot13 shard2",
            "",
            "The decoded line is the next directory, inside this one.",
            "It is not listed either. Type the name.",
          ]),
          textFile("shard2", [".qnexebbz"]),
          hiddenDir(".darkroom", [
            textFile("note.txt", [
              "Shard 3 of 4 is the other file in this directory, written as hex.",
              "Decode it with:",
              "",
              "  hex -d shard3",
              "",
              "The decoded line is the next directory, inside this one.",
              "It is not listed either. Type the name.",
            ]),
            textFile("shard3", ["2e6e65676174697665"]),
            hiddenDir(".negative", [
              textFile("riddle.txt", [
                "Shard 4 of 4 is not stored in a file.",
                "",
                "The welcome card drew two letters, large, beside your name.",
                "Write them in lowercase.",
                "",
                "Drop the leading dot from each directory name you decoded.",
                "Join the four shards with hyphens, in the order you found them,",
                "and pass that single argument to capture.",
                "",
                "portrait.jpg is in this directory. cat will not open it.",
              ]),
              {
                type: "file",
                name: "portrait.jpg",
                size: 120_643,
                outputs: [
                  {
                    kind: "text",
                    lines: [
                      "portrait.jpg: binary file",
                      "cat cannot show it. capture can, once the code is right.",
                    ],
                  },
                ],
              },
            ]),
          ]),
        ]),
      ]),
      dir("terminal", [
        textFile("briefing.txt", [
          "GET MY TERMINAL STYLES",
          "",
          "This challenge opens my terminal setup repository.",
          "Build the full URL from three shards in this directory:",
          "",
          "  hex -d protocol.hex",
          "  base64 -d owner.b64",
          "  rot13 repo.r13",
          "",
          "Decode each shard with its matching command, then assemble:",
          "protocol + / + owner + / + repo",
          "",
          "Pass that single URL to capture.",
        ]),
        textFile("protocol.hex", ["68747470733a2f2f6769746875622e636f6d"]),
        textFile("owner.b64", ["emlhZGhhbWR5eQ=="]),
        textFile("repo.r13", ["zl_grezvany"]),
      ]),
      dir("number", [
        textFile("briefing.txt", [
          "MY SECOND PRIVATE NUMBER",
          "",
          "Decode three shards and join them in order.",
          "That full value is the capture code.",
          "",
          "  hex -d prefix.hex",
          "  base64 -d middle.b64",
          "  cat suffix.txt",
        ]),
        textFile("prefix.hex", ["2b32303131"]),
        textFile("middle.b64", ["MTQyMw=="]),
        textFile("suffix.txt", ["8267"]),
      ]),
      dir("nvim", [
        textFile("briefing.txt", [
          "GET MY NEOVIM CONFIG AND STYLES",
          "",
          "This challenge opens my Neovim config repository.",
          "Read the style note, then decode host + repo and join them.",
          "",
          "Host shard: base64 -d host.b64",
          "Repo shard: rot13 repo.r13",
          "",
          "Pass that single URL to capture.",
        ]),
        textFile("styles.txt", [
          "My Neovim style snapshot:",
          "- colorscheme: tokyonight",
          "- statusline: lualine",
          "- syntax: treesitter",
        ]),
        textFile("host.b64", ["aHR0cHM6Ly9naXRodWIuY29tL3ppYWRoYW1keXk="]),
        textFile("repo.r13", ["aivz"]),
      ]),
    ],
  };
}

/** Older than the live `history` command. It lives in the home directory. */
export function plantedHistory(): FsFile {
  return textFile(".zsh_history", ["neofetch", "about", "projects", "source .zshrc"]);
}

/** Unlisted, so `ls -a` will not reveal the command the history file names. */
export function plantedZshrc(): FsFile {
  return textFile(
    ".zshrc",
    ["This file is not listed by ls.", "The code for capture is one line:", "", "planted-alias"],
    true,
  );
}
