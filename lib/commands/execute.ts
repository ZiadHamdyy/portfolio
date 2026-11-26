import { lookup, resolvePath } from "../shell/fs";
import { tokenize } from "../shell/tokenize";
import { completableNames, findCommand } from "./registry";
import { fail } from "./result";
import type { CommandResult, ShellEnv } from "./types";

/** Edit distance where swapping two neighbours ("hlep") counts as one mistake. */
function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const columns = b.length + 1;
  const distance = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: columns }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < columns; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      distance[i][j] = Math.min(
        distance[i - 1][j] + 1,
        distance[i][j - 1] + 1,
        distance[i - 1][j - 1] + cost,
      );
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) {
        distance[i][j] = Math.min(distance[i][j], distance[i - 2][j - 2] + 1);
      }
    }
  }
  return distance[rows - 1][columns - 1];
}

/** The command a typo most likely meant, if one is close enough to be sure. */
export function nearestCommand(name: string): string | undefined {
  const typed = name.toLowerCase();
  if (typed.length < 2) return undefined;

  const allowed = typed.length <= 4 ? 1 : 2;
  let best: { name: string; distance: number } | undefined;
  for (const candidate of completableNames) {
    const distance = editDistance(typed, candidate);
    if (distance <= allowed && (!best || distance < best.distance)) {
      best = { name: candidate, distance };
    }
  }
  if (best) return best.name;

  // Not a typo, but maybe the start of exactly one command.
  const startingWith = completableNames.filter((candidate) => candidate.startsWith(typed));
  return startingWith.length === 1 ? startingWith[0] : undefined;
}

/**
 * Runs one command line against the given shell state. Pure: anything that
 * has to happen in the browser comes back as `effects`.
 */
export function execute(input: string, env: ShellEnv): CommandResult {
  const tokens = tokenize(input);
  if (tokens.length === 0) return { outputs: [], exitCode: 0 };

  const operator = tokens.find((token) => token.kind === "operator");
  if (operator) {
    return fail(
      `zsh: \`${operator.value}\` is not supported in this shell, run one command at a time`,
    );
  }

  const [head, ...rest] = tokens;
  const name = head.value;
  const args = rest.map((token) => token.value);

  const command = findCommand(name);
  if (command) return command.run({ ...env, name, args });

  if (name !== "") {
    const path = resolvePath(env.cwd, name);
    const node = lookup(path);
    // oh-my-zsh turns on AUTO_CD: a bare directory name changes into it.
    if (node?.type === "dir" && args.length === 0) {
      return { outputs: [], exitCode: 0, effects: [{ type: "cd", path }] };
    }
    if (node?.type === "file") {
      return fail(`zsh: permission denied: ${name}`, 126);
    }
  }

  return {
    outputs: [{ kind: "not-found", command: name, suggestion: nearestCommand(name) }],
    exitCode: 127,
  };
}
