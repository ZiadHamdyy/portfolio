/**
 * Single source of truth for everything the portfolio shows.
 * Content comes from resume_ziad_hamdy_abdelhady.tex. The phone number is
 * intentionally left out so it never ships to the browser.
 */

export interface SocialLink {
  id: "linkedin" | "github" | "leetcode";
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
  links: SocialLink[];
  experience: Job[];
  education: Education[];
  skills: SkillGroup[];
  projects: Project[];
  volunteering: Volunteering[];
  certifications: Certification[];
}

export const resume: Resume = {
  name: "Ziad Hamdy Abdelhady",
  title: "Software Engineer",
  summary:
    "I'm a Software Engineer experienced in designing scalable backend architectures and building production-grade distributed systems. Backed by strong computer science fundamentals and full-stack experience, I'm always driven to learn and build better systems.",
  focus: ["scalable backend architectures", "distributed systems"],
  email: "ziadhamdy667@gmail.com",
  links: [
    {
      id: "linkedin",
      label: "LinkedIn",
      display: "linkedin.com/in/ziad-hamdy-software-engineer",
      href: "https://www.linkedin.com/in/ziad-hamdy-software-engineer",
    },
    {
      id: "github",
      label: "GitHub",
      display: "github.com/ZiadHamdyy",
      href: "https://github.com/ZiadHamdyy",
    },
    {
      id: "leetcode",
      label: "LeetCode",
      display: "leetcode.com/u/ZiadHamdyy",
      href: "https://leetcode.com/u/ZiadHamdyy/",
    },
  ],
  experience: [
    {
      slug: "sywa-ai",
      role: "Software Engineer",
      company: "SYWA AI",
      period: "Sep '25 — Present",
      location: "Dubai, United Arab Emirates (Remote)",
      current: true,
      summary:
        "Full-stack software engineer specializing in cybersecurity solutions, automation, and threat intelligence. Designed and delivered production security products: ReconZero, AttackZero.",
      products: [
        {
          name: "ReconZero",
          tagline: "Threat Intelligence & Asset Monitoring Platform",
          bullets: [
            "Participated in building a multi-tenant threat intelligence platform monitoring compromised credentials, look-alike domains, SSL certificate changes, and subdomain takeovers across customer digital footprints.",
            "Built SSL/TLS certificate monitoring with live cert fetching, change detection, expiration alerts.",
            "Designed reseller multi-tenancy tooling: session-based customer impersonation, trusted-reseller verification bypass.",
          ],
        },
        {
          name: "AttackZero",
          tagline: "AI-Driven Autonomous Penetration Testing",
          bullets: [
            "Bootstrapped the Django app and findings sync pipeline (Pydantic validation, HTTP evidence fields).",
            "Implemented a human-in-the-loop refinement API allowing security engineers to resume agent sessions with targeted feedback to deepen or correct findings.",
            "Built Langfuse observability for the LangGraph agent harness: trace propagation, benchmark API client, pre-assigned trace IDs, and self-hosted Docker Compose stack.",
          ],
        },
      ],
    },
    {
      slug: "stockpro",
      role: "Freelance Software Engineer",
      company: "StockPro",
      location: "Saudi Arabia (Remote)",
      link: { label: "stockplus.cloud", href: "https://stockplus.cloud/" },
      summary:
        "Designed and built StockPro end-to-end, a multi-tenant web platform for SMEs that manages companies, branches, inventory, stores, purchasing, sales, payments, invoices (including ZATCA e-invoicing), reporting, user roles/permissions and audit logging.",
      technologies: [
        "TypeScript (full stack)",
        "NestJS",
        "React",
        "PostgreSQL",
        "Prisma ORM",
        "Redux Toolkit",
        "Docker",
        "Nginx",
      ],
    },
  ],
  education: [
    {
      degree: "Bachelor in Computer Science",
      school: "El Shorouk Academy",
      period: "Sep '22 — Jun '26",
      location: "Cairo, Egypt",
      bullets: [
        "Coursework: data structures, algorithms, databases, software engineering, operating systems, computer networks and Artificial Intelligence.",
      ],
    },
    {
      degree: "ALX Software Engineering Program",
      school: "Holberton School",
      period: "May '23 — Jul '24",
      location: "Cairo, Egypt",
      bullets: [
        "ALX is a 12 Month Software Engineering Program",
        "9 month foundations and 3 month Specialization in Back-end.",
      ],
    },
  ],
  skills: [
    {
      category: "Programming Languages",
      items: ["JavaScript", "TypeScript", "Python", "C", "Java"],
    },
    {
      category: "Backend Frameworks",
      items: ["Node.js", "Express.js", "Nest.js", "Flask", "FastAPI", "Django"],
    },
    {
      category: "Frontend Frameworks",
      items: [
        "ReactJS",
        "Next.js",
        "MUI",
        "Tailwind CSS",
        "Redux",
        "Redux ToolKit",
        "HTML5",
        "CSS3",
      ],
    },
    {
      category: "Databases",
      items: ["PostgreSQL", "MySQL", "MongoDB", "Prisma", "Neo4j"],
    },
    {
      category: "Design & Architecture",
      items: [
        "OOP",
        "SOLID Principles",
        "Data Structures",
        "Algorithms",
        "Design Patterns",
      ],
    },
    {
      category: "DevOps",
      items: [
        "Nginx",
        "Docker",
        "Kubernetes",
        "k3s",
        "Helm",
        "Terraform",
        "Linux",
      ],
    },
    {
      category: "Cloud",
      items: ["AWS", "Azure", "Cloudflare"],
    },
    {
      category: "Infrastructure",
      items: ["Redis", "Apache Kafka", "RabbitMQ"],
    },
  ],
  projects: [
    {
      slug: "create-auth",
      name: "Create-Auth",
      link: { label: "github.com/create-auth", href: "https://github.com/create-auth" },
      description: [
        "A tool that lets you create authentication with Node.js, Express.js project in just one command.",
        "It gives you flexibility to choose one, two, or all authentication methods.",
      ],
      facts: [
        {
          label: "Email & Password",
          value: "access/refresh tokens + email verification",
        },
        {
          label: "OAuth",
          value: "Google, GitHub, Facebook via Passport.js",
        },
      ],
      technologies: ["Node.js", "Express.js", "Prisma ORM", "Passport.js"],
      command: "npx ziad-create-auth",
    },
    {
      slug: "graph-visualizer",
      name: "Graph-visualizer",
      link: {
        label: "graph-visualizer-ziad-hamdy.vercel.app",
        href: "https://graph-visualizer-ziad-hamdy.vercel.app/",
      },
      description: [
        "An interactive graph visualization web application.",
        "It visualizes graph search and traversal algorithms to make them easier to understand and study.",
        "Support JSON data viewer for enhanced user experience.",
      ],
      facts: [
        {
          label: "Searching Algorithms",
          value: "DFS (Depth-First Search) and BFS (Breadth-First Search)",
        },
        {
          label: "Traversal Algorithms",
          value: "Pre-order, In-order and Post-order Traversal",
        },
      ],
      technologies: ["Next.js", "React.js", "Redux"],
    },
  ],
  volunteering: [
    {
      role: "Vice Head - Backend Development",
      organization: "DSC El Shorouk Academy",
      location: "Cairo (El Shorouk city)",
      detail: "Shorouk Academy — Student Activity, season 2024/2025",
      description:
        "Introduced new students to backend development fundamentals and practical tools like Node.js, Express, and databases.",
    },
  ],
  certifications: [
    {
      name: "12 Month ALX Software Engineering Program",
      issuer: "ALX Software Engineering Program",
      date: "Jul '24",
    },
    {
      name: "AWS Educate Introduction to Cloud 101",
      issuer: "Amazon Web Services Training and Certification",
      date: "Jul '25",
    },
    {
      name: "AWS Educate Getting Started with Networking",
      issuer: "Amazon Web Services Training and Certification",
      date: "Jul '25",
    },
    {
      name: "Vice Head - Backend Development, season 2024/2025",
      issuer: "DSC El Shorouk Academy",
      date: "Sep '25",
    },
  ],
};

/** Places `open <target>` can go. */
export const openTargets: Array<{ id: string; label: string; href: string }> = [
  ...resume.links.map((link) => ({
    id: link.id,
    label: link.label,
    href: link.href,
  })),
  { id: "stockpro", label: "StockPro", href: "https://stockplus.cloud/" },
];

export const RESUME_PDF = {
  href: "/resume.pdf",
  filename: "Ziad_Hamdy_Abdelhady_Resume.pdf",
};
