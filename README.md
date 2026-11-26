# portfolio

My portfolio as a terminal. The page is a shell that looks like my own setup
(Ghostty, zsh, oh-my-zsh with the pixegami-agnoster prompt): type a command to
see part of my CV, or `help` to list them all.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4.
No backend, no Docker: the page is fully static.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Script              | What it does                                         |
| ------------------- | ---------------------------------------------------- |
| `pnpm dev`          | development server                                   |
| `pnpm build`        | production build                                     |
| `pnpm start`        | serve the production build                           |
| `pnpm lint`         | ESLint                                               |
| `pnpm test`         | unit tests for the shell logic (Vitest)              |
| `pnpm build:resume` | rebuild `public/resume.pdf` from the LaTeX source    |

## Commands

| About me                                  | This shell                 | Files                     |
| ----------------------------------------- | -------------------------- | ------------------------- |
| `about` (`whoami`)                        | `help`                     | `ls [-la] [path]`         |
| `experience`                              | `theme [name]`             | `cd [dir]`                |
| `projects [name]`                         | `neofetch`                 | `cat <file>`              |
| `skills`, `education`                     | `history [-c]`             | `pwd`                     |
| `certifications`, `volunteering`          | `clear`                    |                           |
| `contact`, `resume`, `open <target>`      |                            |                           |

Keys work as they do in zsh: Tab completes, Up and Down walk through history,
Right Arrow accepts the grey suggestion, Ctrl+L clears, Ctrl+C cancels the line.
Themes: `ghostty` (default), `tokyo-night`, `catppuccin`, `gruvbox`.

## Change the content

Everything shown comes from one file, `lib/resume.ts`. Edit it and every
command, the files under `ls`, the plain-text view and the page metadata follow.

To add a command, add an entry to one of the lists in `lib/commands/`. `help`
and tab completion are generated from that registry. If the command prints
something new, add an output kind in `lib/commands/types.ts` and a renderer in
`components/terminal/outputs/`.

## The résumé PDF

`resume` downloads `public/resume.pdf`. To rebuild it after editing
`resume_ziad_hamdy_abdelhady.tex`:

```bash
brew install tectonic   # once
pnpm build:resume
```

The script compiles a temporary copy of the `.tex` with the phone number
removed, and refuses to write the PDF if a phone number is still present. The
site itself never contains the number.

`resume_ziad_hamdy_abdelhady.tex` stays on your machine. It is gitignored
because it still contains the phone number, so a clone of the repository
cannot rebuild the PDF until you put that file back next to this README.

## Deploy

The app is a static Next.js site, so Vercel builds it with `pnpm build` and
needs no extra config. Name the Vercel project `ziad-hamdy`; that is the host
in `lib/site.ts` (`https://ziad-hamdy.vercel.app`), which the canonical URL,
sitemap, robots file and share image all use. The PDF in `public/` is already
built, so the deploy does not need LaTeX.

## Layout

```
app/                     page, layout, global styles and themes
components/terminal/     the terminal window, prompt and input
components/terminal/outputs/   one renderer per kind of command output
lib/resume.ts            the CV as data
lib/commands/            the commands and their registry
lib/shell/               tokenizer, highlighting, completion, history, virtual files
scripts/build-resume.sh  builds public/resume.pdf
```

## Accessibility

The terminal output is a live region, so screen readers announce results.
"plain view" in the title bar (and the skip link) opens the whole CV as an
ordinary document; the same document is what search engines and visitors
without JavaScript get. Animations are turned off for visitors who ask for
reduced motion. Escape followed by Tab moves focus out of the terminal.
