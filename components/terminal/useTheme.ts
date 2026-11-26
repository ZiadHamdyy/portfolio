"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { DEFAULT_THEME, isThemeId, THEME_STORAGE_KEY, type ThemeId } from "@/lib/themes";

// The active theme lives on <html data-theme>, set before first paint by the
// inline script in app/layout.tsx. These helpers keep React in sync with it.

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readTheme(): ThemeId {
  const value = document.documentElement.dataset.theme;
  return isThemeId(value) ? value : DEFAULT_THEME;
}

function readServerTheme(): ThemeId {
  return DEFAULT_THEME;
}

function applyTheme(theme: ThemeId): void {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
}

export function setTheme(theme: ThemeId): void {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or blocked storage: the theme still applies for this visit.
  }
}

export function useTheme(): ThemeId {
  // In development, Strict Mode remounts once and React resets <html> to the
  // attributes in JSX, dropping what the inline script set. Put it back.
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeId(saved) && saved !== readTheme()) applyTheme(saved);
    } catch {
      // Storage unavailable: keep the default.
    }
  }, []);

  return useSyncExternalStore(subscribe, readTheme, readServerTheme);
}
