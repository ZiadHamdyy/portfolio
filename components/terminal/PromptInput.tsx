"use client";

import type { ClipboardEvent, KeyboardEvent, RefObject } from "react";
import { CommandLine, type CursorState } from "./CommandLine";

export interface Line {
  value: string;
  /** Caret position in `value`. */
  cursor: number;
  /** True while a range of the line is selected, when no block cursor is drawn. */
  selecting: boolean;
}

export const EMPTY_LINE: Line = { value: "", cursor: 0, selecting: false };

/**
 * The live command line. A real textarea takes the typing, so paste, text
 * selection, IME and phone keyboards all behave normally. Its text is
 * transparent, and a mirror underneath draws the same characters with
 * highlighting, the block cursor and the autosuggestion.
 */
export function PromptInput({
  line,
  cwd,
  suggestion,
  cursorState,
  readOnly,
  inputRef,
  onEdit,
  onSelection,
  onKeyDown,
  onPaste,
  onFocusChange,
}: {
  line: Line;
  cwd: string;
  suggestion: string;
  cursorState: CursorState;
  readOnly: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onEdit: (value: string, cursor: number) => void;
  onSelection: (cursor: number, selecting: boolean) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
  onFocusChange: (focused: boolean) => void;
}) {
  return (
    <>
      <div className="input-mirror" aria-hidden="true">
        <CommandLine
          value={line.value}
          cwd={cwd}
          cursor={line.selecting ? undefined : { index: line.cursor, state: cursorState }}
          suggestion={suggestion}
        />
      </div>
      <textarea
        ref={inputRef}
        className="input-native"
        value={line.value}
        rows={1}
        readOnly={readOnly}
        aria-label="Terminal input. Type a command and press Enter. Type help to list the commands."
        aria-describedby="terminal-hint"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        onChange={(event) => onEdit(event.target.value, event.target.selectionStart)}
        onSelect={(event) => {
          const { selectionStart, selectionEnd } = event.currentTarget;
          onSelection(selectionStart, selectionStart !== selectionEnd);
        }}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
      />
    </>
  );
}
