"use client";

import { createContext, useContext } from "react";

export interface TerminalActions {
  /** Runs a command as if the visitor had typed it and pressed Enter. */
  run: (command: string) => void;
}

export const TerminalActionsContext = createContext<TerminalActions>({
  run: () => {},
});

export function useTerminalActions(): TerminalActions {
  return useContext(TerminalActionsContext);
}
