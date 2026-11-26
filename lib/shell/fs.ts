import { captureDirectory, plantedHistory, plantedZshrc } from "../capture/trail";
import type { Output } from "../commands/types";
import { resume } from "../resume";

/**
 * A small read-only filesystem that mirrors the commands, so `ls`, `cd` and
 * `cat` have something real to walk and the prompt's path line stays live.
 */

export const USER = "ziadhamdy";
export const HOST = "portfolio";
export const HOME = `/Users/${USER}`;
export const REPO = `${HOME}/portfolio`;
export const BRANCH = "main";

export interface FsFile {
  type: "file";
  name: string;
  size: number;
  /** What `cat` prints. */
  outputs: Output[];
  /** Present on disk, but `ls` and tab completion will not reveal the name. */
  unlisted?: boolean;
}

export interface FsDir {
  type: "dir";
  name: string;
  children: FsNode[];
  /** Present on disk, but `ls` and tab completion will not reveal the name. */
  unlisted?: boolean;
}

export type FsNode = FsFile | FsDir;

function dir(name: string, children: FsNode[]): FsDir {
  return { type: "dir", name, children };
}

/** `source` only feeds the size shown by `ls -l`. */
function file(name: string, outputs: Output[], source: unknown): FsFile {
  return { type: "file", name, size: JSON.stringify(source).length, outputs };
}

const readme: Output = {
  kind: "text",
  rich: true,
  lines: [
    "# portfolio",
    "",
    "This site is a shell. Everything on it is one command away.",
    "",
    "  `help`       list every command",
    "  `about`      the short version of me",
    "  `projects`   things I have built",
    "",
    "The files in here mirror the commands: try `cat about.md` or `ls projects`.",
  ],
};

const repo = dir("portfolio", [
  dir(".git", [
    file("HEAD", [{ kind: "text", lines: [`ref: refs/heads/${BRANCH}`] }], BRANCH),
  ]),
  captureDirectory(),
  file("README.md", [readme], readme),
  file("about.md", [{ kind: "about" }], [resume.name, resume.title, resume.summary]),
  file("certifications.md", [{ kind: "certifications" }], resume.certifications),
  file("contact.md", [{ kind: "contact" }], [resume.phone, resume.email, resume.links]),
  file("education.md", [{ kind: "education" }], resume.education),
  dir(
    "experience",
    resume.experience.map((job) =>
      file(`${job.slug}.md`, [{ kind: "experience", slug: job.slug }], job),
    ),
  ),
  dir(
    "projects",
    resume.projects.map((project) =>
      file(`${project.slug}.md`, [{ kind: "projects", slug: project.slug }], project),
    ),
  ),
  {
    type: "file",
    name: "resume.pdf",
    // Size of public/resume.pdf in bytes. Only `ls -l` shows it.
    size: 22_371,
    outputs: [
      {
        kind: "text",
        rich: true,
        lines: ["resume.pdf is a binary file. Run `resume` to download it."],
      },
    ],
  },
  file("skills.md", [{ kind: "skills" }], resume.skills),
  file("volunteering.md", [{ kind: "volunteering" }], resume.volunteering),
  plantedZshrc(),
]);

/** A joke dotfile in the home directory. The portfolio's own `.zshrc` is a different file. */
const HOME_ZSHRC = [
  "# copied from the machine this prompt was drawn from",
  "alias ll='ls -l'",
  "alias la='ls -la'",
  "",
  "# the green branch is the pixegami-agnoster prompt",
  "# :q will not close this tab either",
];

const homeZshrc: FsFile = {
  type: "file",
  name: ".zshrc",
  size: HOME_ZSHRC.join("\n").length,
  outputs: [{ kind: "text", lines: HOME_ZSHRC }],
};

const root = dir("", [dir("Users", [dir(USER, [plantedHistory(), homeZshrc, repo])])]);

/** Turns what the visitor typed into a normalized absolute path. */
export function resolvePath(cwd: string, input: string): string {
  let path = input;
  if (path === "~" || path.startsWith("~/")) path = HOME + path.slice(1);

  const absolute = path.startsWith("/") ? path : `${cwd}/${path}`;
  const parts: string[] = [];
  for (const part of absolute.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return `/${parts.join("/")}`;
}

/** Finds the node at a normalized absolute path. */
export function lookup(path: string): FsNode | null {
  let node: FsNode = root;
  for (const part of path.split("/")) {
    if (part === "") continue;
    if (node.type !== "dir") return null;
    const next: FsNode | undefined = node.children.find((child) => child.name === part);
    if (!next) return null;
    node = next;
  }
  return node;
}

export function stat(cwd: string, input: string): FsNode | null {
  return lookup(resolvePath(cwd, input));
}

/** `/Users/ziadhamdy/portfolio` becomes `~/portfolio`, like `%~` in the prompt. */
export function displayPath(path: string): string {
  if (path === HOME) return "~";
  if (path.startsWith(`${HOME}/`)) return `~${path.slice(HOME.length)}`;
  return path;
}

/** True where git would report a work tree, which is when the prompt shows a branch. */
export function isInsideRepo(path: string): boolean {
  const inRepo = path === REPO || path.startsWith(`${REPO}/`);
  const inGitDir = path === `${REPO}/.git` || path.startsWith(`${REPO}/.git/`);
  return inRepo && !inGitDir;
}

/** Byte order, which is how macOS `ls` sorts: uppercase names come first. */
export function sortNodes<T extends { name: string }>(nodes: T[]): T[] {
  return [...nodes].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/**
 * Tab-completion candidates for a partly typed path. Directories get a
 * trailing slash; dotfiles only appear once a dot has been typed.
 */
export function completePath(cwd: string, partial: string, dirsOnly = false): string[] {
  const slash = partial.lastIndexOf("/");
  const base = slash >= 0 ? partial.slice(0, slash + 1) : "";
  const prefix = partial.slice(slash + 1);

  const parent = lookup(resolvePath(cwd, base === "" ? "." : base));
  if (!parent || parent.type !== "dir") return [];

  return sortNodes(parent.children)
    .filter((node) => !node.unlisted)
    .filter((node) => node.name.startsWith(prefix))
    .filter((node) => prefix.startsWith(".") || !node.name.startsWith("."))
    .filter((node) => !dirsOnly || node.type === "dir")
    .map((node) => `${base}${node.name}${node.type === "dir" ? "/" : ""}`);
}
