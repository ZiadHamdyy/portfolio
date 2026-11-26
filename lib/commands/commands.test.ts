import { describe, expect, it } from "vitest";
import { openTargets, resume } from "../resume";
import { HOME, REPO } from "../shell/fs";
import { execute, nearestCommand } from "./execute";
import { commands, completableNames, findCommand, visibleCommands } from "./registry";
import type { Output, ShellEnv } from "./types";

const env: ShellEnv = { cwd: REPO, previousCwd: null, history: [], theme: "ghostty" };

const run = (input: string, overrides: Partial<ShellEnv> = {}) =>
  execute(input, { ...env, ...overrides });

const textOf = (outputs: Output[]) =>
  outputs.flatMap((output) => (output.kind === "text" ? output.lines : [])).join("\n");

describe("registry", () => {
  it("has a unique name for every command and alias", () => {
    const names = commands.flatMap((command) => [command.name, ...(command.aliases ?? [])]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("describes every command, for help", () => {
    for (const command of commands) {
      expect(command.description, command.name).not.toBe("");
    }
  });

  it("finds commands by name, alias and regardless of case", () => {
    expect(findCommand("about")?.name).toBe("about");
    expect(findCommand("whoami")?.name).toBe("about");
    expect(findCommand("Help")?.name).toBe("help");
    expect(findCommand("nope")).toBeUndefined();
  });

  it("advertises the commands promised in help, and hides the easter eggs", () => {
    const visible = visibleCommands.map((command) => command.name);
    expect(visible).toEqual([
      "about",
      "experience",
      "projects",
      "skills",
      "education",
      "certifications",
      "volunteering",
      "contact",
      "resume",
      "open",
      "help",
      "theme",
      "neofetch",
      "history",
      "clear",
      "ls",
      "cd",
      "cat",
      "pwd",
    ]);
    for (const hidden of ["sudo", "vim", "rm", "npx", "ll", "la"]) {
      expect(findCommand(hidden), hidden).toBeDefined();
      expect(completableNames).not.toContain(hidden);
    }
  });
});

describe("content commands", () => {
  it.each([
    ["about", "about"],
    ["whoami", "about"],
    ["experience", "experience"],
    ["skills", "skills"],
    ["education", "education"],
    ["certifications", "certifications"],
    ["volunteering", "volunteering"],
    ["contact", "contact"],
    ["help", "help"],
    ["neofetch", "neofetch"],
  ])("%s prints the %s view", (input, kind) => {
    const result = run(input);
    expect(result.exitCode).toBe(0);
    expect(result.outputs).toEqual([{ kind }]);
  });

  it("projects lists everything, or one project by name", () => {
    expect(run("projects").outputs).toEqual([{ kind: "projects" }]);
    expect(run("projects create-auth").outputs).toEqual([
      { kind: "projects", slug: "create-auth" },
    ]);
    expect(run("projects Graph-Visualizer").outputs).toEqual([
      { kind: "projects", slug: "graph-visualizer" },
    ]);
  });

  it("projects fails on a name it does not know", () => {
    const result = run("projects nope");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("no such project: nope");
  });

  it("open asks the browser to open each known target", () => {
    for (const target of openTargets) {
      const result = run(`open ${target.id}`);
      expect(result.exitCode).toBe(0);
      expect(result.effects).toEqual([{ type: "open-url", url: target.href }]);
    }
  });

  it("open without a target, or with a wrong one, prints usage and opens nothing", () => {
    for (const input of ["open", "open nope"]) {
      const result = run(input);
      expect(result.exitCode).toBe(1);
      expect(result.effects).toBeUndefined();
      expect(result.outputs.at(-1)).toEqual({ kind: "open-usage" });
    }
  });

  it("resume downloads the PDF", () => {
    const result = run("resume");
    expect(result.exitCode).toBe(0);
    expect(result.effects).toEqual([
      { type: "download", href: "/resume.pdf", filename: expect.stringMatching(/\.pdf$/) },
    ]);
  });

  it("never exposes a phone number", () => {
    expect(JSON.stringify(resume)).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });
});

describe("shell commands", () => {
  it("clear and history -c are carried out as effects", () => {
    expect(run("clear").effects).toEqual([{ type: "clear" }]);
    expect(run("history -c").effects).toEqual([{ type: "clear-history" }]);
  });

  it("history numbers the lines from 1", () => {
    const result = run("history", { history: ["help", "about"] });
    expect(result.outputs).toEqual([
      {
        kind: "history",
        items: [
          { index: 1, line: "help" },
          { index: 2, line: "about" },
        ],
      },
    ]);
    expect(run("history").outputs).toEqual([]);
  });

  it("theme lists, switches, and rejects unknown names", () => {
    expect(run("theme").outputs).toEqual([{ kind: "themes", current: "ghostty" }]);

    const switched = run("theme tokyo-night");
    expect(switched.exitCode).toBe(0);
    expect(switched.effects).toEqual([{ type: "set-theme", theme: "tokyo-night" }]);

    const unknown = run("theme neon");
    expect(unknown.exitCode).toBe(1);
    expect(unknown.effects).toBeUndefined();
  });
});

describe("file commands", () => {
  const names = (result: ReturnType<typeof run>) =>
    result.outputs.flatMap((output) =>
      output.kind === "ls"
        ? output.groups.flatMap((group) => group.entries.map((entry) => entry.name))
        : [],
    );

  it("pwd prints the full path", () => {
    expect(textOf(run("pwd").outputs)).toBe(REPO);
  });

  it("ls lists the directory in byte order and hides dotfiles", () => {
    expect(names(run("ls"))).toEqual([
      "README.md",
      "about.md",
      "certifications.md",
      "contact.md",
      "education.md",
      "experience",
      "projects",
      "resume.pdf",
      "skills.md",
      "volunteering.md",
    ]);
  });

  it("ls -a adds . and .. and dotfiles; -l asks for the long format", () => {
    const all = run("ls -la");
    expect(names(all).slice(0, 3)).toEqual([".", "..", ".git"]);
    expect(all.outputs[0]).toMatchObject({ kind: "ls", long: true });
    expect(run("ls").outputs[0]).toMatchObject({ long: false });
  });

  it("ll and la are the aliases from the real zshrc", () => {
    expect(run("ll").outputs[0]).toMatchObject({ kind: "ls", long: true });
    expect(names(run("la"))).toContain(".git");
  });

  it("ls takes paths, and reports the ones that do not exist", () => {
    expect(names(run("ls projects"))).toEqual(["create-auth.md", "graph-visualizer.md"]);
    expect(names(run("ls about.md"))).toEqual(["about.md"]);

    const missing = run("ls nope projects");
    expect(missing.exitCode).toBe(1);
    expect(textOf(missing.outputs)).toBe("ls: nope: No such file or directory");
    expect(names(missing)).toEqual(["create-auth.md", "graph-visualizer.md"]);
  });

  it("ls rejects flags it does not know", () => {
    const result = run("ls -z");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("illegal option -- z");
  });

  it("cd moves around and goes home with no argument", () => {
    expect(run("cd projects").effects).toEqual([{ type: "cd", path: `${REPO}/projects` }]);
    expect(run("cd ..").effects).toEqual([{ type: "cd", path: HOME }]);
    expect(run("cd").effects).toEqual([{ type: "cd", path: HOME }]);
    expect(run("cd ~/portfolio/experience").effects).toEqual([
      { type: "cd", path: `${REPO}/experience` },
    ]);
  });

  it("cd - returns to the previous directory and says where that is", () => {
    const result = run("cd -", { cwd: `${REPO}/projects`, previousCwd: REPO });
    expect(result.effects).toEqual([{ type: "cd", path: REPO }]);
    expect(textOf(result.outputs)).toBe("~/portfolio");
  });

  it("cd fails the way zsh does", () => {
    expect(textOf(run("cd nope").outputs)).toBe("cd: no such file or directory: nope");
    expect(textOf(run("cd about.md").outputs)).toBe("cd: not a directory: about.md");
    expect(run("cd nope").exitCode).toBe(1);
    expect(run("cd nope").effects).toBeUndefined();
  });

  it("cat prints the same view as the matching command", () => {
    expect(run("cat about.md").outputs).toEqual(run("about").outputs);
    expect(run("cat skills.md").outputs).toEqual(run("skills").outputs);
    expect(run("cat projects/create-auth.md").outputs).toEqual(
      run("projects create-auth").outputs,
    );
    expect(run("cat experience/sywa-ai.md").outputs).toEqual([
      { kind: "experience", slug: "sywa-ai" },
    ]);
  });

  it("cat reports directories and missing files", () => {
    const result = run("cat projects nope.md");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toBe(
      "cat: projects: Is a directory\ncat: nope.md: No such file or directory",
    );
  });

  it("has a file for every job and every project", () => {
    for (const job of resume.experience) {
      expect(run(`cat experience/${job.slug}.md`).exitCode, job.slug).toBe(0);
    }
    for (const project of resume.projects) {
      expect(run(`cat projects/${project.slug}.md`).exitCode, project.slug).toBe(0);
    }
  });
});

describe("execute", () => {
  it("does nothing for an empty line", () => {
    expect(run("")).toEqual({ outputs: [], exitCode: 0 });
    expect(run("   ")).toEqual({ outputs: [], exitCode: 0 });
  });

  it("reports unknown commands with zsh's exit code", () => {
    const result = run("frobnicate now");
    expect(result.exitCode).toBe(127);
    expect(result.outputs).toEqual([
      { kind: "not-found", command: "frobnicate", suggestion: undefined },
    ]);
  });

  it("suggests the command a typo was aiming for", () => {
    expect(nearestCommand("hlep")).toBe("help");
    expect(nearestCommand("abuot")).toBe("about");
    expect(nearestCommand("skils")).toBe("skills");
    expect(nearestCommand("exp")).toBe("experience");
    expect(nearestCommand("frobnicate")).toBeUndefined();
    expect(nearestCommand("x")).toBeUndefined();
  });

  it("changes into a directory typed on its own, like AUTO_CD", () => {
    expect(run("..").effects).toEqual([{ type: "cd", path: HOME }]);
    expect(run("experience/").effects).toEqual([{ type: "cd", path: `${REPO}/experience` }]);
  });

  it("refuses to execute a file", () => {
    const result = run("about.md");
    expect(result.exitCode).toBe(126);
    expect(textOf(result.outputs)).toBe("zsh: permission denied: about.md");
  });

  it("explains that operators are not supported instead of guessing", () => {
    const result = run("help && about");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("`&&` is not supported");
    expect(result.effects).toBeUndefined();
  });

  it("passes quoted arguments through intact", () => {
    expect(run(`projects "create-auth"`).outputs).toEqual([
      { kind: "projects", slug: "create-auth" },
    ]);
  });
});

describe("easter eggs", () => {
  it("sudo is refused", () => {
    const result = run("sudo rm -rf /");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("not in the sudoers file");
  });

  it("rm cannot remove anything", () => {
    const result = run("rm -rf /");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("rm: /: Read-only file system");
    expect(result.effects).toBeUndefined();
  });

  it("vim and its aliases answer", () => {
    for (const editor of ["vim", "vi", "nvim"]) {
      expect(run(editor).exitCode, editor).toBe(0);
    }
  });

  it("npx knows the create-auth package and nothing else", () => {
    expect(run("npx ziad-create-auth").exitCode).toBe(0);
    expect(run("npx left-pad").exitCode).toBe(1);
  });
});
