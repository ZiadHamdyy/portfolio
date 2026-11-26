"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { StepProgress } from "@/lib/capture/challenges";
import { downloadCertificate } from "./certificate";

/** Steps of the running challenge, sitting to the right of the terminal. */
export function ProgressRail({
  title,
  steps,
  solution,
  onClose,
  onReset,
  onSigned,
}: {
  title: string;
  steps: StepProgress[];
  solution: readonly string[];
  onClose: () => void;
  onReset: () => void;
  onSigned: () => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"reset" | "giveup" | null>(null);
  const [givenUp, setGivenUp] = useState(false);
  const done = steps.filter((step) => step.done).length;
  const finished = steps.length > 0 && done === steps.length;
  const vault = steps.find((step) => step.id === "vault")?.done ?? false;
  const signed = steps.find((step) => step.id === "signed")?.done ?? false;

  useEffect(() => {
    if (!vault) {
      setName("");
      setError("");
    }
  }, [vault]);

  useEffect(() => {
    setGivenUp(false);
    setPending(null);
  }, [title]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!downloadCertificate(name, title)) {
      setError("A certificate needs a name.");
      return;
    }
    setError("");
    onSigned();
  }

  return (
    <aside className="progress-rail" aria-label="Challenge progress">
      <div className="progress-head">
        <h2>{finished ? "Finished" : "Progress"}</h2>
        <button type="button" onClick={onClose}>
          Close challenge
        </button>
      </div>
      <div className="progress-body">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={done}
          aria-label={`${done} of ${steps.length} steps`}
        >
          <span style={{ height: `${steps.length === 0 ? 0 : (done / steps.length) * 100}%` }} />
        </div>
        <ol className={givenUp ? "progress-steps is-detailed" : "progress-steps"}>
          {steps.map((step, index) => {
            const command = givenUp ? solution[index] : "";
            return (
              <li key={step.id} className={step.done ? "is-done" : undefined}>
                <span aria-hidden="true">{step.done ? "✓" : index + 1}</span>
                <div>
                  <p>{step.label}</p>
                  {command && <code>{command}</code>}
                </div>
              </li>
            );
          })}
        </ol>
        {vault && !signed && (
          <form className="capture-form" onSubmit={onSubmit}>
            <p>The vault is open. Write the name to print on the certificate.</p>
            <label>
              Name on the certificate
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={60}
                autoComplete="name"
                spellCheck={false}
              />
            </label>
            <button type="submit">Download certificate</button>
            {error && <p className="capture-error">{error}</p>}
          </form>
        )}
        {signed && <p className="progress-signed">Finished.</p>}
      </div>
      <div className="progress-reset">
        {pending === "reset" ? (
          <div className="progress-confirm" role="group" aria-label="Confirm reset">
            <p>Reset this challenge? The steps go back to the start.</p>
            <div>
              <button type="button" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setPending(null);
                  onReset();
                }}
              >
                Reset
              </button>
            </div>
          </div>
        ) : pending === "giveup" ? (
          <div className="progress-confirm" role="group" aria-label="Confirm give up">
            <p>Give up? Each step will show the command that completes it.</p>
            <div>
              <button type="button" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setPending(null);
                  setGivenUp(true);
                }}
              >
                Give up
              </button>
            </div>
          </div>
        ) : (
          <>
            {(givenUp || !finished) && (
              <button
                type="button"
                onClick={() => (givenUp ? setGivenUp(false) : setPending("giveup"))}
              >
                {givenUp ? "Hide solution" : "Give up"}
              </button>
            )}
            <button type="button" onClick={() => setPending("reset")}>
              Reset challenge
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
