import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { resume } from "@/lib/resume";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { DEFAULT_THEME, THEME_IDS, THEME_STORAGE_KEY } from "@/lib/themes";
import "./globals.css";

// JetBrains Mono is the font Ghostty ships with, so the site matches the
// real terminal without asking visitors to install anything.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

// next/font pairs the web font with a resized Arial as its fallback, and
// Turbopack does so even with adjustFontFallback off. In a terminal a
// proportional font breaks every column, so only the web font's own name is
// passed on; the stack in globals.css continues with monospace fonts.
const fontVariable = {
  "--font-jetbrains-mono": jetbrainsMono.style.fontFamily.split(",")[0],
} as CSSProperties;

const title = `${resume.name} — ${resume.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s — ${resume.name}` },
  description: SITE_DESCRIPTION,
  applicationName: `${resume.name} — portfolio`,
  authors: [{ name: resume.name, url: SITE_URL }],
  creator: resume.name,
  keywords: [
    resume.name,
    "Ziad Hamdy",
    resume.title,
    "portfolio",
    "backend engineer",
    "distributed systems",
    "TypeScript",
    "Next.js",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "profile",
    title,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: resume.name,
    locale: "en_US",
    firstName: "Ziad",
    lastName: "Hamdy Abdelhady",
    username: "ZiadHamdyy",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_DESCRIPTION,
  },
  category: "portfolio",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#14161b",
  // Shrink the layout when the on-screen keyboard opens so the prompt stays visible.
  interactiveWidget: "resizes-content",
};

// Runs while the HTML is parsed, so a saved theme is applied before first paint.
const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(${JSON.stringify(THEME_IDS)}.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className="h-full antialiased"
      style={fontVariable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="h-full">{children}</body>
    </html>
  );
}
