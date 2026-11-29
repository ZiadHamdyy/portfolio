# Easter eggs

Hidden replies in the terminal. None of these are challenges. They are missing from `help` and from Tab completion. Typing one changes nothing on the page.

`ll` and `la` are also hidden. They are the real zsh aliases (`ls -l` and `ls -la`), not jokes. The home `.zshrc` below names them.

`git log`, `git show`, and the `.zshrc` inside `~/portfolio` belong to challenges. Those are not listed here.

## sudo

`sudo` with no command prints `usage: sudo <command>`. Any command is refused:

```text
visitor is not in the sudoers file. This incident will be reported.
(It will not. But nice try.)
```

## vim

`vim`, `vi`, and `nvim` all answer the same way:

```text
Opening an editor inside a browser tab felt like a trap: you would never find the way out. help is safer.
```

`help` is clickable.

## rm

`rm` with no file prints `usage: rm [-rf] file ...`. Any target is refused. `rm -rf /` prints:

```text
rm: /: Read-only file system
Everything here is static, so nothing was harmed.
```

## npx

`npx` with no package prints `usage: npx ziad-create-auth`. Any other package is rejected by name.

`npx ziad-create-auth` prints:

```text
A browser tab cannot run Node, but on a real machine that one command adds authentication to a Node.js + Express.js project:

+ Email & Password (access/refresh tokens + email verification)
+ OAuth via Passport.js (Google, GitHub, Facebook)

More in projects create-auth.
```

`projects create-auth` is clickable.

## exit

`exit`, `logout`, and `:q` all succeed, and the tab stays open:

```text
The tab stays open. Closing it is the window's job, up in the corner.
```

## ssh

`ssh` with no host prints `usage: ssh [user@]host`.

Any other host, including `ssh ziadhamdy@portfolio`:

```text
ssh: this machine has one user and no network.
The host on the welcome card is the page you are on.
```

A GitHub host (`github`, `github.com`, or a `git@github.com:...` path):

```text
ssh: port 22 is the browser.
try open github
```

`open github` is clickable. The command does not open a tab by itself.

## docker

`docker` with no subcommand prints `usage: docker <command>`.

`docker ps`:

```text
CONTAINER ID   IMAGE   STATUS   NAMES

The only thing running is this tab.
```

`docker compose`, including `docker compose up`:

```text
docker: this page is static.
There is no compose file.
```

Any other subcommand, such as `docker run hello-world`:

```text
docker: this shell has no daemon.
```

## curl

`curl` with no URL prints `usage: curl <url>`.

Any URL is refused because this terminal has no outbound HTTP. Example:

```text
curl: outbound HTTP is blocked in this tab.
This shell cannot reach external URLs.
```

A GitHub URL adds a pointer:

```text
curl: outbound HTTP is blocked in this tab.
try open github
```

`open github` is clickable.

## git

These three work only inside the repo, where the prompt shows the branch. From `~` they print `fatal: not a git repository`.

`git status`:

```text
On branch main
nothing to commit, working tree clean
```

`git commit`:

```text
fatal: the working tree is read-only
Everything here is static, so nothing was committed.
```

`git push`:

```text
Everything is already public. You are looking at it.
```

## ~/.zshrc

A normal dotfile in the home directory, next to `~/.zsh_history`. From `~/portfolio`, run `cd ..` and then `ls -a`. A plain `ls` does not show it.

`cat ~/.zshrc` prints:

```text
# copied from the machine this prompt was drawn from
alias ll='ls -l'
alias la='ls -la'

# the green branch is the pixegami-agnoster prompt
# :q will not close this tab either
```
