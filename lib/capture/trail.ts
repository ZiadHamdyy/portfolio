import { PALETTE_LINE } from "./code";
import type { FsDir, FsFile } from "../shell/fs";

/**
 * The capture-the-flag files. Directories named by a photograph shard are
 * `unlisted`, so `ls -a` cannot skip the decoding.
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
      textFile("briefing.txt", [
        "CAPTURE THE FLAG",
        "",
        "A photograph is on this machine. cat will not print it.",
        "Four shards, joined by hyphens, form one code.",
        "The command that takes that code is named capture.",
        "",
        "The other directories here are the other challenges.",
        "",
        "Shard 1 of 4 is in this directory. A plain ls will not show it.",
        "Decode it with:",
        "",
        "  base64 -d .shard1",
        "",
        "What it prints is a directory inside vault. It is not listed,",
        "even with -a. Type the name.",
      ]),
      textFile(".shard1", ["LnBvcnRyYWl0"]),
      dir("vault", [
        textFile("note.txt", [
          "This listing is a decoy.",
          "The next directory is the line base64 printed.",
          "It is not listed. Type the name.",
        ]),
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
      dir("incident", [
        textFile("briefing.txt", [
          "THE INCIDENT",
          "",
          "Four words were written down in this directory, then hidden.",
          "A plain ls only shows this file.",
          "",
          "The first note starts with a dot.",
          "Read it. Each note is one word, and it names the next file.",
          "Those later files are not listed, even with -a. Type the name.",
          "",
          "Join the four words with hyphens, in the order you find them,",
          "and pass that single argument to capture.",
        ]),
        textFile(".note", ["refused", "", "Next file: .unsaved"]),
        textFile(".unsaved", ["unsaved", "", "Next file: .readonly"], true),
        textFile(".readonly", ["readonly", "", "Next file: .reported"], true),
        textFile(".reported", [
          "reported",
          "",
          "That was the last word.",
          "Join the four words with hyphens, in the order you found them,",
          "and pass that single argument to capture.",
        ], true),
      ]),
      dir("branch", [
        textFile("briefing.txt", [
          "THE OTHER BRANCH",
          "",
          "HEAD is not the only commit.",
          "This command is not listed in help:",
          "",
          "  git log",
          "",
          "The older commit names a file that is not in the work tree.",
          "Show that file, then show the flag on the other branch.",
          "The code it prints is the argument to capture.",
        ]),
      ]),
      dir("palette", [
        textFile("briefing.txt", [
          "THE PALETTE",
          "",
          "The code is four words, one from each theme, joined by hyphens.",
          "Switching a theme does not print the word.",
          "Each word is a hidden file in this directory, named after the theme.",
          "Switch, then read the file:",
          "",
          "  theme ghostty",
          "  cat .ghostty",
          "  theme tokyo-night",
          "  cat .tokyo-night",
          "  theme catppuccin",
          "  cat .catppuccin",
          "  theme gruvbox",
          "  cat .gruvbox",
          "",
          "Join those four words with hyphens and pass them to capture.",
        ]),
        textFile(".ghostty", [PALETTE_LINE.ghostty]),
        textFile(".tokyo-night", [PALETTE_LINE["tokyo-night"]]),
        textFile(".catppuccin", [PALETTE_LINE.catppuccin]),
        textFile(".gruvbox", [PALETTE_LINE.gruvbox]),
      ]),
      dir("history", [
        textFile("briefing.txt", [
          "PLANTED HISTORY",
          "",
          "The history command is only this visit.",
          "An older history file is in your home directory:",
          "",
          "  cat ~/.zsh_history",
          "",
          "One line is a command help does not list.",
          "Run that command from ~/portfolio.",
          "It reads a file in this directory.",
          "The code it prints is the argument to capture.",
        ]),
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
