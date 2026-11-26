import { resume } from "@/lib/resume";
import { HOST, USER } from "@/lib/shell/fs";
import { Logo } from "./Logo";
import { Cmd } from "./parts";

const currentJob = resume.experience.find((job) => job.current);
const languages = resume.skills.find((group) => group.category === "Programming Languages");

const FACTS: Array<[label: string, value: string]> = [
  ["name", resume.name],
  ["role", currentJob ? `${resume.title} @ ${currentJob.company}` : resume.title],
  ["focus", resume.focus.join(" · ")],
  ["languages", languages?.items.join(", ") ?? ""],
  ["education", `${resume.education[0].degree}, ${resume.education[0].school}`],
  ["shell", "zsh + oh-my-zsh (pixegami-agnoster)"],
  ["terminal", "Ghostty"],
  ["contact", resume.email],
];

const PALETTE = [
  ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"],
  [
    "bright-black",
    "bright-red",
    "bright-green",
    "bright-yellow",
    "bright-blue",
    "bright-magenta",
    "bright-cyan",
    "bright-white",
  ],
];

/** The welcome card: initials, a short fact sheet and the active palette. */
export function Neofetch({ welcome }: { welcome?: boolean }) {
  return (
    // On the welcome screen the hint and the prompt below it must stay in view,
    // so a small phone cuts the top of the card rather than the bottom.
    <div className="reveal pt-[0.5em]" data-scroll={welcome ? "end" : undefined}>
      <div className="flex flex-col gap-x-[4ch] gap-y-[0.8em] sm:flex-row sm:items-center">
        <Logo />

        <div className="min-w-0">
          <p>
            <span className="font-bold text-ansi-blue">{USER}</span>
            <span className="text-muted">@</span>
            <span className="font-bold text-ansi-blue">{HOST}</span>
          </p>
          <p className="text-ghost" aria-hidden="true">
            {"-".repeat(USER.length + HOST.length + 1)}
          </p>
          <dl className="reveal">
            {FACTS.map(([label, value]) => (
              <div key={label} className="flex gap-x-[1ch]">
                <dt className="w-[10ch] shrink-0 font-bold text-ansi-blue">{label}</dt>
                <dd className="min-w-0">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[0.7em]" aria-hidden="true">
            {PALETTE.map((row) => (
              <div key={row[0]} className="flex">
                {row.map((color) => (
                  <span
                    key={color}
                    className="h-[1.1em] w-[3ch]"
                    style={{ background: `var(--ansi-${color})` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {welcome && (
        <p className="mt-[1em]">
          Welcome. This portfolio is a shell: type <Cmd command="help" /> to see what it
          can do, or start with <Cmd command="about" />, <Cmd command="experience" /> or{" "}
          <Cmd command="projects" />.
        </p>
      )}
    </div>
  );
}
