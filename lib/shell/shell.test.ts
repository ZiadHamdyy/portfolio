import { describe, expect, it } from "vitest";
import { resume } from "../resume";
import { displayPath, HOME, isInsideRepo, lookup, REPO, resolvePath } from "./fs";
import { highlight } from "./highlight";
import { parseHistory, pushHistory, searchHistory } from "./history";
import { createSession, sessionReducer } from "./session";

describe("resolvePath", () => {
  it("resolves relative paths against the current directory", () => {
    expect(resolvePath(REPO, "projects")).toBe(`${REPO}/projects`);
    expect(resolvePath(REPO, "./projects/")).toBe(`${REPO}/projects`);
    expect(resolvePath(`${REPO}/projects`, "..")).toBe(REPO);
    expect(resolvePath(`${REPO}/projects`, "../experience")).toBe(`${REPO}/experience`);
  });

  it("expands ~ and keeps absolute paths", () => {
    expect(resolvePath(REPO, "~")).toBe(HOME);
    expect(resolvePath(REPO, "~/portfolio")).toBe(REPO);
    expect(resolvePath(REPO, "/Users")).toBe("/Users");
  });

  it("cannot climb above the root", () => {
    expect(resolvePath("/", "../../..")).toBe("/");
  });
});

describe("the virtual filesystem", () => {
  it("finds files and directories", () => {
    expect(lookup(REPO)?.type).toBe("dir");
    expect(lookup(`${REPO}/about.md`)?.type).toBe("file");
    expect(lookup(`${REPO}/projects/${resume.projects[0].slug}.md`)?.type).toBe("file");
    expect(lookup(`${REPO}/nope`)).toBeNull();
    expect(lookup(`${REPO}/about.md/inside`)).toBeNull();
  });

  it("shows the home directory as ~", () => {
    expect(displayPath(HOME)).toBe("~");
    expect(displayPath(REPO)).toBe("~/portfolio");
    expect(displayPath("/Users")).toBe("/Users");
  });

  it("knows where the git branch should show", () => {
    expect(isInsideRepo(REPO)).toBe(true);
    expect(isInsideRepo(`${REPO}/projects`)).toBe(true);
    expect(isInsideRepo(HOME)).toBe(false);
    expect(isInsideRepo(`${REPO}/.git`)).toBe(false);
  });
});

describe("highlight", () => {
  const styles = (input: string) =>
    highlight(input, REPO)
      .filter((span) => input.slice(span.start, span.end).trim() !== "")
      .map((span) => [input.slice(span.start, span.end), span.style]);

  it("covers the whole input with back-to-back spans", () => {
    const input = "  cat   about.md  ";
    const spans = highlight(input, REPO);
    expect(spans[0].start).toBe(0);
    expect(spans.at(-1)?.end).toBe(input.length);
    spans.slice(1).forEach((span, index) => expect(span.start).toBe(spans[index].end));
  });

  it("marks known commands and unknown words", () => {
    expect(styles("help")).toEqual([["help", "command"]]);
    expect(styles("hel")).toEqual([["hel", "unknown"]]);
    expect(styles("whoami")).toEqual([["whoami", "command"]]);
  });

  it("underlines arguments that are real paths", () => {
    expect(styles("cat about.md nope.md")).toEqual([
      ["cat", "command"],
      ["about.md", "path"],
      ["nope.md", "plain"],
    ]);
  });

  it("colors quoted text", () => {
    expect(styles(`projects "create-auth"`)).toEqual([
      ["projects", "command"],
      [`"create-auth"`, "string"],
    ]);
  });

  it("treats sudo as a precommand and checks the word after it", () => {
    expect(styles("sudo help")).toEqual([
      ["sudo", "precommand"],
      ["help", "command"],
    ]);
    expect(styles("sudo nope")).toEqual([
      ["sudo", "precommand"],
      ["nope", "unknown"],
    ]);
  });

  it("marks a bare directory as something you can cd into", () => {
    expect(styles("..")).toEqual([["..", "autodir"]]);
  });
});

describe("history", () => {
  it("skips blank lines, repeats and lines that start with a space", () => {
    expect(pushHistory([], "   ")).toEqual([]);
    expect(pushHistory(["help"], "help")).toEqual(["help"]);
    expect(pushHistory(["help"], " secret")).toEqual(["help"]);
    expect(pushHistory(["help"], "about  ")).toEqual(["help", "about"]);
  });

  it("walks to the nearest line with the typed prefix", () => {
    const history = ["help", "projects", "pwd", "about", "projects create-auth"];
    expect(searchHistory(history, "", history.length, -1)).toBe(4);
    expect(searchHistory(history, "p", history.length, -1)).toBe(4);
    expect(searchHistory(history, "p", 4, -1)).toBe(2);
    expect(searchHistory(history, "p", 2, 1)).toBe(4);
    expect(searchHistory(history, "p", 4, 1)).toBeNull();
    expect(searchHistory(history, "zzz", history.length, -1)).toBeNull();
  });

  it("survives corrupted storage", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("not json")).toEqual([]);
    expect(parseHistory('{"a":1}')).toEqual([]);
    expect(parseHistory('["help", 3, "about"]')).toEqual(["help", "about"]);
  });
});

describe("sessionReducer", () => {
  const ok = { outputs: [], exitCode: 0 };

  it("records a command with the prompt it was typed at", () => {
    const state = sessionReducer(createSession(), {
      type: "commit",
      input: "nope",
      result: { outputs: [], exitCode: 127 },
    });
    expect(state.entries).toHaveLength(1);
    expect(state.entries[0]).toMatchObject({ input: "nope", cwd: REPO, status: 0 });
    expect(state.lastExit).toBe(127);
    expect(state.history).toEqual(["nope"]);
  });

  it("keeps the failed status across an empty line", () => {
    let state = sessionReducer(createSession(), {
      type: "commit",
      input: "nope",
      result: { outputs: [], exitCode: 127 },
    });
    state = sessionReducer(state, { type: "commit", input: "", result: ok });
    expect(state.lastExit).toBe(127);
    expect(state.entries[1].status).toBe(127);
    expect(state.history).toEqual(["nope"]);
  });

  it("changes directory and remembers the previous one", () => {
    const state = sessionReducer(createSession(), {
      type: "commit",
      input: "cd projects",
      result: { ...ok, effects: [{ type: "cd", path: `${REPO}/projects` }] },
    });
    expect(state.cwd).toBe(`${REPO}/projects`);
    expect(state.previousCwd).toBe(REPO);
    // The entry keeps the directory the command was typed in.
    expect(state.entries[0].cwd).toBe(REPO);
  });

  it("empties the screen on clear but keeps history", () => {
    let state = sessionReducer(createSession(), {
      type: "commit",
      input: "help",
      result: ok,
      challengeId: "photograph",
    });
    state = sessionReducer(state, {
      type: "commit",
      input: "clear",
      result: { ...ok, effects: [{ type: "clear" }] },
      challengeId: "photograph",
    });
    expect(state.entries).toEqual([]);
    expect(state.history).toEqual(["help", "clear"]);
    expect(state.trails.photograph?.map((entry) => entry.input)).toEqual(["help", "clear"]);
  });

  it("ctrl+l clears the screen and keeps the challenge trail", () => {
    let state = sessionReducer(createSession(), {
      type: "commit",
      input: "ls -a",
      result: ok,
      challengeId: "photograph",
    });
    state = sessionReducer(state, { type: "clear" });
    expect(state.entries).toEqual([]);
    expect(state.trails.photograph?.map((entry) => entry.input)).toEqual(["ls -a"]);
  });

  it("reset-challenge forgets only that challenge and returns home", () => {
    let state = sessionReducer(createSession(), {
      type: "commit",
      input: "cd projects",
      result: { ...ok, effects: [{ type: "cd", path: `${REPO}/projects` }] },
      challengeId: "photograph",
    });
    state = sessionReducer(state, {
      type: "commit",
      input: "ls",
      result: ok,
      challengeId: "incident",
    });
    state = sessionReducer(state, { type: "reset-challenge", id: "photograph" });
    expect(state.trails.photograph).toEqual([]);
    expect(state.trails.incident?.map((entry) => entry.input)).toEqual(["ls"]);
    expect(state.entries).toHaveLength(2);
    expect(state.cwd).toBe(REPO);
    expect(state.previousCwd).toBeNull();
  });

  it("forgets history on request", () => {
    let state = sessionReducer(createSession(["help"]), {
      type: "commit",
      input: "history -c",
      result: { ...ok, effects: [{ type: "clear-history" }] },
    });
    expect(state.history).toEqual([]);
    state = sessionReducer(state, { type: "commit", input: "about", result: ok });
    expect(state.history).toEqual(["about"]);
  });

  it("does not record commands the site runs itself", () => {
    const state = sessionReducer(createSession(), {
      type: "commit",
      input: "neofetch",
      result: ok,
      record: false,
    });
    expect(state.history).toEqual([]);
    expect(state.entries).toHaveLength(1);
    expect(state.trails).toEqual({});
  });

  it("marks an interrupted line the way zsh does", () => {
    const state = sessionReducer(createSession(), { type: "interrupt", input: "half typed" });
    expect(state.lastExit).toBe(130);
    expect(state.entries[0]).toMatchObject({ input: "half typed", outputs: [] });
    expect(state.history).toEqual([]);
  });
});
