import { resume, type Project } from "@/lib/resume";
import { Chips, Cmd, ExternalLink } from "./parts";

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card max-w-[92ch]">
      <h2 className="card-legend">{project.name}</h2>

      <div className="space-y-[0.25em]">
        {project.description.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>

      {project.facts && (
        <dl className="mt-[0.7em] space-y-[0.2em]">
          {project.facts.map((fact) => (
            <div key={fact.label} className="sm:flex sm:gap-x-[2ch]">
              <dt className="shrink-0 text-ansi-cyan sm:w-[22ch]">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {project.command && (
        <p className="mt-[0.7em]">
          <span className="select-none text-ghost" aria-hidden="true">
            ${" "}
          </span>
          <Cmd command={project.command} />
        </p>
      )}

      <div className="mt-[0.7em]">
        <Chips items={project.technologies} color="var(--ansi-magenta)" />
      </div>

      <p className="mt-[0.7em]">
        <ExternalLink href={project.link.href}>{project.link.label}</ExternalLink>
      </p>
    </article>
  );
}

export function Projects({ slug }: { slug?: string }) {
  const projects = slug
    ? resume.projects.filter((project) => project.slug === slug)
    : resume.projects;

  return (
    <div className="reveal pt-[0.3em]">
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
      {!slug && (
        <p className="mt-[0.8em] text-muted">
          one at a time:{" "}
          {resume.projects.map((project, index) => (
            <span key={project.slug}>
              {index > 0 && " · "}
              <Cmd command={`projects ${project.slug}`} />
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
