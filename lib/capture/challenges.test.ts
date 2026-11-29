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

describe("photo progress", () => {
  it("gives a plain listing no steps", () => {
    expect(done("photo", ["ls"])).toEqual([]);
  });

  it("checks a step only after the command that achieves it", () => {
    expect(done("photo", ["ls -a"])).toEqual(["found"]);
    expect(done("photo", ["cd .capture/photo"])).toEqual(["found", "enter"]);
    expect(done("photo", ["ls -a", "cd .capture/photo", "cat briefing.txt"])).toEqual([
      "found",
      "enter",
      "briefing",
    ]);
    expect(done("photo", ["cd .capture/photo", "base64 -d .shard1"])).toEqual([
      "found",
      "enter",
      "shard1",
    ]);
    expect(done("photo", ["cd .capture/photo/.portrait"])).toEqual(["found", "enter", "door1"]);
    expect(done("photo", ["cd .capture/photo/.portrait", "rot13 shard2"])).toEqual([
      "found",
      "enter",
      "door1",
      "shard2",
    ]);
    expect(
      done("photo", ["cd .capture/photo/.portrait", "rot13 shard2", "cd .darkroom"]),
    ).toContain("door2");
    expect(done("photo", ["cd .capture/photo/.portrait/.darkroom", "hex -d shard3"])).toEqual([
      "found",
      "enter",
      "door1",
      "door2",
      "shard3",
    ]);
    expect(done("photo", ["cd .capture/photo/.portrait/.darkroom/.negative"])).toContain(
      "file",
    );
  });

  it("opens the vault only for the right code, and the signature is the last step", () => {
    expect(done("photo", ["capture wrong"])).not.toContain("vault");
    expect(done("photo", ["capture portrait-darkroom-negative-zh"])).toContain("vault");
    expect(done("photo", ["capture portrait-darkroom-negative-zh"])).not.toContain("signed");
    expect(done("photo", ["capture portrait-darkroom-negative-zh"], true)).toContain("signed");
    expect(done("photo", ["ls"], true)).not.toContain("signed");
    expect(done("photo", ["capture https://github.com/ziadhamdyy/my_terminal"])).not.toContain(
      "vault",
    );
  });

  it("survives clear and disappears when that challenge is reset", () => {
    let state = play("photo", ["ls -a", "cd .capture/photo", "cat briefing.txt"]);
    state = play("terminal", ["cd ~/portfolio/.capture/terminal", "cat briefing.txt"], state);
    state = sessionReducer(state, {
      type: "commit",
      input: "clear",
      result: { outputs: [], exitCode: 0, effects: [{ type: "clear" }] },
      challengeId: "photo",
    });
    expect(state.entries).toEqual([]);
    expect(
      challengeProgress("photo", state.trails.photo ?? [], false)
        .filter((step) => step.done)
        .map((step) => step.id),
    ).toEqual(["found", "enter", "briefing"]);

    state = sessionReducer(state, { type: "reset-challenge", id: "photo" });
    expect(state.cwd).toBe(REPO);
    expect(
      challengeProgress("photo", state.trails.photo ?? [], true).every((step) => !step.done),
    ).toBe(true);
    expect(
      challengeProgress("terminal", state.trails.terminal ?? [], false)
        .filter((step) => step.done)
        .map((step) => step.id),
    ).toEqual(["found", "enter", "briefing"]);
  });
});

describe("terminal styles progress", () => {
  const solved = [
    "ls -a",
    "cd .capture/terminal",
    "cat briefing.txt",
    "hex -d protocol.hex",
    "base64 -d owner.b64",
    "rot13 repo.r13",
    "capture https://github.com/ziadhamdyy/my_terminal",
  ];

  it("ticks each shard only after the matching decode command", () => {
    expect(done("terminal", ["cd .capture/terminal", "cat briefing.txt"])).toEqual([
      "found",
      "enter",
      "briefing",
    ]);
    expect(done("terminal", solved.slice(0, 4))).toEqual(["found", "enter", "briefing", "protocol"]);
    expect(done("terminal", solved.slice(0, 6))).toEqual([
      "found",
      "enter",
      "briefing",
      "protocol",
      "owner",
      "repo",
    ]);
    expect(done("terminal", solved)).toContain("vault");
    expect(done("terminal", solved)).not.toContain("signed");
    expect(done("terminal", solved, true)).toContain("signed");
    expect(done("terminal", ["capture wrong"])).not.toContain("vault");
  });
});

describe("second private number progress", () => {
  const solved = [
    "ls -a",
    "cd .capture/number",
    "cat briefing.txt",
    "hex -d prefix.hex",
    "base64 -d middle.b64",
    "cat suffix.txt",
    "capture +201114238267",
  ];

  it("reveals and captures the phone number shards in order", () => {
    expect(done("number", ["cd .capture/number", "cat briefing.txt"])).toEqual([
      "found",
      "enter",
      "briefing",
    ]);
    expect(done("number", solved.slice(0, 4))).toEqual(["found", "enter", "briefing", "prefix"]);
    expect(done("number", solved.slice(0, 6))).toEqual([
      "found",
      "enter",
      "briefing",
      "prefix",
      "middle",
      "suffix",
    ]);
    expect(done("number", solved)).toContain("vault");
    expect(done("number", solved, true)).toContain("signed");
    expect(done("number", ["capture wrong"])).not.toContain("vault");
  });
});

describe("neovim config progress", () => {
  it("tracks style, host, repo, and final URL capture", () => {
    expect(done("nvim", ["cd .capture/nvim", "cat briefing.txt"])).toEqual([
      "found",
      "enter",
      "briefing",
    ]);
    expect(done("nvim", ["cd .capture/nvim", "cat styles.txt"])).toEqual(["found", "enter", "styles"]);
    expect(done("nvim", ["cd .capture/nvim", "base64 -d host.b64"])).toEqual([
      "found",
      "enter",
      "host",
    ]);
    expect(done("nvim", ["cd .capture/nvim", "rot13 repo.r13"])).toEqual(["found", "enter", "repo"]);
    expect(done("nvim", ["capture https://github.com/ziadhamdyy/nvim"])).toEqual(["vault"]);
    expect(done("nvim", ["capture wrong"])).not.toContain("vault");
    expect(done("nvim", ["capture https://github.com/ziadhamdyy/nvim"], true)).toEqual([
      "vault",
      "signed",
    ]);
  });
});
