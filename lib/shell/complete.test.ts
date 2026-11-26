import { describe, expect, it } from "vitest";
import { openTargets, resume } from "../resume";
import { applyCompletion, choiceLabel, complete } from "./complete";
import { HOME, REPO } from "./fs";
import { suggest } from "./suggest";

const candidates = (input: string, cwd = REPO) =>
  complete(input, input.length, cwd).candidates;

const tab = (input: string, cwd = REPO) => applyCompletion(input, input.length, cwd);

const byBytes = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const experiencePaths = resume.experience
  .map((job) => `experience/${job.slug}.md`)
  .sort(byBytes);

function sharedPrefix(words: string[]): string {
  let prefix = words[0] ?? "";
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

describe("complete", () => {
  it("offers command names for the first word", () => {
    expect(candidates("ex")).toEqual(["experience"]);
    expect(candidates("c")).toEqual(["certifications", "contact", "clear", "cd", "cat"]);
  });

  it("offers every advertised command on an empty line, and no hidden ones", () => {
    const all = candidates("");
    expect(all).toContain("help");
    expect(all).toContain("whoami");
    expect(all).not.toContain("sudo");
    expect(all).not.toContain("rm");
  });

  it("completes arguments from the command's own list", () => {
    const slugs = resume.projects.map((project) => project.slug);
    const lead = slugs[0]?.[0] ?? "";
    expect(candidates("projects ")).toEqual(slugs);
    expect(candidates(`projects ${lead}`)).toEqual(
      slugs.filter((slug) => slug.startsWith(lead)),
    );
    expect(candidates("theme t")).toEqual(["tokyo-night"]);
    expect(candidates("open ")).toEqual(openTargets.map((target) => target.id));
  });

  it("stops offering once the command has all its arguments", () => {
    expect(candidates(`projects ${resume.projects[0].slug} `)).toEqual([]);
  });

  it("completes paths, with a slash on directories and no dotfiles by default", () => {
    expect(candidates("cat a")).toEqual(["about.md"]);
    expect(candidates("cat e")).toEqual(["education.md", "experience/"]);
    expect(candidates("cat experience/")).toEqual(experiencePaths);
    expect(candidates("ls ")).not.toContain(".git/");
    expect(candidates("ls .")).toEqual([".capture/", ".git/"]);
  });

  it("offers only directories to cd", () => {
    expect(candidates("cd ")).toEqual(["experience/", "projects/"]);
    expect(candidates("cd ", HOME)).toEqual(["portfolio/"]);
  });

  it("looks through a precommand to the command behind it", () => {
    expect(candidates("sudo ab")).toEqual(["about"]);
  });

  it("offers nothing for arguments of an unknown command", () => {
    expect(candidates("nope a")).toEqual([]);
  });

  it("completes the word under the cursor, not the end of the line", () => {
    const result = complete("ex --flag", 2, REPO);
    expect(result).toMatchObject({ start: 0, end: 2, candidates: ["experience"] });
  });
});

describe("applyCompletion", () => {
  it("fills in a single match and adds a space", () => {
    expect(tab("exp")).toEqual({
      value: "experience ",
      cursor: 11,
      choices: [],
      selected: -1,
      menu: null,
    });
  });

  it("leaves a completed directory open for the next path part", () => {
    expect(tab("cd pro")).toEqual({
      value: "cd projects/",
      cursor: 12,
      choices: [],
      selected: -1,
      menu: null,
    });
  });

  it("fills in the shared prefix and lists the matches", () => {
    const prefix = sharedPrefix(experiencePaths);
    expect(tab("cat experience/")).toMatchObject(
      experiencePaths.length === 1
        ? { value: `cat ${experiencePaths[0]} ` }
        : {
            value: `cat ${prefix}`,
            cursor: `cat ${prefix}`.length,
            selected: -1,
            choices: experiencePaths,
          },
    );
    expect(tab("cat ed")).toMatchObject({ value: "cat education.md " });
    expect(tab("co")).toMatchObject({ value: "contact " });
    expect(tab("c")).toMatchObject({
      value: "c",
      selected: -1,
      choices: ["certifications", "contact", "clear", "cd", "cat"],
    });
  });

  it("walks forward through the matches and wraps", () => {
    const listed = tab("c");
    const names = ["certifications", "contact", "clear", "cd", "cat"];
    expect(listed?.choices).toEqual(names);

    let current = listed;
    names.forEach((name, index) => {
      current = applyCompletion(current!.value, current!.cursor, REPO, 1, current!.menu);
      expect(current).toMatchObject({ value: `${name} `, selected: index });
    });

    const wrapped = applyCompletion(current!.value, current!.cursor, REPO, 1, current!.menu);
    expect(wrapped).toMatchObject({ value: "certifications ", selected: 0 });
  });

  it("walks backward, starting at the last match", () => {
    if (experiencePaths.length > 1) {
      const listed = tab("cat experience/");
      const back = applyCompletion(listed!.value, listed!.cursor, REPO, -1, listed!.menu);
      expect(back).toMatchObject({
        value: `cat ${experiencePaths.at(-1)} `,
        selected: experiencePaths.length - 1,
      });

      const forward = applyCompletion(back!.value, back!.cursor, REPO, 1, back!.menu);
      expect(forward).toMatchObject({ value: `cat ${experiencePaths[0]} `, selected: 0 });
    }

    // Shift+Tab with no list open yet also starts at the last match.
    expect(applyCompletion("c", 1, REPO, -1)).toMatchObject({ value: "cat ", selected: 4 });
  });

  it("keeps the text after the cursor while cycling", () => {
    expect(applyCompletion("proj create-auth", 4, REPO)).toEqual({
      value: "projects create-auth",
      cursor: 8,
      choices: [],
      selected: -1,
      menu: null,
    });

    const listed = applyCompletion("c --flag", 1, REPO, 1);
    expect(listed).toMatchObject({ value: "c --flag", selected: -1 });
    expect(applyCompletion("c --flag", 1, REPO, 1, listed!.menu)).toMatchObject({
      value: "certifications --flag",
      selected: 0,
    });
  });

  it("returns null when there is nothing to complete", () => {
    expect(tab("zzz")).toBeNull();
  });
});

describe("choiceLabel", () => {
  it("shows only the last part of a path", () => {
    const jobFile = `${resume.experience[0].slug}.md`;
    expect(choiceLabel(`experience/${jobFile}`)).toBe(jobFile);
    expect(choiceLabel("projects/")).toBe("projects/");
    expect(choiceLabel("about.md")).toBe("about.md");
  });
});

describe("suggest", () => {
  it("offers nothing on an empty line", () => {
    expect(suggest("", ["help"], REPO)).toBe("");
    expect(suggest("  ", ["help"], REPO)).toBe("");
  });

  it("prefers the newest history line that starts with the input", () => {
    const history = ["projects create-auth", "pwd", "projects graph-visualizer"];
    expect(suggest("pro", history, REPO)).toBe("jects graph-visualizer");
    expect(suggest("pw", history, REPO)).toBe("d");
  });

  it("falls back to the first completion when history has no match", () => {
    expect(suggest("p", [], REPO)).toBe("rojects");
    expect(suggest("theme t", [], REPO)).toBe("okyo-night");
    expect(suggest("cd ", [], REPO)).toBe("experience/");
  });

  it("does not suggest what is already fully typed", () => {
    expect(suggest("help", ["help"], REPO)).toBe("");
    expect(suggest("zzz", ["help"], REPO)).toBe("");
  });
});
