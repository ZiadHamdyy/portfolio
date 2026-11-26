import { Arrow } from "@/components/Arrow";
import { resume, RESUME_PDF } from "@/lib/resume";

/**
 * The whole CV as ordinary HTML, rendered on the server.
 *
 * Search engines and people without JavaScript cannot type commands, so this
 * is what they get. It stays hidden until someone follows a link to #plain
 * (the "plain view" link or the skip link), or until JavaScript is off.
 */
export function PlainResume() {
  return (
    <section id="plain" tabIndex={-1} className="plain" aria-labelledby="plain-title">
      <div className="mx-auto max-w-[78ch]">
        <p className="plain-back mb-6">
          <a className="link" href="#terminal">
            <Arrow direction="left" /> Back to the terminal
          </a>
        </p>

        <h2 id="plain-title" className="plain-title">{resume.name}</h2>
        <p className="text-ansi-blue">{resume.title}</p>
        <p className="mt-2 flex flex-wrap gap-x-4">
          <a className="link" href={`tel:${resume.phone}`}>
            {resume.phone}
          </a>
          <a className="link" href={`mailto:${resume.email}`}>
            {resume.email}
          </a>
          {resume.links.map((link) => (
            <a key={link.id} className="link" href={link.href} rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
          <a className="link" href={RESUME_PDF.href} download={RESUME_PDF.filename}>
            Download PDF
          </a>
        </p>

        <h3>Summary</h3>
        <p>{resume.summary}</p>

        <h3>Experience</h3>
        {resume.experience.map((job) => (
          <article key={job.slug}>
            <h4>
              {job.role}, {job.company}
            </h4>
            <p className="text-muted">
              {job.period ? `${job.period} · ` : ""}
              {job.location}
            </p>
            <p>{job.summary}</p>
            {job.link && (
              <p>
                <a className="link" href={job.link.href} rel="noopener noreferrer">
                  {job.link.label}
                </a>
              </p>
            )}
            {job.products?.map((product) => (
              <div key={product.name}>
                <h5>
                  {product.name} — {product.tagline}
                </h5>
                <ul>
                  {product.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
            {job.technologies && <p>Technologies: {job.technologies.join(", ")}.</p>}
          </article>
        ))}

        <h3>Education</h3>
        {resume.education.map((entry) => (
          <article key={entry.degree}>
            <h4>
              {entry.degree}, {entry.school}
            </h4>
            <p className="text-muted">
              {entry.period} · {entry.location}
            </p>
            <ul>
              {entry.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}

        <h3>Skills</h3>
        <dl>
          {resume.skills.map((group) => (
            <div key={group.category} className="mb-1">
              <dt className="inline font-bold text-fg">{group.category}: </dt>
              <dd className="inline">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>

        <h3>Projects</h3>
        {resume.projects.map((project) => (
          <article key={project.slug}>
            <h4>
              {project.name}{" "}
              <a
                className="link font-normal"
                href={project.link.href}
                rel="noopener noreferrer"
              >
                {project.link.label}
              </a>
            </h4>
            <ul>
              {project.description.map((line) => (
                <li key={line}>{line}</li>
              ))}
              {project.facts?.map((fact) => (
                <li key={fact.label}>
                  {fact.label}: {fact.value}.
                </li>
              ))}
              <li>Used technologies: {project.technologies.join(", ")}.</li>
              {project.command && <li>Command: {project.command}</li>}
            </ul>
          </article>
        ))}

        <h3>Volunteering</h3>
        {resume.volunteering.map((entry) => (
          <article key={entry.role}>
            <h4>
              {entry.role}, {entry.organization}
            </h4>
            <p className="text-muted">
              {entry.detail} · {entry.location}
            </p>
            <p>{entry.description}</p>
          </article>
        ))}

        <h3>Certifications</h3>
        <ul>
          {resume.certifications.map((certification) => (
            <li key={certification.name}>
              {certification.name}, {certification.issuer} ({certification.date})
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
