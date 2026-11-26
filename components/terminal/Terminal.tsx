"use client";

import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { execute } from "@/lib/commands/execute";
import type { CommandResult, Effect } from "@/lib/commands/types";
import { applyCompletion, choiceLabel } from "@/lib/shell/complete";
import { displayPath, HOST, USER } from "@/lib/shell/fs";
import { HISTORY_STORAGE_KEY, parseHistory, searchHistory } from "@/lib/shell/history";
import {
  createSession,
  sessionReducer,
  type Entry,
  type SessionState,
} from "@/lib/shell/session";
import { suggest } from "@/lib/shell/suggest";
import { CommandLine } from "./CommandLine";
import { OutputView } from "./outputs/OutputView";
import { Prompt } from "./Prompt";
import { EMPTY_LINE, PromptInput, type Line } from "./PromptInput";
import { ShortcutRow } from "./ShortcutRow";
import { StatusBar } from "./StatusBar";
import { TerminalActionsContext, type TerminalActions } from "./TerminalActions";
import { setTheme, useTheme } from "./useTheme";

// The command the terminal types by itself when the page opens.
const BOOT_COMMAND = "neofetch";
const BOOT_RESULT: CommandResult = {
  outputs: [{ kind: "neofetch", welcome: true }],
  exitCode: 0,
};
const BOOT_START_MS = 500;
const BOOT_KEY_MS = 70;
const BOOT_ENTER_MS = 300;

// Space left above a command line that is scrolled to the top of the window.
const SCROLL_MARGIN_PX = 14;

const FINE_POINTER = "(pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function loadSession(): SessionState {
  if (typeof window === "undefined") return createSession();
  try {
    return createSession(parseHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY)));
  } catch {
    return createSession();
  }
}

/** The effects that touch the browser. The rest only change session state. */
function runBrowserEffect(effect: Effect): void {
  if (effect.type === "set-theme") {
    setTheme(effect.theme);
  } else if (effect.type === "open-url") {
    window.open(effect.url, "_blank", "noopener,noreferrer");
  } else if (effect.type === "download") {
    const anchor = document.createElement("a");
    anchor.href = effect.href;
    anchor.download = effect.filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
  }
}

/** A finished command in the scrollback. Memoized so typing does not re-render history. */
const EntryView = memo(function EntryView({ entry }: { entry: Entry }) {
  return (
    <div data-entry>
      <Prompt cwd={entry.cwd} status={entry.status}>
        <div className="input-mirror">
          <span className="sr-only">Command: </span>
          <CommandLine value={entry.input} cwd={entry.cwd} />
        </div>
      </Prompt>
      {entry.outputs.map((output, index) => (
        <div key={index} className="out">
          <OutputView output={output} />
        </div>
      ))}
    </div>
  );
});

export function Terminal() {
  const [session, dispatch] = useReducer(sessionReducer, undefined, loadSession);
  const [line, setLine] = useState<Line>(EMPTY_LINE);
  const [choices, setChoices] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const [booting, setBooting] = useState(true);
  const theme = useTheme();

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Caret position to put back into the textarea after the line was set from code.
  const caretRef = useRef<number | null>(null);
  // Where an Up/Down walk through history currently is, and what it filters by.
  const walkRef = useRef<{ index: number; prefix: string } | null>(null);
  // Set by Escape, so the next Tab leaves the terminal instead of completing.
  const releaseTabRef = useRef(false);
  // The pending "keep the prompt in view" frame, so a command can cancel it.
  const stickFrameRef = useRef(0);
  const runRef = useRef<(command: string) => void>(() => {});

  const atEnd = !line.selecting && line.cursor >= line.value.length;
  const suggestion =
    booting || !atEnd ? "" : suggest(line.value, session.history, session.cwd);

  // ---- helpers -----------------------------------------------------------

  function clearChoices() {
    setChoices((current) => (current.length > 0 ? [] : current));
  }

  /** Replaces the line from code. Any listed completions belonged to the old line. */
  function setEdit(value: string, cursor: number) {
    caretRef.current = cursor;
    setLine({ value, cursor, selecting: false });
    clearChoices();
  }

  function stickToBottom() {
    cancelAnimationFrame(stickFrameRef.current);
    stickFrameRef.current = requestAnimationFrame(() => {
      const body = bodyRef.current;
      if (body) body.scrollTop = body.scrollHeight;
    });
  }

  function submit(raw: string) {
    if (booting) return;
    const result: CommandResult =
      raw.trim() === ""
        ? { outputs: [], exitCode: 0 }
        : execute(raw, {
            cwd: session.cwd,
            previousCwd: session.previousCwd,
            history: session.history,
            theme,
          });

    dispatch({ type: "commit", input: raw, result });
    result.effects?.forEach(runBrowserEffect);
    walkRef.current = null;
    setEdit("", 0);
  }

  function walkHistory(direction: -1 | 1) {
    const { history } = session;
    const walk = walkRef.current ?? { index: history.length, prefix: line.value };
    const next = searchHistory(history, walk.prefix, walk.index, direction);

    if (next !== null) {
      walkRef.current = { index: next, prefix: walk.prefix };
      setEdit(history[next], history[next].length);
    } else if (direction === 1 && walkRef.current) {
      // Walked past the newest match: back to what was being typed.
      walkRef.current = null;
      setEdit(walk.prefix, walk.prefix.length);
    }
  }

  // ---- effects -----------------------------------------------------------

  // The welcome: the terminal types `neofetch` on its own, then runs it.
  useEffect(() => {
    const timers: number[] = [];
    const later = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(callback, delay));
    };
    const finish = () => {
      dispatch({ type: "commit", input: BOOT_COMMAND, result: BOOT_RESULT, record: false });
      setLine(EMPTY_LINE);
      setBooting(false);
    };

    if (window.matchMedia(REDUCED_MOTION).matches) {
      later(finish, 0);
    } else {
      for (let typed = 1; typed <= BOOT_COMMAND.length; typed += 1) {
        later(
          () =>
            setLine({
              value: BOOT_COMMAND.slice(0, typed),
              cursor: typed,
              selecting: false,
            }),
          BOOT_START_MS + typed * BOOT_KEY_MS,
        );
      }
      later(finish, BOOT_START_MS + BOOT_COMMAND.length * BOOT_KEY_MS + BOOT_ENTER_MS);
    }

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // On a desktop the prompt is ready to type into. On touch screens focusing
  // would pop the keyboard over the welcome screen, so wait for a tap.
  useEffect(() => {
    if (window.matchMedia(FINE_POINTER).matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(session.history));
    } catch {
      // Storage unavailable: history simply lasts for this visit only.
    }
  }, [session.history]);

  // After a command: show short output in full; for output taller than the
  // window, start at its command line so it reads from the top.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    // A keystroke just before Enter may still be waiting to scroll to the bottom.
    cancelAnimationFrame(stickFrameRef.current);

    const latest = body.querySelector<HTMLElement>("[data-entry]:last-child");
    const readsFromTop =
      latest !== null &&
      latest.offsetHeight > body.clientHeight * 0.8 &&
      !latest.querySelector('[data-scroll="end"]');

    if (readsFromTop) {
      const gap = latest.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTop += gap - SCROLL_MARGIN_PX;
    } else {
      body.scrollTop = body.scrollHeight;
    }
  }, [session.nextId]);

  // Put the caret where the last programmatic edit left it.
  useLayoutEffect(() => {
    const caret = caretRef.current;
    const input = inputRef.current;
    if (caret === null || !input) return;
    caretRef.current = null;
    input.setSelectionRange(caret, caret);
  });

  // Typing anywhere on the page goes to the prompt, like a focused terminal window.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (window.location.hash === "#plain") return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Space and Enter still activate a focused button or link.
      if (target?.closest("a, button") && (event.key === " " || event.key === "Enter")) return;
      if (event.key.length === 1 || event.key === "Backspace") inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Clickable commands in old output call the newest `submit`, without
  // re-rendering the whole scrollback every time it changes.
  useEffect(() => {
    runRef.current = (command: string) => {
      submit(command);
      if (window.matchMedia(FINE_POINTER).matches) {
        inputRef.current?.focus({ preventScroll: true });
      }
    };
  });
  const actions = useMemo<TerminalActions>(
    () => ({ run: (command) => runRef.current(command) }),
    [],
  );

  // ---- input handlers ----------------------------------------------------

  function handleEdit(value: string, cursor: number) {
    if (booting) return;
    walkRef.current = null;
    clearChoices();

    // Phone keyboards deliver Enter as a line break in the text.
    if (/[\r\n]/.test(value)) {
      submit(value.replace(/[\r\n]+/g, ""));
      return;
    }
    setLine({ value, cursor, selecting: false });
    stickToBottom();
  }

  function handleSelection(cursor: number, selecting: boolean) {
    if (booting) return;
    setLine((current) =>
      current.cursor === cursor && current.selecting === selecting
        ? current
        : { ...current, cursor, selecting },
    );
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const text = event.clipboardData.getData("text");
    // A one-line paste needs no help. Several lines are joined into one command.
    if (!/[\r\n]/.test(text)) return;
    event.preventDefault();
    if (booting) return;

    const { selectionStart, selectionEnd } = event.currentTarget;
    const flat = text.replace(/\s*[\r\n]+\s*/g, " ").trim();
    setEdit(
      line.value.slice(0, selectionStart) + flat + line.value.slice(selectionEnd),
      selectionStart + flat.length,
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (booting || event.nativeEvent.isComposing) return;

    const { key } = event;
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
    const ctrlOnly = event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;

    if (key === "Escape") {
      releaseTabRef.current = true;
      clearChoices();
      return;
    }
    const releaseTab = releaseTabRef.current;
    releaseTabRef.current = false;

    if (key === "Enter") {
      event.preventDefault();
      submit(line.value);
    } else if (key === "Tab" && plain) {
      if (releaseTab) return;
      event.preventDefault();
      const outcome = applyCompletion(line.value, line.cursor, session.cwd);
      if (outcome) {
        walkRef.current = null;
        setEdit(outcome.value, outcome.cursor);
        setChoices(outcome.choices);
        stickToBottom();
      }
    } else if (key === "ArrowUp" && plain) {
      event.preventDefault();
      walkHistory(-1);
    } else if (key === "ArrowDown" && plain) {
      event.preventDefault();
      walkHistory(1);
    } else if ((key === "ArrowRight" || key === "End") && plain && suggestion) {
      event.preventDefault();
      setEdit(line.value + suggestion, line.value.length + suggestion.length);
    } else if (ctrlOnly) {
      handleControlKey(event, key.toLowerCase());
    }
  }

  function handleControlKey(event: KeyboardEvent<HTMLTextAreaElement>, key: string) {
    if (key === "l") {
      event.preventDefault();
      dispatch({ type: "clear" });
      clearChoices();
    } else if (key === "c") {
      // With text selected, Ctrl+C is "copy" on Windows and Linux. Leave it alone.
      const { selectionStart, selectionEnd } = event.currentTarget;
      if (selectionStart !== selectionEnd || window.getSelection()?.toString()) return;
      event.preventDefault();
      dispatch({ type: "interrupt", input: line.value });
      walkRef.current = null;
      setEdit("", 0);
    } else if (key === "u") {
      event.preventDefault();
      setEdit("", 0);
    } else if (key === "k") {
      event.preventDefault();
      setEdit(line.value.slice(0, line.cursor), line.cursor);
    } else if (key === "a") {
      event.preventDefault();
      setEdit(line.value, 0);
    } else if (key === "e") {
      event.preventDefault();
      const value = line.value + suggestion;
      setEdit(value, value.length);
    }
  }

  function handleBodyClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest("a, button")) return;
    // Do not steal focus from someone selecting text to copy.
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  }

  // ---- render ------------------------------------------------------------

  return (
    <TerminalActionsContext value={actions}>
      <section id="terminal" tabIndex={-1} className="term-window" aria-label="Terminal">
        <header className="relative flex h-[38px] flex-none items-center px-[14px] select-none">
          <div className="flex gap-2" aria-hidden="true">
            <span className="traffic-light bg-[#ff5f57]" />
            <span className="traffic-light bg-[#febc2e]" />
            <span className="traffic-light bg-[#28c840]" />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 truncate px-[96px] text-center font-sans text-[13px] font-semibold text-muted"
            aria-hidden="true"
          >
            {USER}@{HOST}:{displayPath(session.cwd)}
          </div>
          <a
            href="#plain"
            className="ml-auto rounded-[4px] font-sans text-[12px] text-muted transition-colors hover:text-fg"
          >
            plain view
          </a>
        </header>

        <div ref={bodyRef} className="term-body" onClick={handleBodyClick}>
          <div role="log" aria-label="Terminal output">
            {session.entries.map((entry) => (
              <EntryView key={entry.id} entry={entry} />
            ))}
          </div>

          <Prompt cwd={session.cwd} status={session.lastExit}>
            <PromptInput
              line={line}
              cwd={session.cwd}
              suggestion={suggestion}
              cursorState={booting ? "solid" : focused ? "blink" : "hollow"}
              readOnly={booting}
              inputRef={inputRef}
              onEdit={handleEdit}
              onSelection={handleSelection}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocusChange={setFocused}
            />
          </Prompt>

          {choices.length > 0 && (
            <ul
              role="status"
              aria-label="Completions"
              className="mt-[0.2em] flex flex-wrap gap-x-[3ch] text-body"
            >
              {choices.map((choice) => (
                <li
                  key={choice}
                  className={choice.endsWith("/") ? "font-bold text-ansi-blue" : undefined}
                >
                  {choiceLabel(choice)}
                </li>
              ))}
            </ul>
          )}

          <p id="terminal-hint" className="sr-only">
            Press Tab to complete a command. Press Escape and then Tab to move focus out
            of the terminal. A plain-text résumé is linked at the top of the page.
          </p>
        </div>

        <ShortcutRow />
        <StatusBar theme={theme} />
      </section>
    </TerminalActionsContext>
  );
}
