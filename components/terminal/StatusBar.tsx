"use client";

import type { ReactNode } from "react";
import { Arrow } from "@/components/Arrow";
import type { ThemeId } from "@/lib/themes";
import { HOST } from "@/lib/shell/fs";
import { useClock } from "./useClock";

const HINTS: Array<{ keys: ReactNode; action: string }> = [
  { keys: "tab", action: "complete" },
  { keys: "S-tab", action: "previous" },
  {
    keys: (
      <>
        <Arrow direction="up" />
        <Arrow direction="down" />
      </>
    ),
    action: "history",
  },
  { keys: <Arrow direction="right" />, action: "accept" },
  { keys: "^L", action: "clear" },
];

/** A tmux-style status line built from the same powerline segments as the prompt. */
export function StatusBar({ theme }: { theme: ThemeId }) {
  const clock = useClock();

  return (
    <div className="statusbar" aria-hidden="true">
      <span className="seg seg-session">{HOST}</span>
      <span className="pl-[calc(1.2ch+var(--arrow-w))] text-body">0:zsh*</span>

      <span className="flex-1" />

      <span className="hidden items-center gap-[2ch] pr-[1.5ch] md:flex">
        {HINTS.map((hint) => (
          <span key={hint.action}>
            <span className="text-body">{hint.keys}</span> {hint.action}
          </span>
        ))}
      </span>

      <span className="seg seg-rev seg-theme">{theme}</span>
      <span className="seg seg-rev seg-clock">{clock || "--:--"}</span>
    </div>
  );
}
