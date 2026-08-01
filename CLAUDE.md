# CLAUDE.md

Primary context file for Claude Code sessions on this repository. Read this before making
changes. Keep it current: when a decision, convention, or milestone changes, update this file in
the same commit as the code.

---

## 1. Project overview

A small task manager application. Its purpose is **pedagogical**: the user is learning modern
software engineering practices, so the quality of the workflow matters more than the feature set.

Functional scope, deliberately minimal and not expected to grow:

- Add a task
- Edit a task
- Delete a task
- Mark a task as completed
- Search / filter tasks

**Working agreement with the user:**

- Build one small milestone at a time. Never generate the whole application in one step.
- Stop at the end of every milestone and wait for explicit approval before continuing.
- Explain the options before a significant architectural decision, and recommend one.
- When a new technology is introduced, explain why it is needed, what problem it solves, and why
  it arrives at this point rather than earlier.
- After a meaningful feature, perform a senior-engineer pull request review covering readability,
  maintainability, architecture, edge cases, security, performance, and improvements.
  **Explain findings first; do not silently change the code.**

---

## 2. Architecture

Current state (Milestone 1): scaffolding only, no runtime code.

Target architecture:

```
┌─────────────────┐        HTTP / JSON        ┌──────────────────┐
│  React client   │ ────────────────────────► │  Express server  │
│  (browser)      │ ◄──────────────────────── │  (Node.js)       │
└─────────────────┘         REST API          └──────────────────┘
                                                       │
                                                       ▼
                                              ┌──────────────────┐
                                              │  In-memory store │
                                              │  (swappable)     │
                                              └──────────────────┘
```

The client is a pure consumer of the REST API. The server owns all task state. Persistence starts
in memory and is kept behind a repository-style module boundary so it can be replaced by a real
database without touching route handlers.

### Repository layout

```
TaskManager/
├── package.json        workspaces root, shared dev tooling and scripts
├── eslint.config.js
├── .prettierrc.json / .prettierignore
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .nvmrc
├── README.md
├── CLAUDE.md
├── client/             React frontend  (Milestone 3)
└── server/             Express REST API (Milestone 4)
```

---

## 3. Design decisions

Short architecture decision records. Append a new entry rather than rewriting history.

### ADR-001 — npm workspaces monorepo

**Decision:** one Git repository containing `client` and `server` as npm workspaces.
**Alternatives:** two separate repositories; a single flat package.
**Why:** a single `npm install` installs both sides and hoists shared dev dependencies, so ESLint
and Prettier are configured once. One pull request can span an API change and its consumer, which
keeps review coherent. One CI pipeline can test the pair together. Separate repositories are the
right answer when separate teams deploy independently; that is not the case here. A single flat
package fails because browser and Node code need different globals, bundlers, and test
environments.
**Cost accepted:** the whole repo is versioned and released as a unit.

### ADR-002 — JavaScript rather than TypeScript

**Decision:** plain JavaScript, with JSDoc where types genuinely aid comprehension.
**Why:** the application is intentionally tiny, so TypeScript's payoff — which scales with
codebase size and team count — would be outweighed by the build configuration it adds, distracting
from the practices being taught.
**Honest caveat:** most new production Node/React projects would start in TypeScript. This is a
deliberate trade for teaching clarity, not a claim that JavaScript is the better default.
**Revisit if:** the data model grows beyond a handful of shapes, or the user asks to learn TS.

### ADR-003 — ES Modules everywhere

**Decision:** `"type": "module"` in every package; `import`/`export`, never `require`.
**Why:** React tooling is ESM-only and Node has supported ESM natively for years. Mixing module
systems across workspaces is a well-known source of confusing resolution errors, so uniformity is
worth more than CommonJS's marginally simpler interop with older libraries.
**Consequence:** Jest needs explicit ESM configuration in Milestone 7. Anticipated and accepted.

### ADR-004 — ESLint and Prettier configured before any application code

**Decision:** linting and formatting exist from the first commit.
**Why:** retrofitting a linter onto an existing codebase produces a large, low-value cleanup
commit that hides real changes in review. Establishing the rules while the tree is empty means
every line ever written is already compliant.
**Division of labour:** ESLint owns correctness (unused variables, unsafe comparisons); Prettier
owns layout (quotes, line width, commas). `eslint-config-prettier` is loaded last in the flat
config to disable any ESLint rule that would contest Prettier's output. Never argue about
formatting in review — Prettier decides.

### ADR-005 — LF line endings enforced via .gitattributes

**Decision:** `* text=auto eol=lf`.
**Why:** development happens on Windows but CI runners and Docker images are Linux. Without this,
CRLF ends up committed and container builds see files that differ byte-for-byte from what was
reviewed. Prettier's `endOfLine: "lf"` reinforces the same rule at the formatter level.

### ADR-006 — GitHub Flow as the branching model

**Decision:** one long-lived branch, `main`, which is always deployable. All work happens on
short-lived branches merged back through a pull request.
**Alternatives:** trunk-based development; Git Flow.
**Why:** GitHub Flow has exactly one long-lived branch, so there is no `main` vs `develop`
divergence to reconcile and no question about where a change belongs. Trunk-based development is
strictly better at scale but its safety rests on comprehensive automated tests and feature flags,
neither of which exists before Milestone 7. Git Flow was designed for versioned software on a
scheduled release cadence; for a continuously deployed web app its five branch types are
ceremony without benefit.
**Revisit if:** the project ever ships versioned releases that must be supported in parallel.

### ADR-007 — Conventional Commits

**Decision:** commit subjects follow `type(scope): imperative summary`.
**Why:** the prefix is machine-readable, which lets later milestones derive a changelog and a
semantic version bump directly from history rather than from someone's memory. The discipline has
a second, more immediate benefit: if a commit needs two types, it is two commits, which keeps
pull request diffs reviewable.
**Cost accepted:** marginally more thought per commit message.

### ADR-008 — Repository-local Git identity

**Decision:** `user.name` and `user.email` are set for this repository only, not `--global`.
**Why:** a global identity silently applies to every repository on the machine, which is how
personal addresses end up in work history and vice versa. Setting it per repository makes the
choice explicit each time. The email used is GitHub's `users.noreply` privacy address, because
commit emails in a public repository are scraped.

---

## 4. Coding conventions

- **Modules:** ES Modules only. Named exports by default; a default export only when a file has
  one obvious primary export (for example a React component).
- **Formatting:** Prettier is authoritative. 100-column lines, single quotes, semicolons,
  trailing commas, 2-space indent. Never hand-format; run `npm run format`.
- **Linting:** `npm run lint` must be clean. Prefix intentionally unused identifiers with `_`.
- **Naming:** `camelCase` for variables and functions, `PascalCase` for React components and
  classes, `SCREAMING_SNAKE_CASE` for module-level constants, `kebab-case` for file names —
  except React component files, which are `PascalCase.jsx` to match the component they export.
- **Comments:** explain _why_, not _what_. The code already says what it does.
- **Errors:** never swallow an error silently. Server code returns a structured JSON error
  response; client code surfaces a message to the user.
- **Secrets:** never committed. Configuration comes from environment variables, with a committed
  `.env.example` documenting the required keys.

---

## 5. Git workflow

### Branching

`main` is always deployable and is never committed to directly. Every change follows this cycle:

```
1. git switch -c <type>/<short-description>   branch off an up-to-date main
2. commit in small, focused steps
3. git push -u origin <branch>                open a pull request
4. review + CI must pass
5. squash merge into main
6. delete the branch
```

Branch names use the same type vocabulary as commits, followed by a kebab-case description:
`feat/task-creation-form`, `fix/empty-title-crash`, `docs/api-reference`, `chore/bump-express`.

### Commit messages

```
type(scope): imperative summary under ~72 chars

Optional body explaining WHY the change was made, wrapped at 72 columns.
The diff already shows what changed.
```

| Type       | Use for                                                    |
| ---------- | ---------------------------------------------------------- |
| `feat`     | A new user-facing capability                               |
| `fix`      | A bug fix                                                  |
| `docs`     | Documentation only                                         |
| `test`     | Adding or correcting tests                                 |
| `refactor` | Behaviour-preserving restructuring                         |
| `chore`    | Tooling, dependencies, config with no production behaviour |
| `ci`       | Pipeline definitions                                       |
| `build`    | Build system or Docker changes                             |
| `perf`     | Performance work                                           |

Scope is optional and names the affected area: `client`, `server`, `deps`, `docker`.
Use the imperative mood — "add task form", not "added" or "adds" — so the subject completes the
sentence "if applied, this commit will …".

---

## 6. How to run the application

```bash
npm install          # from the repository root — this is what links the workspaces
npm run lint
npm run format:check
```

There is nothing to start yet. Run instructions for the client and server are added in
Milestones 3 and 4, and the Docker path in Milestone 8.

---

## 7. Roadmap

| #   | Milestone                         | Status     |
| --- | --------------------------------- | ---------- |
| 1   | Project initialization            | ✅ Done    |
| 2   | Git repository, branching model   | ✅ Done    |
| 3   | React frontend                    | ⬜ Next    |
| 4   | Express backend                   | ⬜ Planned |
| 5   | Connect frontend and backend      | ⬜ Planned |
| 6   | Task CRUD                         | ⬜ Planned |
| 7   | Automated tests (Jest)            | ⬜ Planned |
| 8   | Docker                            | ⬜ Planned |
| 9   | GitHub Actions CI                 | ⬜ Planned |
| 10  | Pull request workflow             | ⬜ Planned |
| 11  | Branch protection recommendations | ⬜ Planned |
| 12  | Continuous deployment             | ⬜ Planned |
| 13  | Nice-to-have improvements         | ⬜ Planned |

Milestones are not to be skipped or reordered, and the next one does not start without the user's
explicit approval.

---

## 8. Current TODOs

- [ ] **From Milestone 3 onward, never commit directly to `main`.** The two commits currently on
      `main` are the repository bootstrap, which cannot be branched off nothing. Every subsequent
      change starts with `git switch -c <type>/<description>` and merges through a pull request.
- [ ] `.env.example` is **deliberately deferred to Milestone 4**. No code reads an environment
      variable yet, and a template listing variables nothing consumes is documentation that is
      wrong on the day it is written. It arrives with `PORT` when the server does.
- [ ] Confirm Docker is installed before Milestone 8 — it was **not** present on 2026-08-01.
- [ ] Milestone 3: add `eslint-plugin-react`, `eslint-plugin-react-hooks`, and
      `eslint-plugin-jsx-a11y` to `eslint.config.js` once React code exists.
- [ ] Milestone 7: Jest requires explicit ESM configuration — see ADR-003.
- [ ] Milestone 10: add `CONTRIBUTING.md` and a pull request template. The branching and commit
      rules in §5 are the source material for both.

---

## 9. Environment notes

- Development machine: Windows 11, PowerShell. Prefer cross-platform npm scripts over shell
  built-ins so the same commands work on the Linux CI runner.
- Node 24.18.1, npm 11.16.0, Git 2.55.0, GitHub CLI 2.97.0 verified present on 2026-08-01.
- Docker: **not installed** as of 2026-08-01.
- `gh` was installed mid-session, so an already-open shell may have a stale `PATH`. Full path:
  `C:\Program Files\GitHub CLI\gh.exe`.
- Remote: https://github.com/amiremanueli-eng/task-manager — public, default branch `main`.
  Authenticated as `amiremanueli-eng` with scopes `gist`, `read:org`, `repo`, `workflow`. The
  `workflow` scope is required to push `.github/workflows/` files in Milestone 9.
- Commit identity is repository-local: `Amir Emanueli
<280361054+amiremanueli-eng@users.noreply.github.com>`.
