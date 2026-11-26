"use client";

import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/Arrow";
import { useTerminalActions } from "../TerminalActions";

/** A command the visitor can click instead of typing. */
export function Cmd({ command, children }: { command: string; children?: ReactNode }) {
  const { run } = useTerminalActions();
  return (
    <button
      type="button"
      className="cmd-link"
      title={`Run ${command}`}
      onClick={() => run(command)}
    >
      {children ?? command}
    </button>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <a
      className="link"
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external && (
        <>
          {" "}
          <Arrow direction="up-right" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

const CHIP_COLORS = [
  "var(--ansi-blue)",
  "var(--ansi-green)",
  "var(--ansi-yellow)",
  "var(--ansi-magenta)",
  "var(--ansi-cyan)",
  "var(--ansi-red)",
];

/** Palette color for the nth group of chips, cycling through the six hues. */
export function chipColor(index: number): string {
  return CHIP_COLORS[index % CHIP_COLORS.length];
}

export function Chips({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="flex flex-wrap gap-x-[1ch] gap-y-[0.45em]">
      {items.map((item) => (
        <li key={item} className="chip" style={{ "--chip": color } as CSSProperties}>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A dash-bulleted list, the way plain-text notes are written in a terminal. */
export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-[0.25em] space-y-[0.25em]">
      {items.map((item) => (
        <li key={item} className="relative pl-[2ch]">
          <span className="absolute left-0 text-ghost" aria-hidden="true">
            -
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Text in which `backticked` words become clickable commands. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/g).map((part, index) =>
        index % 2 === 1 ? <Cmd key={index} command={part} /> : part,
      )}
    </>
  );
}
