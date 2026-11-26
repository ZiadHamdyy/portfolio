import { describe, expect, it } from "vitest";
import { parseChallenge, trailsForChallenges } from "./storage";

const entry = {
  id: 1,
  cwd: "/Users/ziadhamdy/portfolio",
  status: 0,
  input: "ls -a",
  outputs: [{ kind: "ls", long: false, groups: [{ entries: [{ name: ".capture" }] }] }],
};

describe("parseChallenge", () => {
  it("ignores empty and broken storage", () => {
    expect(parseChallenge(null)).toEqual({ trails: {}, legacyTrail: [], signedIds: [] });
    expect(parseChallenge("not json")).toEqual({ trails: {}, legacyTrail: [], signedIds: [] });
    expect(parseChallenge('{"trail":"nope"}')).toEqual({ trails: {}, legacyTrail: [], signedIds: [] });
  });

  it("keeps a separate trail for each challenge", () => {
    const saved = parseChallenge(
      JSON.stringify({
        signedIds: ["incident"],
        trails: {
          photograph: [entry],
          incident: [{ ...entry, id: 2, input: "sudo ls", outputs: [{ kind: "text", lines: ["nope"] }] }],
          broken: [{ id: 3, cwd: "/tmp", status: 0, input: "nope", outputs: [{ kind: "ls", groups: [{}] }] }],
        },
      }),
    );
    expect(saved.signedIds).toEqual(["incident"]);
    expect(saved.trails.photograph?.map((item) => item.input)).toEqual(["ls -a"]);
    expect(saved.trails.incident?.map((item) => item.input)).toEqual(["sudo ls"]);
    expect(saved.trails.broken).toEqual([]);
  });

  it("copies an old shared log onto every challenge", () => {
    const saved = parseChallenge(JSON.stringify({ signed: true, trail: [entry, { id: 2 }] }));
    expect(saved.signedIds).toEqual(["photograph"]);
    expect(saved.legacyTrail.map((item) => item.input)).toEqual(["ls -a"]);
    expect(trailsForChallenges(saved, ["photograph", "incident"]).photograph).toEqual(saved.legacyTrail);
    expect(trailsForChallenges(saved, ["photograph", "incident"]).incident).toEqual(saved.legacyTrail);
  });

  it("keeps a list of signed challenge ids and drops anything else", () => {
    const saved = parseChallenge(JSON.stringify({ signedIds: ["palette", 3, "", "palette"] }));
    expect(saved.signedIds).toEqual(["palette"]);
  });
});
