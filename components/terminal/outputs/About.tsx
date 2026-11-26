import { resume } from "@/lib/resume";
import { Cmd } from "./parts";

export function About() {
  return (
    <div className="reveal max-w-[80ch]">
      <h2 className="font-bold text-fg">{resume.name}</h2>
      <p className="text-ansi-blue">{resume.title}</p>
      <p className="mt-[0.7em]">{resume.summary}</p>
      <p className="mt-[0.7em] text-muted">
        next: <Cmd command="experience" /> · <Cmd command="projects" /> ·{" "}
        <Cmd command="skills" /> · <Cmd command="contact" />
      </p>
    </div>
  );
}
