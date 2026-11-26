import type { HistoryItem, Output } from "@/lib/commands/types";
import { openTargets } from "@/lib/resume";
import { Cmd, ExternalLink, RichText } from "./parts";

type TextOutput = Extract<Output, { kind: "text" }>;

// Errors are not colored: zsh prints them in the normal text color, and the
// red cross on the next prompt is what marks the failure.
const TONE_CLASS: Record<NonNullable<TextOutput["tone"]>, string> = {
  plain: "",
  muted: "text-muted",
  error: "",
};

/** Plain lines, with their spacing kept, for messages and file contents. */
export function Text({ lines, tone = "plain", rich }: Omit<TextOutput, "kind">) {
  return (
    <div className={`whitespace-pre-wrap ${TONE_CLASS[tone]}`}>
      {lines.map((line, index) => (
        <div key={index}>{line === "" ? "\u00a0" : rich ? <RichText text={line} /> : line}</div>
      ))}
    </div>
  );
}

/** What zsh prints for an unknown command, plus a nudge in the right direction. */
export function NotFound({ command, suggestion }: { command: string; suggestion?: string }) {
  return (
    <div>
      <div>zsh: command not found: {command}</div>
      <div className="text-muted">
        {suggestion && (
          <>
            did you mean <Cmd command={suggestion} />?{" · "}
          </>
        )}
        <Cmd command="help" /> lists everything
      </div>
    </div>
  );
}

export function Notice({ text, link }: { text: string; link?: { label: string; href: string } }) {
  return (
    <p>
      {text}
      {link && (
        <>
          {" "}
          <ExternalLink href={link.href}>{link.label}</ExternalLink>
        </>
      )}
    </p>
  );
}

export function OpenUsage() {
  return (
    <div>
      <div>usage: open &lt;target&gt;</div>
      <ul className="mt-[0.2em]">
        {openTargets.map((target) => (
          <li key={target.id} className="grid grid-cols-[18ch_1fr] gap-x-[2ch]">
            <span>
              <Cmd command={`open ${target.id}`} />
            </span>
            <span className="truncate text-muted">
              {target.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function History({ items }: { items: HistoryItem[] }) {
  const width = String(items.at(-1)?.index ?? 0).length + 2;
  return (
    // The newest lines are the ones that matter, so a long list stays scrolled to its end.
    <ol className="whitespace-pre-wrap" data-scroll="end">
      {items.map((item) => (
        <li key={item.index}>
          <span className="select-none text-muted">
            {String(item.index).padStart(width)}
            {"  "}
          </span>
          {item.line}
        </li>
      ))}
    </ol>
  );
}
