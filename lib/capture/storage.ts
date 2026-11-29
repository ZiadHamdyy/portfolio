import type { Output } from "../commands/types";
import type { Entry } from "../shell/session";

/** Challenge progress. Separate from shell history so `clear` cannot wipe it. */
export const CHALLENGE_STORAGE_KEY = "portfolio:challenge";

export interface SavedChallenge {
  trails: Record<string, Entry[]>;
  /**
   * The one shared log from before each challenge kept its own. Empty once a
   * save has the per-challenge shape.
   */
  legacyTrail: Entry[];
  /** Challenge ids whose certificate has been signed. */
  signedIds: string[];
}

const EMPTY: SavedChallenge = { trails: {}, legacyTrail: [], signedIds: [] };
const TRAIL_LIMIT = 150;

/**
 * Reads a saved challenge. Anything that is not the shape this shell writes
 * is ignored, so a bad value cannot throw while the steps are counted.
 */
export function parseChallenge(raw: string | null): SavedChallenge {
  if (!raw) return EMPTY;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return EMPTY;
    const record = parsed as {
      trail?: unknown;
      trails?: unknown;
      signed?: unknown;
      signedIds?: unknown;
    };
    return {
      trails: parseTrails(record.trails),
      legacyTrail: Array.isArray(record.trail) ? record.trail.filter(isEntry).slice(-TRAIL_LIMIT) : [],
      signedIds: signedIdsFrom(record),
    };
  } catch {
    return EMPTY;
  }
}

/**
 * A save from the shared log is copied onto every challenge, so reloading
 * still shows the progress each one had earned. New commands are stored apart.
 */
export function trailsForChallenges(
  saved: SavedChallenge,
  ids: readonly string[],
): Record<string, Entry[]> {
  if (Object.keys(saved.trails).length > 0 || saved.legacyTrail.length === 0) return saved.trails;
  return Object.fromEntries(ids.map((id) => [id, saved.legacyTrail]));
}

function parseTrails(value: unknown): Record<string, Entry[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const trails: Record<string, Entry[]> = {};
  for (const [id, entries] of Object.entries(value)) {
    if (!id || !Array.isArray(entries)) continue;
    trails[id] = entries.filter(isEntry).slice(-TRAIL_LIMIT);
  }
  return trails;
}

/** Older saves stored one boolean, from when the photo challenge was the only challenge. */
function signedIdsFrom(record: { signed?: unknown; signedIds?: unknown }): string[] {
  if (Array.isArray(record.signedIds)) {
    const ids = record.signedIds.filter((id): id is string => typeof id === "string" && id.length > 0);
    return [...new Set(ids)];
  }
  return record.signed === true ? ["photo"] : [];
}

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<Entry>;
  return (
    typeof entry.id === "number" &&
    typeof entry.cwd === "string" &&
    typeof entry.status === "number" &&
    typeof entry.input === "string" &&
    Array.isArray(entry.outputs) &&
    entry.outputs.every(isOutput)
  );
}

function isOutput(value: unknown): value is Output {
  if (!value || typeof value !== "object") return false;
  const output = value as { kind?: unknown; lines?: unknown; groups?: unknown };
  if (output.kind === "text") {
    return Array.isArray(output.lines) && output.lines.every((line) => typeof line === "string");
  }
  if (output.kind === "ls") {
    return (
      Array.isArray(output.groups) &&
      output.groups.every((group) => {
        if (!group || typeof group !== "object") return false;
        const entries = (group as { entries?: unknown }).entries;
        return (
          Array.isArray(entries) &&
          entries.every(
            (item) =>
              !!item &&
              typeof item === "object" &&
              typeof (item as { name?: unknown }).name === "string",
          )
        );
      })
    );
  }
  return (
    output.kind === "not-found" ||
    output.kind === "notice" ||
    output.kind === "about" ||
    output.kind === "experience" ||
    output.kind === "projects" ||
    output.kind === "skills" ||
    output.kind === "education" ||
    output.kind === "certifications" ||
    output.kind === "volunteering" ||
    output.kind === "contact" ||
    output.kind === "help" ||
    output.kind === "neofetch" ||
    output.kind === "open-usage" ||
    output.kind === "themes" ||
    output.kind === "theme-set" ||
    output.kind === "history" ||
    output.kind === "capture"
  );
}
