import { resume } from "@/lib/resume";
import { Bullets } from "./parts";

export function Education() {
  return (
    <div className="reveal max-w-[92ch] space-y-[1em] pt-[0.2em]">
      {resume.education.map((entry) => (
        <section key={entry.degree}>
          <header className="flex flex-wrap items-baseline gap-x-[2ch]">
            <h2 className="font-bold text-fg">{entry.degree}</h2>
            <span className="ml-auto text-muted">{entry.period}</span>
          </header>
          <p>
            <span className="text-ansi-yellow">{entry.school}</span>{" "}
            <span className="text-muted">· {entry.location}</span>
          </p>
          <Bullets items={entry.bullets} />
        </section>
      ))}
    </div>
  );
}
