/**
 * One solved code per challenge. The trail never prints the photo challenge code.
 * The others are printed by the last command of that challenge.
 */
export const CODES = {
  photo: "portrait-darkroom-negative-zh",
  number: "+201114238267",
  terminal: "https://github.com/ziadhamdyy/my_terminal",
  nvim: "https://github.com/ziadhamdyy/nvim",
} as const;

export type ChallengeId = keyof typeof CODES;

/** Photo challenge code. The image route still checks this and nothing else. */
export const CAPTURE_CODE = CODES.photo;

/** Photograph served only when the request repeats the solved code. */
export function captureImageUrl(): string {
  return `/api/capture?key=${encodeURIComponent(CAPTURE_CODE)}`;
}

export function challengeForCode(code: string): ChallengeId | null {
  const normalized = code.trim().toLowerCase();
  const found = (Object.entries(CODES) as [ChallengeId, string][]).find(
    ([, value]) => value === normalized,
  );
  return found ? found[0] : null;
}

export function decodeBase64(input: string): string | null {
  const compact = input.replace(/\s+/g, "");
  if (compact.length === 0 || compact.length % 4 !== 0) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) return null;
  try {
    return atob(compact);
  } catch {
    return null;
  }
}

export function rot13(input: string): string {
  return input.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function decodeHex(input: string): string | null {
  const compact = input.replace(/\s+/g, "");
  if (compact.length === 0 || compact.length % 2 !== 0) return null;
  if (!/^[0-9a-fA-F]+$/.test(compact)) return null;
  let text = "";
  for (let i = 0; i < compact.length; i += 2) {
    text += String.fromCharCode(Number.parseInt(compact.slice(i, i + 2), 16));
  }
  return text;
}
