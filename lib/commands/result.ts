import type { CommandResult, Output } from "./types";

export function ok(...outputs: Output[]): CommandResult {
  return { outputs, exitCode: 0 };
}

export function errorText(...lines: string[]): Output {
  return { kind: "text", tone: "error", lines };
}

/** A failed command that only prints error lines. */
export function fail(lines: string | string[], exitCode = 1): CommandResult {
  return {
    outputs: [errorText(...(Array.isArray(lines) ? lines : [lines]))],
    exitCode,
  };
}
