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
    for (const hidden of [
      "sudo",
      "vim",
      "rm",
      "npx",
      "ll",
      "la",
      "base64",
      "rot13",
      "hex",
      "capture",
      "git",
      "source",
      "exit",
      "logout",
      ":q",
      "ssh",
      "docker",
      "curl",
    ]) {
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
    const project = resume.projects[0];
    expect(run("projects").outputs).toEqual([{ kind: "projects" }]);
    expect(run(`projects ${project.slug}`).outputs).toEqual([
      { kind: "projects", slug: project.slug },
    ]);
    expect(run(`projects ${project.name.toUpperCase()}`).outputs).toEqual([
      { kind: "projects", slug: project.slug },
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

  it("includes the phone number with the contact details", () => {
    expect(resume.phone.trim()).not.toBe("");
    expect(resume.email).toContain("@");
    expect(resume.links.length).toBeGreaterThan(0);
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
    expect(switched.outputs).toEqual([{ kind: "theme-set", theme: "tokyo-night" }]);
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
    expect(names(all).slice(0, 4)).toEqual([".", "..", ".capture", ".git"]);
    expect(all.outputs[0]).toMatchObject({ kind: "ls", long: true });
    expect(run("ls").outputs[0]).toMatchObject({ long: false });
  });

  it("ll and la are the aliases from the real zshrc", () => {
    expect(run("ll").outputs[0]).toMatchObject({ kind: "ls", long: true });
    expect(names(run("la"))).toContain(".git");
  });

  it("ls takes paths, and reports the ones that do not exist", () => {
    const projectFiles = resume.projects
      .map((project) => `${project.slug}.md`)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect(names(run("ls projects"))).toEqual(projectFiles);
    expect(names(run("ls about.md"))).toEqual(["about.md"]);

    const missing = run("ls nope projects");
    expect(missing.exitCode).toBe(1);
    expect(textOf(missing.outputs)).toBe("ls: nope: No such file or directory");
    expect(names(missing)).toEqual(projectFiles);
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
    const project = resume.projects[0];
    const job = resume.experience[0];
    expect(run(`cat projects/${project.slug}.md`).outputs).toEqual(
      run(`projects ${project.slug}`).outputs,
    );
    expect(run(`cat experience/${job.slug}.md`).outputs).toEqual([
      { kind: "experience", slug: job.slug },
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
    const project = resume.projects[0];
    expect(run(`projects "${project.slug}"`).outputs).toEqual([
      { kind: "projects", slug: project.slug },
    ]);
  });
});

describe("easter eggs", () => {
  it("sudo is refused", () => {
    const result = run("sudo rm -rf /");
    expect(result.exitCode).toBe(1);
    expect(textOf(result.outputs)).toContain("not in the sudoers file");
    expect(textOf(result.outputs)).not.toContain("Shard");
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
    const created = run("npx ziad-create-auth");
    expect(created.exitCode).toBe(0);
    expect(textOf(created.outputs)).toContain("projects create-auth");
    expect(textOf(created.outputs)).not.toContain("Shard");
    expect(run("npx left-pad").exitCode).toBe(1);
  });

  it("refuses to close the tab", () => {
    for (const command of ["exit", "logout", ":q", "exit 0"]) {
      const result = run(command);
      expect(result.exitCode, command).toBe(0);
      expect(textOf(result.outputs), command).toContain("The tab stays open");
      expect(result.effects, command).toBeUndefined();
    }
  });

  it("answers ssh without opening a connection", () => {
    expect(run("ssh").exitCode).toBe(1);
    expect(textOf(run("ssh ziadhamdy@portfolio").outputs)).toContain("no network");
    const github = run("ssh git@github.com:ZiadHamdyy/portfolio.git");
    expect(github.exitCode).toBe(1);
    expect(textOf(github.outputs)).toContain("open github");
    expect(github.effects).toBeUndefined();
  });

  it("answers docker without a daemon", () => {
    expect(textOf(run("docker ps").outputs)).toContain("The only thing running is this tab.");
    expect(run("docker compose up").exitCode).toBe(1);
    expect(textOf(run("docker compose up").outputs)).toContain("no compose file");
    expect(run("docker run hello-world").exitCode).toBe(1);
    expect(textOf(run("docker run hello-world").outputs)).toContain("no daemon");
  });

  it("answers curl without network access", () => {
    expect(run("curl").exitCode).toBe(1);
    expect(textOf(run("curl https://example.com").outputs)).toContain("outbound HTTP is blocked");
    expect(textOf(run("curl https://github.com/ZiadHamdyy").outputs)).toContain("open github");
  });

  it("keeps git status, commit and push out of the challenge", () => {
    expect(textOf(run("git status").outputs)).toBe(
      "On branch main\nnothing to commit, working tree clean",
    );
    expect(run("git commit -m hello").exitCode).toBe(1);
    expect(textOf(run("git commit -m hello").outputs)).toContain("read-only");
    expect(textOf(run("git push").outputs)).toContain("already public");
    expect(run("git status", { cwd: HOME }).exitCode).toBe(1);
  });

  it("puts a joke zshrc in the home directory, beside the planted one", () => {
    const names = (input: string) =>
      run(input, { cwd: HOME }).outputs.flatMap((output) =>
        output.kind === "ls"
          ? output.groups.flatMap((group) => group.entries.map((entry) => entry.name))
          : [],
      );

    expect(names("ls")).toEqual(["portfolio"]);
    expect(names("ls -a")).toEqual([".", "..", ".zsh_history", ".zshrc", "portfolio"]);
    const home = textOf(run("cat ~/.zshrc").outputs);
    expect(home).toContain("alias ll='ls -l'");
    expect(home).toContain(":q will not close this tab either");
    expect(home).not.toContain("planted-alias");
    expect(textOf(run("cat .zshrc").outputs)).toContain("planted-alias");
  });
});

describe("capture the flag", () => {
  const photo = `${REPO}/.capture/photo`;
  const portrait = `${photo}/.portrait`;
  const darkroom = `${portrait}/.darkroom`;
  const negative = `${darkroom}/.negative`;

  it("hides the trail from a plain listing and from ls -a", () => {
    const names = (input: string, cwd = REPO) =>
      run(input, { cwd }).outputs.flatMap((output) =>
        output.kind === "ls"
          ? output.groups.flatMap((group) => group.entries.map((entry) => entry.name))
          : [],
      );

    expect(names("ls")).not.toContain(".capture");
    expect(names("ls -a")).toContain(".capture");
    expect(names("ls .capture")).toEqual([
      "number",
      "nvim",
      "photo",
      "terminal",
    ]);
    expect(names("ls -a .capture/photo")).toContain(".shard1");
    expect(names("ls -a .capture/photo")).not.toContain(".portrait");
    expect(names("ls -a", portrait)).not.toContain(".darkroom");
    expect(names("ls", negative)).toEqual(["portrait.jpg", "riddle.txt"]);
    expect(names("ls .capture/terminal")).toEqual(["briefing.txt", "owner.b64", "protocol.hex", "repo.r13"]);
    expect(names("ls .capture/number")).toEqual(["briefing.txt", "middle.b64", "prefix.hex", "suffix.txt"]);
    expect(names("ls .capture/nvim")).toEqual(["briefing.txt", "host.b64", "repo.r13", "styles.txt"]);
    expect(names("ls -a")).not.toContain(".zshrc");
  });

  it("decodes each shard into the next unlisted directory", () => {
    expect(textOf(run("base64 -d .capture/photo/.shard1").outputs)).toBe(".portrait");
    expect(run("cd .capture/photo/.portrait").effects).toEqual([{ type: "cd", path: portrait }]);
    expect(textOf(run("rot13 shard2", { cwd: portrait }).outputs)).toBe(".darkroom");
    expect(textOf(run("hex -d shard3", { cwd: darkroom }).outputs)).toBe(".negative");
    expect(textOf(run("cat portrait.jpg", { cwd: negative }).outputs)).toContain("binary file");
  });

  it("opens the photo only for the joined code", () => {
    expect(run("capture portrait-darkroom-negative-zh").outputs).toEqual([{ kind: "capture" }]);
    expect(run("capture PORTRAIT-DARKROOM-NEGATIVE-ZH").exitCode).toBe(0);
    expect(textOf(run("capture https://github.com/ziadhamdyy/my_terminal").outputs)).toBe(
      "The vault is open.",
    );
    expect(textOf(run("capture +201114238267").outputs)).toBe("The vault is open.");
    expect(textOf(run("capture wrong").outputs)).toBe("capture: that code does not open the vault.");
    expect(run("capture wrong").exitCode).toBe(1);
    expect(run("capture").exitCode).toBe(1);
  });

  it("keeps the other branch out of the work tree", () => {
    expect(run("git log", { cwd: HOME }).exitCode).toBe(1);
    expect(textOf(run("git log").outputs)).toContain("notes/other.md");
    expect(textOf(run("git show 91ab340:notes/other.md").outputs)).toContain("named archive");
    expect(textOf(run("git show archive:.flag").outputs)).toBe("archive-not-head");
    expect(run("cat notes/other.md").exitCode).toBe(1);
  });

  it("reads the planted shell file without listing it", () => {
    expect(textOf(run("cat ~/.zsh_history").outputs)).toContain("source .zshrc");
    expect(textOf(run("source .zshrc").outputs)).toContain("planted-alias");
    expect(textOf(run("cat .zshrc").outputs)).toContain("planted-alias");
  });
});
