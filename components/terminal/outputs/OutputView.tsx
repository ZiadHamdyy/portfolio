import type { Output } from "@/lib/commands/types";
import { About } from "./About";
import { Capture } from "./Capture";
import { Certifications } from "./Certifications";
import { Contact } from "./Contact";
import { Education } from "./Education";
import { Experience } from "./Experience";
import { Help } from "./Help";
import { Ls } from "./Ls";
import { History, NotFound, Notice, OpenUsage, Text } from "./Messages";
import { Neofetch } from "./Neofetch";
import { Projects } from "./Projects";
import { Skills } from "./Skills";
import { ThemeList, ThemeSet } from "./Themes";
import { Volunteering } from "./Volunteering";

/** Turns one piece of command output into its renderer. */
export function OutputView({ output }: { output: Output }) {
  switch (output.kind) {
    case "text":
      return <Text lines={output.lines} tone={output.tone} rich={output.rich} />;
    case "not-found":
      return <NotFound command={output.command} suggestion={output.suggestion} />;
    case "notice":
      return <Notice text={output.text} link={output.link} />;
    case "about":
      return <About />;
    case "experience":
      return <Experience slug={output.slug} />;
    case "projects":
      return <Projects slug={output.slug} />;
    case "skills":
      return <Skills />;
    case "education":
      return <Education />;
    case "certifications":
      return <Certifications />;
    case "volunteering":
      return <Volunteering />;
    case "contact":
      return <Contact />;
    case "help":
      return <Help />;
    case "neofetch":
      return <Neofetch welcome={output.welcome} />;
    case "open-usage":
      return <OpenUsage />;
    case "themes":
      return <ThemeList current={output.current} />;
    case "theme-set":
      return <ThemeSet theme={output.theme} />;
    case "history":
      return <History items={output.items} />;
    case "ls":
      return <Ls groups={output.groups} long={output.long} />;
    case "capture":
      return <Capture />;
  }
}
