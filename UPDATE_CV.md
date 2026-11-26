# Update the portfolio CV

The live site reads [content/resume.json](content/resume.json). Edit that file, check it, and push. Vercel rebuilds the site from the file on that push. You do not edit the React components for a normal CV change.

The PDF is a separate file. See [The PDF](#the-pdf) at the bottom.

## Steps

1. Edit [content/resume.json](content/resume.json). Copy an existing job, project, or link and change the text. Keep the field names. A misspelled key is rejected.
2. From the repo root, check the file:

   ```bash
   pnpm validate:resume
   ```

   A good file prints the Vitest summary and exits 0. A bad file stops with one or more lines like:

   ```text
   content/resume.json: projects[1].slug is missing
   ```

   Fix every line it prints, then run the command again.
3. Commit `content/resume.json` and push the branch you deploy from (usually `main`).
4. Wait for two things:
   - The **Resume** workflow on GitHub. It runs on that push because `content/resume.json` changed. It also runs on every pull request, and you can start it by hand from the Actions tab (the workflow is named Resume).
   - The Vercel deploy for the same push. That deploy is what updates [ziad-hamdy.vercel.app](https://ziad-hamdy.vercel.app). The workflow only checks the file. It does not deploy by itself.

If the workflow fails, open the failed job. The `pnpm validate:resume` step prints the same `content/resume.json: ...` lines you would see locally.

## What the JSON drives

| You change | The site shows it as |
| --- | --- |
| `name`, `title`, `summary`, `focus` | `about`, the welcome card, the page title |
| `experience` | `experience`, and `cat experience/<slug>.md` |
| `projects` | `projects` and `projects <slug>` |
| `skills`, `education`, `volunteering`, `certifications` | the command with the same name |
| `email`, `phone`, `links` | `contact` |
| a link `id` | `open <id>`, for example `open github` |
| a job that has a `link` | `open <job slug>`. The label is the company. `open stockpro` opens StockPro. |

`projects <slug>` is only for projects. A project link does not become an `open` target.

## Rules that make the check fail

- `slug` and link `id` are the words you type in the terminal. Use lowercase letters, digits, and single hyphens: `create-auth`, `sywa-ai`, `github`.
- Job slugs are unique. Project slugs are unique. Link ids are unique. A job that has a `link` cannot reuse a link `id`, because both become `open` targets.
- Every `href` is an `http` or `https` URL.
- Do not add a key the file does not already use. Optional keys you can leave out: `period`, `current`, `products`, `technologies` on a job, and `facts`, `command` on a project.
- `current: true` marks the job shown as the present role. Use a boolean, not the word `"true"`.

## The PDF

[public/resume.pdf](public/resume.pdf) is built from [resume_ziad_hamdy_abdelhady.tex](resume_ziad_hamdy_abdelhady.tex), not from the JSON. After you change the LaTeX file:

```bash
pnpm build:resume
```

That needs [tectonic](https://tectonic-typesetting.github.io) (`brew install tectonic`) and a network connection the first time. Commit `public/resume.pdf` with the `.tex` change and push. The `resume` command downloads that file.
