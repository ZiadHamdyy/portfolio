import { resume } from "@/lib/resume";
import { Cmd, ExternalLink } from "./parts";

export function Contact() {
  return (
    <div className="reveal pt-[0.2em]">
      <dl className="space-y-[0.3em]">
        <div className="grid gap-x-[2ch] sm:grid-cols-[10ch_1fr]">
          <dt className="text-ansi-cyan">phone</dt>
          <dd>
            <ExternalLink href={`tel:${resume.phone}`}>{resume.phone}</ExternalLink>
          </dd>
        </div>
        <div className="grid gap-x-[2ch] sm:grid-cols-[10ch_1fr]">
          <dt className="text-ansi-cyan">email</dt>
          <dd>
            <ExternalLink href={`mailto:${resume.email}`}>{resume.email}</ExternalLink>
          </dd>
        </div>
        {resume.links.map((link) => (
          <div key={link.id} className="grid gap-x-[2ch] sm:grid-cols-[10ch_1fr]">
            <dt className="text-ansi-cyan">{link.id}</dt>
            <dd>
              <ExternalLink href={link.href}>{link.display}</ExternalLink>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-[0.8em] text-muted">
        <Cmd command="open github" /> opens a profile in a new tab ·{" "}
        <Cmd command="resume" /> downloads my CV
      </p>
    </div>
  );
}
