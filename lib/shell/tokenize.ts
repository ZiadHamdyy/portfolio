export interface Token {
  kind: "word" | "operator";
  /** Exactly what was typed, quotes included. */
  raw: string;
  /** The word after quotes and backslashes are resolved. */
  value: string;
  /** Position in the input, as [start, end). */
  start: number;
  end: number;
  /** [start, end) ranges of quoted text inside the word, quotes included. */
  quoted: Array<[number, number]>;
}

// Longest first, so `&&` is not read as two `&`.
const OPERATORS = ["&&", "||", ">>", "|", ";", ">", "<", "&"] as const;

function operatorAt(input: string, index: number): string | undefined {
  return OPERATORS.find((operator) => input.startsWith(operator, index));
}

function isSpace(char: string): boolean {
  return char === " " || char === "\t" || char === "\n";
}

/**
 * Splits a command line the way a shell does: on whitespace, keeping quoted
 * text together and treating a backslash as "take the next character as is".
 * An unterminated quote runs to the end of the line.
 */
export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const length = input.length;
  let i = 0;

  while (i < length) {
    if (isSpace(input[i])) {
      i += 1;
      continue;
    }

    const operator = operatorAt(input, i);
    if (operator) {
      tokens.push({
        kind: "operator",
        raw: operator,
        value: operator,
        start: i,
        end: i + operator.length,
        quoted: [],
      });
      i += operator.length;
      continue;
    }

    const start = i;
    const quoted: Array<[number, number]> = [];
    let value = "";

    while (i < length && !isSpace(input[i]) && !operatorAt(input, i)) {
      const char = input[i];

      if (char === "\\") {
        if (i + 1 < length) value += input[i + 1];
        i += 2;
        continue;
      }

      if (char === "'" || char === '"') {
        const quoteStart = i;
        i += 1;
        while (i < length && input[i] !== char) {
          if (char === '"' && input[i] === "\\" && i + 1 < length) {
            value += input[i + 1];
            i += 2;
            continue;
          }
          value += input[i];
          i += 1;
        }
        // Step over the closing quote when there is one.
        if (i < length) i += 1;
        quoted.push([quoteStart, i]);
        continue;
      }

      value += char;
      i += 1;
    }

    const end = Math.min(i, length);
    tokens.push({
      kind: "word",
      raw: input.slice(start, end),
      value,
      start,
      end,
      quoted,
    });
  }

  return tokens;
}
