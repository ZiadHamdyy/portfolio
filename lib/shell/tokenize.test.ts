import { describe, expect, it } from "vitest";
import { tokenize } from "./tokenize";

const values = (input: string) => tokenize(input).map((token) => token.value);

describe("tokenize", () => {
  it("returns nothing for an empty or blank line", () => {
    expect(tokenize("")).toEqual([]);
    expect(tokenize("   \t ")).toEqual([]);
  });

  it("splits on any amount of whitespace", () => {
    expect(values("  projects   create-auth ")).toEqual(["projects", "create-auth"]);
  });

  it("records where each word sits in the input", () => {
    const [command, argument] = tokenize("cd  projects");
    expect([command.start, command.end]).toEqual([0, 2]);
    expect([argument.start, argument.end]).toEqual([4, 12]);
    expect(argument.raw).toBe("projects");
  });

  it("keeps quoted text together and drops the quotes from the value", () => {
    expect(values(`cat "my file.md" 'other one'`)).toEqual([
      "cat",
      "my file.md",
      "other one",
    ]);
  });

  it("reports the quoted ranges, quotes included", () => {
    const [, argument] = tokenize(`cat pre"mid dle"post`);
    expect(argument.value).toBe("premid dlepost");
    expect(argument.raw).toBe(`pre"mid dle"post`);
    expect(argument.quoted).toEqual([[7, 16]]);
  });

  it("lets a backslash escape a space or a quote", () => {
    expect(values(String.raw`cat my\ file.md`)).toEqual(["cat", "my file.md"]);
    expect(values(String.raw`echo \"hi\"`)).toEqual(["echo", `"hi"`]);
    expect(values(String.raw`echo "say \"hi\""`)).toEqual(["echo", `say "hi"`]);
  });

  it("treats an unterminated quote as running to the end of the line", () => {
    const tokens = tokenize(`cat "about me`);
    expect(tokens.map((token) => token.value)).toEqual(["cat", "about me"]);
    expect(tokens[1].end).toBe(13);
  });

  it("does not run past the input when it ends in a backslash", () => {
    const [token] = tokenize("abc\\");
    expect(token.value).toBe("abc");
    expect(token.end).toBe(4);
  });

  it("separates shell operators from words, even without spaces", () => {
    const tokens = tokenize("help&&about | cat;ls");
    expect(tokens.map((token) => [token.kind, token.value])).toEqual([
      ["word", "help"],
      ["operator", "&&"],
      ["word", "about"],
      ["operator", "|"],
      ["word", "cat"],
      ["operator", ";"],
      ["word", "ls"],
    ]);
  });

  it("leaves operator characters alone inside quotes", () => {
    expect(tokenize(`echo "a && b"`).map((token) => token.kind)).toEqual(["word", "word"]);
  });
});
