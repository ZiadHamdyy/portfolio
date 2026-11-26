import { resume } from "@/lib/resume";

export function Volunteering() {
  return (
    <div className="reveal max-w-[92ch] space-y-[1em] pt-[0.2em]">
      {resume.volunteering.map((entry) => (
        <section key={entry.role}>
          <h2 className="font-bold text-fg">
            {entry.role} <span className="font-normal text-muted">@</span>{" "}
            <span className="text-ansi-yellow">{entry.organization}</span>
          </h2>
          <p className="text-muted">
            {entry.detail} · {entry.location}
          </p>
          <p className="mt-[0.5em]">{entry.description}</p>
        </section>
      ))}
    </div>
  );
}
