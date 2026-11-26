import { resume } from "@/lib/resume";

export function Certifications() {
  return (
    <ul className="reveal max-w-[92ch] space-y-[0.6em] pt-[0.2em]">
      {resume.certifications.map((certification) => (
        <li key={certification.name} className="grid grid-cols-[7ch_1fr] gap-x-[2ch]">
          <span className="text-ansi-yellow">{certification.date}</span>
          <span>
            <span className="font-bold text-fg">{certification.name}</span>
            <br />
            <span className="text-muted">{certification.issuer}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
