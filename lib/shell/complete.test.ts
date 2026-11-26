import { describe, expect, it } from "vitest";
import { applyCompletion, choiceLabel, complete } from "./complete";
import { HOME, REPO } from "./fs";
import { suggest } from "./suggest";

const candidates = (input: string, cwd = REPO) =>
  complete(input, input.length, cwd).candidates;

const tab = (input: string, cwd = REPO) => applyCompletion(input, input.length, cwd);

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
    expect(candidates("projects ")).toEqual(["create-auth", "graph-visualizer"]);
    expect(candidates("projects g")).toEqual(["graph-visualizer"]);
    expect(candidates("theme t")).toEqual(["tokyo-night"]);
    expect(candidates("open ")).toEqual(["linkedin", "github", "leetcode", "stockpro"]);
  });

  it("stops offering once the command has all its arguments", () => {
    expect(candidates("projects create-auth ")).toEqual([]);
  });

  it("completes paths, with a slash on directories and no dotfiles by default", () => {
    expect(candidates("cat a")).toEqual(["about.md"]);
    expect(candidates("cat e")).toEqual(["education.md", "experience/"]);
    expect(candidates("cat experience/s")).toEqual([
      "experience/stockpro.md",
      "experience/sywa-ai.md",
    ]);
    expect(candidates("ls ")).not.toContain(".git/");
    expect(candidates("ls .")).toEqual([".git/"]);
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
    expect(tab("exp")).toEqual({ value: "experience ", cursor: 11, choices: [] });
  });

  it("leaves a completed directory open for the next path part", () => {
    expect(tab("cd pro")).toEqual({ value: "cd projects/", cursor: 12, choices: [] });
  });

  it("fills in as far as several matches agree, then lists them", () => {
    expect(tab("cat experience/s")).toEqual({
      value: "cat experience/s",
      cursor: 16,
      choices: ["experience/stockpro.md", "experience/sywa-ai.md"],
    });
    expect(tab("cat ed")).toMatchObject({ value: "cat education.md " });
    expect(tab("co")).toMatchObject({ value: "contact " });
    expect(tab("c")).toMatchObject({ value: "c", choices: expect.arrayContaining(["cd", "cat"]) });
  });

  it("keeps the text after the cursor", () => {
    expect(applyCompletion("proj create-auth", 4, REPO)).toEqual({
      value: "projects create-auth",
      cursor: 8,
      choices: [],
    });
  });

  it("returns null when there is nothing to complete", () => {
    expect(tab("zzz")).toBeNull();
  });
});

describe("choiceLabel", () => {
  it("shows only the last part of a path", () => {
    expect(choiceLabel("experience/sywa-ai.md")).toBe("sywa-ai.md");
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
