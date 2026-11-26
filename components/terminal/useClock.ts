"use client";

import { useSyncExternalStore } from "react";

function subscribe(listener: () => void): () => void {
  const timer = window.setInterval(listener, 5_000);
  return () => window.clearInterval(timer);
}

function readClock(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

// The server cannot know the visitor's time, so it renders nothing and the
// clock appears once the page is running in the browser.
function readServerClock(): string {
  return "";
}

/** The visitor's local time as HH:MM, or "" before hydration. */
export function useClock(): string {
  return useSyncExternalStore(subscribe, readClock, readServerClock);
}
