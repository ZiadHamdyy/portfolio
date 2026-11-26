/**
 * Types and the loader for the portfolio CV.
 *
 * Edit content/resume.json and push. The resume workflow checks the file,
 * and the next deploy reads it. The PDF is still built from the LaTeX CV
 * with `pnpm build:resume`.
 */

import rawResume from "../content/resume.json";

/** Command arguments: `projects create-auth`, `open github`. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface SocialLink {
  id: string;
  label: string;
  /** Short form shown next to the label, without the protocol. */
  display: string;
  href: string;
}

export interface ExternalLink {
  label: string;
  href: string;
}

export interface Product {
  name: string;
  tagline: string;
  bullets: string[];
}

export interface Job {
  slug: string;
  role: string;
  company: string;
  /** Missing when the CV gives no dates for the role. */
  period?: string;
  location: string;
  summary: string;
  link?: ExternalLink;
  products?: Product[];
  technologies?: string[];
  current?: boolean;
}

export interface Education {
  degree: string;
  school: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ProjectFact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  name: string;
  link: ExternalLink;
  description: string[];
  facts?: ProjectFact[];
  technologies: string[];
  command?: string;
}

export interface Volunteering {
  role: string;
  organization: string;
  location: string;
  detail: string;
  description: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
}

export interface Resume {
  name: string;
  title: string;
  summary: string;
  focus: string[];
  email: string;
  phone: string;
  links: SocialLink[];
  experience: Job[];
  education: Education[];
  skills: SkillGroup[];
  projects: Project[];
  volunteering: Volunteering[];
  certifications: Certification[];
}

const RESUME_KEYS = [
  "name",
  "title",
  "summary",
  "focus",
  "email",
  "phone",
  "links",
  "experience",
  "education",
  "skills",
  "projects",
  "volunteering",
  "certifications",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function at(path: string, key: string): string {
  return path ? `${path}.${key}` : key;
}

function rejectUnknown(
  record: Record<string, unknown>,
  path: string,
  allowed: readonly string[],
  problems: string[],
) {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      problems.push(`${at(path, key)} is not a known field`);
    }
  }
}

function requireText(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
): string | undefined {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    problems.push(`${at(path, key)} is missing`);
    return undefined;
  }
  return value;
}

function optionalText(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
) {
  if (!(key in record)) return;
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    problems.push(`${at(path, key)} must be a non-empty string`);
  }
}

function requireSlug(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
): string | undefined {
  const value = requireText(record, key, path, problems);
  if (value !== undefined && !SLUG.test(value)) {
    problems.push(`${at(path, key)} must be lowercase words separated by hyphens`);
  }
  return value;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function requireUrl(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
) {
  const value = requireText(record, key, path, problems);
  if (value !== undefined && !isHttpUrl(value)) {
    problems.push(`${at(path, key)} must be an http(s) URL`);
  }
}

function claim(
  id: string,
  path: string,
  seen: Map<string, string>,
  problems: string[],
) {
  const previous = seen.get(id);
  if (previous) problems.push(`${path} duplicates ${previous}`);
  else seen.set(id, path);
}

function readObject(
  value: unknown,
  path: string,
  allowed: readonly string[],
  problems: string[],
): Record<string, unknown> | null {
  if (!isRecord(value)) {
    problems.push(`${path} must be an object`);
    return null;
  }
  rejectUnknown(value, path, allowed, problems);
  return value;
}

function requireStringList(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
) {
  const value = record[key];
  const where = at(path, key);
  if (!Array.isArray(value)) {
    problems.push(`${where} is missing`);
    return;
  }
  value.forEach((item, index) => {
    if (typeof item !== "string" || item.trim() === "") {
      problems.push(`${where}[${index}] is missing`);
    }
  });
}

function optionalStringList(
  record: Record<string, unknown>,
  key: string,
  path: string,
  problems: string[],
) {
  if (!(key in record)) return;
  requireStringList(record, key, path, problems);
}

function readExternalLink(value: unknown, path: string, problems: string[]) {
  const record = readObject(value, path, ["label", "href"], problems);
  if (!record) return;
  requireText(record, "label", path, problems);
  requireUrl(record, "href", path, problems);
}

function readSocialLink(
  value: unknown,
  path: string,
  problems: string[],
  ids: Map<string, string>,
) {
  const record = readObject(value, path, ["id", "label", "display", "href"], problems);
  if (!record) return;
  const id = requireSlug(record, "id", path, problems);
  if (id && SLUG.test(id)) claim(id, `${path}.id`, ids, problems);
  requireText(record, "label", path, problems);
  requireText(record, "display", path, problems);
  requireUrl(record, "href", path, problems);
}

function readProduct(value: unknown, path: string, problems: string[]) {
  const record = readObject(value, path, ["name", "tagline", "bullets"], problems);
  if (!record) return;
  requireText(record, "name", path, problems);
  requireText(record, "tagline", path, problems);
  requireStringList(record, "bullets", path, problems);
}

function readProducts(
  record: Record<string, unknown>,
  path: string,
  problems: string[],
) {
  const value = record.products;
  if (!Array.isArray(value)) {
    problems.push(`${path}.products is missing`);
    return;
  }
  value.forEach((item, index) => readProduct(item, `${path}.products[${index}]`, problems));
}

function readJob(
  value: unknown,
  path: string,
  problems: string[],
  slugs: Map<string, string>,
): { slug?: string; linked: boolean } {
  const record = readObject(
    value,
    path,
    [
      "slug",
      "role",
      "company",
      "period",
      "location",
      "summary",
      "link",
      "products",
      "technologies",
      "current",
    ],
    problems,
  );
  if (!record) return { linked: false };

  const slug = requireSlug(record, "slug", path, problems);
  if (slug && SLUG.test(slug)) claim(slug, `${path}.slug`, slugs, problems);
  requireText(record, "role", path, problems);
  requireText(record, "company", path, problems);
  requireText(record, "location", path, problems);
  requireText(record, "summary", path, problems);
  optionalText(record, "period", path, problems);
  optionalStringList(record, "technologies", path, problems);

  if ("link" in record) readExternalLink(record.link, `${path}.link`, problems);
  if ("products" in record) readProducts(record, path, problems);
  if ("current" in record && typeof record.current !== "boolean") {
    problems.push(`${path}.current must be true or false`);
  }

  return { slug, linked: "link" in record };
}

function readEducation(value: unknown, path: string, problems: string[]) {
  const record = readObject(
    value,
    path,
    ["degree", "school", "period", "location", "bullets"],
    problems,
  );
  if (!record) return;
  requireText(record, "degree", path, problems);
  requireText(record, "school", path, problems);
  requireText(record, "period", path, problems);
  requireText(record, "location", path, problems);
  requireStringList(record, "bullets", path, problems);
}

function readSkillGroup(value: unknown, path: string, problems: string[]) {
  const record = readObject(value, path, ["category", "items"], problems);
  if (!record) return;
  requireText(record, "category", path, problems);
  requireStringList(record, "items", path, problems);
}

function readFact(value: unknown, path: string, problems: string[]) {
  const record = readObject(value, path, ["label", "value"], problems);
  if (!record) return;
  requireText(record, "label", path, problems);
  requireText(record, "value", path, problems);
}

function readProject(
  value: unknown,
  path: string,
  problems: string[],
  slugs: Map<string, string>,
) {
  const record = readObject(
    value,
    path,
    ["slug", "name", "link", "description", "facts", "technologies", "command"],
    problems,
  );
  if (!record) return;

  const slug = requireSlug(record, "slug", path, problems);
  if (slug && SLUG.test(slug)) claim(slug, `${path}.slug`, slugs, problems);
  requireText(record, "name", path, problems);
  if ("link" in record) readExternalLink(record.link, `${path}.link`, problems);
  else problems.push(`${path}.link is missing`);
  requireStringList(record, "description", path, problems);
  requireStringList(record, "technologies", path, problems);
  optionalText(record, "command", path, problems);

  if ("facts" in record) {
    if (!Array.isArray(record.facts)) {
      problems.push(`${path}.facts is missing`);
    } else {
      record.facts.forEach((item, index) => readFact(item, `${path}.facts[${index}]`, problems));
    }
  }
}

function readVolunteering(value: unknown, path: string, problems: string[]) {
  const record = readObject(
    value,
    path,
    ["role", "organization", "location", "detail", "description"],
    problems,
  );
  if (!record) return;
  requireText(record, "role", path, problems);
  requireText(record, "organization", path, problems);
  requireText(record, "location", path, problems);
  requireText(record, "detail", path, problems);
  requireText(record, "description", path, problems);
}

function readCertification(value: unknown, path: string, problems: string[]) {
  const record = readObject(value, path, ["name", "issuer", "date"], problems);
  if (!record) return;
  requireText(record, "name", path, problems);
  requireText(record, "issuer", path, problems);
  requireText(record, "date", path, problems);
}

function readList(
  record: Record<string, unknown>,
  key: string,
  problems: string[],
  read: (item: unknown, path: string) => void,
): unknown[] | undefined {
  const value = record[key];
  if (!Array.isArray(value)) {
    problems.push(`${key} is missing`);
    return undefined;
  }
  value.forEach((item, index) => read(item, `${key}[${index}]`));
  return value;
}

/** Every problem in `value`, or an empty list when it matches {@link Resume}. */
export function resumeProblems(value: unknown): string[] {
  const problems: string[] = [];
  if (!isRecord(value)) {
    problems.push("must be an object");
    return problems;
  }

  rejectUnknown(value, "", RESUME_KEYS, problems);
  requireText(value, "name", "", problems);
  requireText(value, "title", "", problems);
  requireText(value, "summary", "", problems);
  requireText(value, "email", "", problems);
  requireText(value, "phone", "", problems);
  requireStringList(value, "focus", "", problems);

  const linkIds = new Map<string, string>();
  readList(value, "links", problems, (item, path) => readSocialLink(item, path, problems, linkIds));

  const jobSlugs = new Map<string, string>();
  readList(value, "experience", problems, (item, path) => {
    const job = readJob(item, path, problems, jobSlugs);
    if (job.linked && job.slug && SLUG.test(job.slug)) {
      claim(job.slug, `${path}.slug`, linkIds, problems);
    }
  });

  readList(value, "education", problems, (item, path) => readEducation(item, path, problems));
  readList(value, "skills", problems, (item, path) => readSkillGroup(item, path, problems));

  const projectSlugs = new Map<string, string>();
  readList(value, "projects", problems, (item, path) =>
    readProject(item, path, problems, projectSlugs),
  );
  readList(value, "volunteering", problems, (item, path) =>
    readVolunteering(item, path, problems),
  );
  readList(value, "certifications", problems, (item, path) =>
    readCertification(item, path, problems),
  );

  return problems;
}

export function parseResume(value: unknown): Resume {
  const problems = resumeProblems(value);
  if (problems.length > 0) {
    throw new Error(problems.map((problem) => `content/resume.json: ${problem}`).join("\n"));
  }
  return value as Resume;
}

export const resume: Resume = parseResume(rawResume);

/**
 * Places `open <target>` can go.
 * Each profile uses its `id`. A job with a `link` uses the job slug,
 * the company as the label, and the link href.
 */
export const openTargets: Array<{ id: string; label: string; href: string }> = [
  ...resume.links.map((link) => ({
    id: link.id,
    label: link.label,
    href: link.href,
  })),
  ...resume.experience.flatMap((job) =>
    job.link ? [{ id: job.slug, label: job.company, href: job.link.href }] : [],
  ),
];

export const RESUME_PDF = {
  href: "/resume.pdf",
  filename: "Ziad_Hamdy_Abdelhady_Resume.pdf",
};
