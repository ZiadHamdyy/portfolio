import { describe, expect, it } from "vitest";
import { execute } from "../commands/execute";
import { REPO } from "../shell/fs";
import { createSession, sessionReducer, type SessionState } from "../shell/session";
import { CODES } from "./code";
import { challengeProgress, challenges } from "./challenges";

function play(id: string, lines: string[], start: SessionState = createSession()): SessionState {
  let state = start;
  for (const input of lines) {
    const result = execute(input, {
      cwd: state.cwd,
      previousCwd: state.previousCwd,
      history: state.history,
      theme: "ghostty",
    });
    state = sessionReducer(state, { type: "commit", input, result, challengeId: id });
  }
  return state;
}

function done(id: string, lines: string[], signed = false): string[] {
  const state = play(id, lines);
  return challengeProgress(id, state.trails[id] ?? [], signed)
    .filter((step) => step.done)
    .map((step) => step.id);
}

describe("give up", () => {
  it("explains every challenge, and the capture command uses that challenge's code", () => {
    for (const challenge of challenges) {
      expect(challenge.solution, challenge.id).toHaveLength(challenge.steps.length);
      const commands = challenge.solution.filter((command) => command !== "");
      expect(commands.length, challenge.id).toBeGreaterThan(0);
      expect(commands.at(-1), challenge.id).toBe(`capture ${CODES[challenge.id]}`);
    }
  });
});

describe("photograph progress", () => {
  it("gives a plain listing no steps", () => {
    expect(done("photograph", ["ls"])).toEqual([]);
  });

  it("checks a step only after the command that achieves it", () => {
    expect(done("photograph", ["ls -a"])).toEqual(["found"]);
    expect(done("photograph", ["ls -a", "cat .capture/briefing.txt"])).toEqual(["found", "briefing"]);
    expect(done("photograph", ["base64 -d .capture/.shard1"])).toEqual(["found", "shard1"]);
    expect(done("photograph", ["cd .capture/vault/.portrait"])).toEqual(["found", "door1"]);
    expect(done("photograph", ["cd .capture/vault/.portrait", "rot13 shard2"])).toEqual([
      "found",
      "door1",
      "shard2",
    ]);
    expect(done("photograph", ["cd .capture/vault/.portrait", "rot13 shard2", "cd .darkroom"])).toContain(
      "door2",
    );
    expect(done("photograph", ["cd .capture/vault/.portrait/.darkroom", "hex -d shard3"])).toEqual([
      "found",
      "door1",
      "door2",
      "shard3",
    ]);
    expect(done("photograph", ["cd .capture/vault/.portrait/.darkroom/.negative"])).toContain("file");
  });

  it("opens the vault only for the right code, and the signature is the last step", () => {
    expect(done("photograph", ["capture wrong"])).not.toContain("vault");
    expect(done("photograph", ["capture portrait-darkroom-negative-zh"])).toContain("vault");
    expect(done("photograph", ["capture portrait-darkroom-negative-zh"])).not.toContain("signed");
    expect(done("photograph", ["capture portrait-darkroom-negative-zh"], true)).toContain("signed");
    expect(done("photograph", ["ls"], true)).not.toContain("signed");
    expect(done("photograph", ["capture refused-unsaved-readonly-reported"])).not.toContain("vault");
  });

  it("survives clear and disappears when that challenge is reset", () => {
    let state = play("photograph", ["ls -a", "cat .capture/briefing.txt"]);
    state = play("incident", ["cat .capture/incident/briefing.txt"], state);
    state = sessionReducer(state, {
      type: "commit",
      input: "clear",
      result: { outputs: [], exitCode: 0, effects: [{ type: "clear" }] },
      challengeId: "photograph",
    });
    expect(state.entries).toEqual([]);
    expect(
      challengeProgress("photograph", state.trails.photograph ?? [], false)
        .filter((step) => step.done)
        .map((step) => step.id),
    ).toEqual(["found", "briefing"]);

    state = sessionReducer(state, { type: "reset-challenge", id: "photograph" });
    expect(state.cwd).toBe(REPO);
    expect(
      challengeProgress("photograph", state.trails.photograph ?? [], true).every((step) => !step.done),
    ).toBe(true);
    expect(
      challengeProgress("incident", state.trails.incident ?? [], false)
        .filter((step) => step.done)
        .map((step) => step.id),
    ).toEqual(["briefing"]);
  });
});

describe("incident progress", () => {
  const solved = [
    "cat .capture/incident/briefing.txt",
    "sudo ls",
    "cat .capture/incident/report.txt",
    "vim",
    "cat .capture/incident/editor.txt",
    "rm editor.txt",
    "cat .capture/incident/readonly.txt",
    "npx ziad-create-auth",
    "capture refused-unsaved-readonly-reported",
  ];

  it("ticks each step only after the command that achieves it", () => {
    expect(done("incident", ["sudo"])).not.toContain("sudo");
    expect(done("incident", ["cat .capture/incident/briefing.txt"])).toEqual(["briefing"]);
    expect(done("incident", solved.slice(0, 2))).toEqual(["briefing", "sudo"]);
    expect(done("incident", solved.slice(0, 4))).toEqual(["briefing", "sudo", "report", "vim"]);
    expect(done("incident", solved.slice(0, 8))).toEqual([
      "briefing",
      "sudo",
      "report",
      "vim",
      "editor",
      "rm",
      "lock",
      "npx",
    ]);
    expect(done("incident", solved)).toContain("vault");
    expect(done("incident", solved)).not.toContain("signed");
    expect(done("incident", solved, true)).toContain("signed");
    expect(done("incident", ["capture wrong"])).not.toContain("vault");
  });
});

describe("branch progress", () => {
  it("follows git log into the commit that is not in the work tree", () => {
    expect(done("branch", ["cd ~", "git log"])).not.toContain("log");
    expect(done("branch", ["cat .capture/branch/briefing.txt", "git log"])).toEqual(["briefing", "log"]);
    expect(done("branch", ["git show 91ab340:notes/other.md"])).toEqual(["show"]);
    expect(done("branch", ["git show archive:.flag"])).toEqual(["flag"]);
    expect(done("branch", ["git show archive:.flag", "capture archive-not-head"])).toEqual(["flag", "vault"]);
    expect(done("branch", ["capture wrong"])).not.toContain("vault");
    expect(done("branch", ["capture archive-not-head"], true)).toEqual(["vault", "signed"]);
  });
});

describe("palette progress", () => {
  it("counts a theme only after it is switched to", () => {
    expect(done("palette", ["theme"])).toEqual([]);
    expect(done("palette", ["cat .capture/palette/briefing.txt", "theme ghostty"])).toEqual([
      "briefing",
      "ghostty",
    ]);
    expect(
      done("palette", ["theme ghostty", "theme tokyo-night", "theme catppuccin", "theme gruvbox"]),
    ).toEqual(["ghostty", "tokyo", "catppuccin", "gruvbox"]);
    expect(done("palette", ["capture default-night-mocha-retro"])).toEqual(["vault"]);
    expect(done("palette", ["capture wrong"])).not.toContain("vault");
    expect(done("palette", ["capture default-night-mocha-retro"], true)).toContain("signed");
  });
});

describe("planted history progress", () => {
  it("reads the old history file, then the shell file it names", () => {
    expect(done("history", ["cat .capture/history/briefing.txt"])).toEqual(["briefing"]);
    expect(done("history", ["cat ~/.zsh_history"])).toEqual(["planted"]);
    expect(done("history", ["source .zshrc"])).toEqual(["recovered"]);
    expect(done("history", ["cat .zshrc"])).toEqual(["recovered"]);
    expect(done("history", ["source .zshrc", "capture planted-alias"])).toEqual(["recovered", "vault"]);
    expect(done("history", ["capture wrong"])).not.toContain("vault");
    expect(done("history", ["capture planted-alias"], true)).toEqual(["vault", "signed"]);
  });
});
