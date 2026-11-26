import { CATEGORY_LABELS, commandsIn } from "@/lib/commands/registry";
import type { CommandCategory } from "@/lib/commands/types";
import { Arrow, type ArrowDirection } from "@/components/Arrow";
import { Cmd } from "./parts";

const CATEGORIES: CommandCategory[] = ["content", "shell", "files"];

// A key is either a label or an arrow key.
type Key = string | { arrow: ArrowDirection };

const KEYS: Array<{ keys: Key[]; action: string }> = [
  { keys: ["tab"], action: "complete" },
  { keys: ["shift", "tab"], action: "previous match" },
  { keys: [{ arrow: "up" }, { arrow: "down" }], action: "history" },
  { keys: [{ arrow: "right" }], action: "accept suggestion" },
  { keys: ["ctrl", "l"], action: "clear" },
  { keys: ["ctrl", "c"], action: "cancel" },
];

function KeyCap({ keyName }: { keyName: Key }) {
  if (typeof keyName === "string") return <kbd className="kbd">{keyName}</kbd>;
  return (
    <kbd className="kbd">
      <Arrow direction={keyName.arrow} />
      <span className="sr-only">{keyName.arrow} arrow</span>
    </kbd>
  );
}

/** Built from the command registry, so a new command shows up here on its own. */
export function Help() {
  return (
    <div className="reveal space-y-[0.9em] pt-[0.2em]">
      {CATEGORIES.map((category) => (
        <section key={category}>
          <h2 className="text-[0.85em] uppercase tracking-[0.14em] text-muted">
            {CATEGORY_LABELS[category]}
          </h2>
          <ul className="mt-[0.2em]">
            {commandsIn(category).map((command) => (
              <li
                key={command.name}
                className="grid gap-x-[2ch] sm:grid-cols-[19ch_1fr]"
              >
                <span>
                  <Cmd command={command.example ?? command.name}>{command.name}</Cmd>
                  {command.args && <span className="text-muted"> {command.args}</span>}
                </span>
                <span className="pl-[2ch] sm:pl-0">
                  {command.description}
                  {command.aliases && (
                    <span className="text-muted">
                      {" "}
                      (also: {command.aliases.join(", ")})
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="flex flex-wrap items-center gap-x-[2.5ch] gap-y-[0.4em] text-muted">
        {KEYS.map(({ keys, action }) => (
          <span key={action} className="inline-flex items-center gap-[0.6ch]">
            {keys.map((key, index) => (
              <KeyCap key={index} keyName={key} />
            ))}
            {action}
          </span>
        ))}
      </p>

      <p className="text-muted">Anything green is clickable, if you would rather not type.</p>
    </div>
  );
}
