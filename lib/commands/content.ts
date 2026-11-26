import { openTargets, resume, RESUME_PDF } from "../resume";
import { errorText, ok } from "./result";
import type { Command } from "./types";

const projectSlugs = resume.projects.map((project) => project.slug);
const targetIds = openTargets.map((target) => target.id);

export const contentCommands: Command[] = [
  {
    name: "about",
    aliases: ["whoami"],
    description: "who I am, in a few lines",
    category: "content",
    run: () => ok({ kind: "about" }),
  },
  {
    name: "experience",
    description: "where I have worked and what I shipped",
    category: "content",
    run: () => ok({ kind: "experience" }),
  },
  {
    name: "projects",
    args: "[name]",
    description: "things I have built",
    category: "content",
    complete: ({ args, current }) =>
      args.length === 0
        ? projectSlugs.filter((slug) => slug.startsWith(current.toLowerCase()))
        : [],
    run: ({ args }) => {
      if (args.length === 0) return ok({ kind: "projects" });

      const wanted = args[0].toLowerCase();
      const project = resume.projects.find(
        (candidate) =>
          candidate.slug === wanted || candidate.name.toLowerCase() === wanted,
      );
      if (!project) {
        return {
          exitCode: 1,
          outputs: [
            errorText(`projects: no such project: ${args[0]}`),
            {
              kind: "text",
              tone: "muted",
              rich: true,
              lines: [
                `available: ${projectSlugs.map((slug) => `\`projects ${slug}\``).join("  ")}`,
              ],
            },
          ],
        };
      }
      return ok({ kind: "projects", slug: project.slug });
    },
  },
  {
    name: "skills",
    description: "languages, frameworks and tools I work with",
    category: "content",
    run: () => ok({ kind: "skills" }),
  },
  {
    name: "education",
    description: "degrees and programs",
    category: "content",
    run: () => ok({ kind: "education" }),
  },
  {
    name: "certifications",
    description: "certificates I have earned",
    category: "content",
    run: () => ok({ kind: "certifications" }),
  },
  {
    name: "volunteering",
    description: "community work",
    category: "content",
    run: () => ok({ kind: "volunteering" }),
  },
  {
    name: "contact",
    description: "how to reach me",
    category: "content",
    run: () => ok({ kind: "contact" }),
  },
  {
    name: "resume",
    description: "download my CV as a PDF",
    category: "content",
    run: () => ({
      exitCode: 0,
      outputs: [
        {
          kind: "notice",
          text: "Downloading my CV as a PDF. If nothing happened:",
          link: { label: "open resume.pdf", href: RESUME_PDF.href },
        },
      ],
      effects: [
        { type: "download", href: RESUME_PDF.href, filename: RESUME_PDF.filename },
      ],
    }),
  },
  {
    name: "open",
    args: "<target>",
    description: `open ${targetIds.join(" | ")} in a new tab`,
    category: "content",
    complete: ({ args, current }) =>
      args.length === 0
        ? targetIds.filter((id) => id.startsWith(current.toLowerCase()))
        : [],
    run: ({ args }) => {
      if (args.length === 0) {
        return { exitCode: 1, outputs: [{ kind: "open-usage" }] };
      }

      const target = openTargets.find(
        (candidate) => candidate.id === args[0].toLowerCase(),
      );
      if (!target) {
        return {
          exitCode: 1,
          outputs: [
            errorText(`open: unknown target: ${args[0]}`),
            { kind: "open-usage" },
          ],
        };
      }

      return {
        exitCode: 0,
        outputs: [
          {
            kind: "notice",
            text: `Opening ${target.label} in a new tab. If it was blocked:`,
            link: { label: target.href, href: target.href },
          },
        ],
        effects: [{ type: "open-url", url: target.href }],
      };
    },
  },
];
