"use client";

import { useTerminalActions } from "./TerminalActions";

const SHORTCUTS = [
  "help",
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "contact",
  "resume",
  "clear",
];

/** Tappable commands for phones, where typing in a terminal is a chore. CSS shows it on touch screens only. */
export function ShortcutRow() {
  const { run } = useTerminalActions();

  return (
    <nav className="shortcut-row" aria-label="Command shortcuts">
      {SHORTCUTS.map((command) => (
        <button
          key={command}
          type="button"
          className="shortcut"
          // Keep focus where it is, so the on-screen keyboard neither opens nor closes.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => run(command)}
        >
          {command}
        </button>
      ))}
    </nav>
  );
}
