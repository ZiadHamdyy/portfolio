import type { CSSProperties } from "react";
import { resume, type Job } from "@/lib/resume";
import { Bullets, Chips, ExternalLink } from "./parts";

/** The ref decoration `git log --decorate` would print next to a commit. */
function Decoration({ job }: { job: Job }) {
  if (job.current) {
    return (
      <span className="text-ansi-cyan">
        (HEAD -&gt; <span className="text-ansi-green">main</span>)
      </span>
    );
  }
  if (!job.period) {
    return <span className="text-ansi-yellow">(tag: freelance)</span>;
  }
  return null;
}

function JobItem({ job }: { job: Job }) {
  const node = job.current ? "var(--ansi-yellow)" : "var(--ansi-magenta)";

  return (
    <section className="timeline-item" style={{ "--node": node } as CSSProperties}>
      <header className="flex flex-wrap items-baseline gap-x-[2ch]">
        <h2 className="font-bold text-fg">
          {job.role} <span className="font-normal text-muted">@</span>{" "}
          <span className="text-ansi-yellow">{job.company}</span>
        </h2>
        <Decoration job={job} />
        {job.period && <span className="ml-auto text-muted">{job.period}</span>}
      </header>
      <p className="text-muted">{job.location}</p>

      <p className="mt-[0.6em] max-w-[88ch]">{job.summary}</p>
      {job.link && (
        <p>
          <ExternalLink href={job.link.href}>{job.link.label}</ExternalLink>
        </p>
      )}

      {job.products?.map((product) => (
        <div key={product.name} className="mt-[0.8em] max-w-[88ch]">
          <h3>
            <span className="font-bold text-ansi-green">{product.name}</span>{" "}
            <span className="text-muted">— {product.tagline}</span>
          </h3>
          <Bullets items={product.bullets} />
        </div>
      ))}

      {job.technologies && (
        <div className="mt-[0.7em]">
          <Chips items={job.technologies} color="var(--ansi-blue)" />
        </div>
      )}
    </section>
  );
}

/** Work history as a commit graph: newest on top, one node per role. */
export function Experience({ slug }: { slug?: string }) {
  const jobs = slug
    ? resume.experience.filter((job) => job.slug === slug)
    : resume.experience;

  return (
    <div className="reveal mt-[0.3em]">
      {jobs.map((job) => (
        <JobItem key={job.slug} job={job} />
      ))}
    </div>
  );
}
