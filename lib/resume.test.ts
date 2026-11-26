import { describe, expect, it } from "vitest";
import rawResume from "../content/resume.json";
import { openTargets, parseResume, resume, resumeProblems } from "./resume";

function validResume(): Record<string, unknown> {
  return {
    name: "Ada Lovelace",
    title: "Engineer",
    summary: "Builds systems.",
    focus: ["systems"],
    email: "ada@example.com",
    phone: "+1",
    links: [
      {
        id: "github",
        label: "GitHub",
        display: "github.com/ada",
        href: "https://github.com/ada",
      },
    ],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    volunteering: [],
    certifications: [],
  };
}

describe("resumeProblems", () => {
  it("accepts a resume with the fields the site reads", () => {
    expect(resumeProblems(validResume())).toEqual([]);
  });

  it("accepts content/resume.json", () => {
    expect(resumeProblems(rawResume)).toEqual([]);
  });

  it("names every problem, including a missing slug", () => {
    const value = validResume();
    value.projects = [{ name: "Tool" }];
    value.extra = true;
    expect(resumeProblems(value)).toEqual([
      "extra is not a known field",
      "projects[0].slug is missing",
      "projects[0].link is missing",
      "projects[0].description is missing",
      "projects[0].technologies is missing",
    ]);
  });

  it("rejects an unknown nested field, a bad url, and a duplicate slug", () => {
    const value = validResume();
    value.links = [
      {
        id: "github",
        label: "GitHub",
        display: "github.com/ada",
        href: "ftp://github.com/ada",
      },
    ];
    value.projects = [
      {
        slug: "tool",
        name: "Tool",
        link: { label: "site", href: "https://example.com" },
        description: ["One line."],
        technologies: ["TypeScript"],
        nickname: "t",
      },
      {
        slug: "tool",
        name: "Tool again",
        link: { label: "site", href: "https://example.com/2" },
        description: ["Another line."],
        technologies: ["TypeScript"],
      },
    ];

    expect(resumeProblems(value)).toEqual([
      "links[0].href must be an http(s) URL",
      "projects[0].nickname is not a known field",
      "projects[1].slug duplicates projects[0].slug",
    ]);
  });

  it("rejects a job slug that reuses a profile id", () => {
    const value = validResume();
    value.experience = [
      {
        slug: "github",
        role: "Engineer",
        company: "GitHub",
        location: "Remote",
        summary: "Shipped it.",
        link: { label: "site", href: "https://github.com" },
      },
    ];

    expect(resumeProblems(value)).toEqual(["experience[0].slug duplicates links[0].id"]);
  });

  it("throws one message that names the file", () => {
    expect(() => parseResume({ name: "Ada" })).toThrow(/^content\/resume\.json: /);
  });
});

describe("openTargets", () => {
  it("lists profiles, then jobs that have a link", () => {
    expect(openTargets.map((target) => target.id)).toEqual([
      ...resume.links.map((link) => link.id),
      ...resume.experience.flatMap((job) => (job.link ? [job.slug] : [])),
    ]);

    for (const link of resume.links) {
      expect(openTargets).toContainEqual({
        id: link.id,
        label: link.label,
        href: link.href,
      });
    }

    for (const job of resume.experience) {
      if (!job.link) continue;
      expect(openTargets).toContainEqual({
        id: job.slug,
        label: job.company,
        href: job.link.href,
      });
    }
  });
});
