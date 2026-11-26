"use client";

import { useState } from "react";
import { challengeProgress, challenges } from "@/lib/capture/challenges";
import type { Entry } from "@/lib/shell/session";
import { WindowControls } from "../terminal/WindowControls";

/** The challenge list. It opens from the Dock while the terminal stays minimized. */
export function CtfApp({
  trails,
  signedIds,
  onStart,
  onReset,
  onHide,
}: {
  trails: Record<string, Entry[]>;
  signedIds: readonly string[];
  onStart: (id: string) => void;
  onReset: (id: string) => void;
  onHide: () => void;
}) {
  const [full, setFull] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <div className="ctf-layer">
      <section
        className={full ? "ctf-window is-full" : "ctf-window"}
        aria-label="Capture the Flag"
      >
        <header className="relative flex h-[38px] flex-none items-center px-[14px] select-none">
          <WindowControls
            full={full}
            onClose={onHide}
            closeLabel="Close Capture the Flag"
            onMinimize={onHide}
            onToggleFull={() => setFull((current) => !current)}
          />
          <div className="pointer-events-none absolute inset-x-0 truncate px-[96px] text-center font-sans text-[13px] font-semibold text-muted">
            Capture the Flag
          </div>
        </header>
        <div className="ctf-body">
          <h2 className="ctf-title">Challenges</h2>
          <ul className="ctf-list">
            {challenges.map((challenge) => {
              const steps = challengeProgress(
                challenge.id,
                trails[challenge.id] ?? [],
                signedIds.includes(challenge.id),
              );
              const finished = steps.length > 0 && steps.every((step) => step.done);
              const started = steps.some((step) => step.done);
              const asking = confirming === challenge.id;
              return (
                <li key={challenge.id} className={finished ? "ctf-card is-finished" : "ctf-card"}>
                  <div>
                    <h3>{challenge.title}</h3>
                    <p>
                      {asking
                        ? "Reset this challenge? The steps go back to the start."
                        : challenge.summary}
                    </p>
                  </div>
                  <div className="ctf-actions">
                    {started &&
                      (asking ? (
                        <>
                          <button type="button" className="is-reset" onClick={() => setConfirming(null)}>
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="is-reset"
                            onClick={() => {
                              setConfirming(null);
                              onReset(challenge.id);
                            }}
                          >
                            Reset
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="is-reset"
                          onClick={() => setConfirming(challenge.id)}
                        >
                          Reset
                        </button>
                      ))}
                    <button
                      type="button"
                      className={finished ? "is-finished" : undefined}
                      onClick={() => onStart(challenge.id)}
                    >
                      {finished ? "Finished" : started ? "Resume" : "Start"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
