import { resume } from "@/lib/resume";
import { chipColor, Chips } from "./parts";

export function Skills() {
  return (
    <div className="reveal space-y-[0.75em] pt-[0.2em]">
      {resume.skills.map((group, index) => (
        <section
          key={group.category}
          className="grid gap-x-[2ch] gap-y-[0.3em] sm:grid-cols-[25ch_1fr]"
        >
          <h2 className="text-fg">
            {/* The category's color as a marker, so the label itself stays readable. */}
            <span
              className="mr-[1ch] inline-block h-[0.85em] w-[0.5ch] rounded-[2px] align-[-0.08em]"
              style={{ background: chipColor(index) }}
              aria-hidden="true"
            />
            {group.category}
          </h2>
          <Chips items={group.items} color={chipColor(index)} />
        </section>
      ))}
    </div>
  );
}
