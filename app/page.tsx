import { Backdrop } from "@/components/Backdrop";
import { PlainResume } from "@/components/PlainResume";
import { Terminal } from "@/components/terminal/Terminal";
import { resume } from "@/lib/resume";
import { SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: resume.name,
  url: SITE_URL,
  jobTitle: resume.title,
  description: resume.summary,
  email: `mailto:${resume.email}`,
  telephone: resume.phone,
  sameAs: resume.links.map((link) => link.href),
  worksFor: resume.experience
    .filter((job) => job.current)
    .map((job) => ({ "@type": "Organization", name: job.company })),
  alumniOf: resume.education.map((entry) => ({
    "@type": "EducationalOrganization",
    name: entry.school,
  })),
  knowsAbout: resume.skills.flatMap((group) => group.items),
};

// With JavaScript off there is no terminal to type into: show the plain résumé instead.
const noScriptStyles =
  "main,.skip-link,.plain-back{display:none!important}" +
  "#plain{display:block!important;position:relative!important}" +
  "body{overflow:auto!important}";

export default function Home() {
  return (
    <>
      <a href="#plain" className="skip-link">
        Skip to the plain-text résumé
      </a>

      <Backdrop />

      <main className="relative z-10 flex h-dvh items-center justify-center sm:p-6 lg:p-10">
        <h1 className="sr-only">
          {resume.name} — {resume.title}
        </h1>
        <Terminal />
      </main>

      <PlainResume />

      <noscript>
        <style dangerouslySetInnerHTML={{ __html: noScriptStyles }} />
      </noscript>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
