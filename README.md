# portfolio

My portfolio as a terminal. The page is a shell that looks like my own setup
(Ghostty, zsh, oh-my-zsh with the pixegami-agnoster prompt). You type a
command and press Enter to see part of the CV.

On first load the terminal types `neofetch` by itself and prints a welcome
card. From there, `help` lists every command, or start with `about`,
`experience` or `projects`.

Anything drawn in green is a command you can click instead of typing. On a
phone, a row of the same commands sits under the window.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4.
No backend, no Docker: the page is fully static.

## Using the terminal

The prompt is two lines. The first is the directory you are in, written as
`~/portfolio` at the start. The second is the user, the git branch, and the
input. A failed command turns the next prompt red.

Type and press Enter. An empty line does nothing. Only one command runs at a
time: `&&`, `|` and `;` are rejected. A name the shell does not know prints
`zsh: command not found`.

While you type, the rest of a known command appears in grey. Press the Right
arrow or End to accept it. Tab completes the command, and after that the
argument (`projects ` completes to a project name, `open ` to a link, `cd `
and `cat ` to a path). If several matches exist, Tab lists them. Up and Down
walk through commands you have already run.

| Key | What it does |
| --- | --- |
| Enter | run the line |
| Tab | complete the command or its argument |
| Right arrow, End | accept the grey suggestion |
| Up, Down | previous and next command from history |
| Ctrl+L | clear the screen, same as `clear` |
| Ctrl+C | cancel the line you are typing |
| Ctrl+U | delete the whole line |
| Ctrl+K | delete from the cursor to the end |
| Ctrl+A | move to the start of the line |
| Ctrl+E | move to the end, accepting the grey suggestion |
| Escape, then Tab | leave the terminal so Tab moves focus instead of completing |

`theme` remembers your choice in the browser. `history` does too.

## Commands

`help` prints this list inside the terminal. Square brackets mean the
argument is optional. Angle brackets mean it is required.

### About me

| Command | What it does |
| --- | --- |
| `about` | A short introduction: who I am and what I work on. `whoami` is the same command. |
| `experience` | Each role as a timeline, with what I shipped. |
| `projects` | Every project, as a card with its link and technologies. |
| `projects <name>` | One project. Names: `create-auth`, `graph-visualizer`. |
| `skills` | Languages, frameworks and tools, grouped and shown as chips. |
| `education` | Degrees and programs. |
| `certifications` | Certificates, with the issuer and date. |
| `volunteering` | Community work. |
| `contact` | Phone, email, LinkedIn, GitHub and LeetCode. |
| `resume` | Downloads the CV as `Ziad_Hamdy_Abdelhady_Resume.pdf`. |
| `open <target>` | Opens a link in a new tab. Targets: `github`, `linkedin`, `leetcode`, `stockpro`. |

### This shell

| Command | What it does |
| --- | --- |
| `help` | Lists the commands above, plus the keys. |
| `theme` | Lists the color themes and marks the active one. |
| `theme <name>` | Switches the whole site. Names: `ghostty` (the default), `tokyo-night`, `catppuccin`, `gruvbox`. |
| `neofetch` | The welcome card again: initials, a short fact sheet and the color palette. |
| `history` | Commands you have run in this browser, numbered. |
| `history -c` | Forgets that list. |
| `clear` | Clears the screen. |

### Files

The shell has a small read-only directory, so the path on the prompt is real.
You start in `~/portfolio`. Typing a directory name on its own, such as
`projects`, changes into it.

| Command | What it does |
| --- | --- |
| `ls` | Lists the current directory. |
| `ls -l` | The same list with permissions, size and date. `ll` is a shortcut for this. |
| `ls -a` | Includes hidden names, such as `.git`. |
| `ls -la` | Both of the above. `la` is a shortcut for this. |
| `ls <path>` | Lists a file or another directory. |
| `cd` | Goes back to the home directory. |
| `cd <dir>` | Changes directory. `cd -` returns to the previous one and prints where it landed. `cd ..` goes up. |
| `cat <file>` | Prints a file. `cat README.md` is the short guide, and `cat about.md` is the same text as `about`. |
| `pwd` | Prints the current directory. |

What you can open:

```
~/portfolio
├── README.md
├── about.md
├── skills.md
├── education.md
├── certifications.md
├── volunteering.md
├── contact.md
├── resume.pdf          cat tells you to run `resume` to download it
├── experience/
│   ├── sywa-ai.md
│   └── stockpro.md
└── projects/
    ├── create-auth.md
    └── graph-visualizer.md
```

`ls -a` also shows `.git`, and `cat .git/HEAD` prints the branch.

### Not listed by help

These answer the commands people try in a real shell. They change nothing.

| Command | What it does |
| --- | --- |
| `sudo <command>` | Refuses. You are not in the sudoers file. |
| `vim`, `vi`, `nvim` | Declines to open an editor inside the browser. |
| `rm <file>` | Refuses. The files are read-only. |
| `npx ziad-create-auth` | Describes the Create-Auth project. Any other package name is rejected. |
| `exit`, `logout`, `:q` | Refuses to close the tab. |
| `ssh <host>` | Refuses. There is no network. A GitHub host points at `open github`. |
| `docker ps` | Prints an empty container list. |
| `docker compose` | Refuses. The page is static and has no compose file. |
| `git status` | Prints a clean tree on `main`. |
| `git commit`, `git push` | Refuse. The tree is read-only, and the page is already public. |
| `cat ~/.zshrc` | A short zshrc in the home directory. `cd ..` then `ls -a` shows it. |
| `base64 -d <file>` | Decodes a base64 file in this shell. |
| `rot13 <file>` | Rotates the letters in a file by 13. |
| `hex -d <file>` | Decodes a hex file in this shell. |
| `capture <code>` | Opens something that `cat` will not. The code is not written down here. |

`git log` and `git show` are part of a challenge, and so is the `.zshrc` inside `~/portfolio`. That file is unlisted. The home `~/.zshrc` is the joke above. The full text of every egg is in `EASTER_EGGS.md`.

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

The script compiles `resume_ziad_hamdy_abdelhady.tex` into `public/resume.pdf`,
including the phone number.

`resume_ziad_hamdy_abdelhady.tex` stays on your machine. It is gitignored, so a
clone of the repository cannot rebuild the PDF until you put that file back
next to this README.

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
