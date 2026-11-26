import type { LsEntry, LsGroup } from "@/lib/commands/types";
import { USER } from "@/lib/shell/fs";

// The virtual files have no real timestamps; `ls -l` shows the day the site was built.
const MODIFIED = "Nov 26 18:00";

/** Directories are bold blue, as the real LSCOLORS and `ls -G` alias make them. */
function Name({ entry }: { entry: LsEntry }) {
  return entry.type === "dir" ? (
    <span className="font-bold text-ansi-blue">{entry.name}</span>
  ) : (
    <span>{entry.name}</span>
  );
}

function ShortListing({ entries }: { entries: LsEntry[] }) {
  const width = Math.max(...entries.map((entry) => entry.name.length)) + 2;
  return (
    <ul
      className="grid"
      style={{ gridTemplateColumns: `repeat(auto-fill, ${width}ch)` }}
    >
      {entries.map((entry) => (
        <li key={entry.name}>
          <Name entry={entry} />
        </li>
      ))}
    </ul>
  );
}

function LongListing({ entries }: { entries: LsEntry[] }) {
  const linkWidth = Math.max(...entries.map((entry) => String(entry.links).length));
  const sizeWidth = Math.max(...entries.map((entry) => String(entry.size).length));
  // 512-byte blocks, with files rounded up to whole 4K pages like APFS does.
  const blocks = entries.reduce(
    (total, entry) => total + (entry.type === "file" ? Math.ceil(entry.size / 4096) * 8 : 0),
    0,
  );

  return (
    <div className="overflow-x-auto whitespace-pre">
      <div>total {blocks}</div>
      {entries.map((entry) => (
        <div key={entry.name}>
          {entry.mode}
          {/* Narrow screens drop columns, least useful first, so a line still fits. */}
          <span className="hidden md:inline">
            {"  "}
            {String(entry.links).padStart(linkWidth)} {USER}
            {"  "}staff
          </span>
          {"  "}
          {String(entry.size).padStart(sizeWidth)}
          <span className="hidden sm:inline"> {MODIFIED}</span> <Name entry={entry} />
        </div>
      ))}
    </div>
  );
}

export function Ls({ groups, long }: { groups: LsGroup[]; long: boolean }) {
  return (
    <div className="space-y-[0.8em]">
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title && <div>{group.title}:</div>}
          {group.entries.length > 0 &&
            (long ? (
              <LongListing entries={group.entries} />
            ) : (
              <ShortListing entries={group.entries} />
            ))}
        </div>
      ))}
    </div>
  );
}
