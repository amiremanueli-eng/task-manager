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

Current state (Milestone 3): the React client is complete and interactive, but it is the only
half that exists. Task state lives in `App.jsx` and dies on reload. The server, and with it all
persistence, arrives in Milestone 4.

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
├── client/             React frontend
│   ├── index.html          Vite entry point; loads /src/main.jsx as a module
│   ├── vite.config.js      dev server + build config
│   └── src/
│       ├── main.jsx        createRoot + StrictMode, nothing else
│       ├── App.jsx         sole owner of task and filter state
│       ├── index.css       the single stylesheet (ADR-010)
│       ├── components/
│       │   ├── TaskForm.jsx     controlled add-task form
│       │   ├── TaskFilters.jsx  search box + status chips, stateless
│       │   ├── TaskList.jsx     renders rows or the empty state
│       │   └── TaskItem.jsx     one row; owns its own edit mode
│       └── lib/
│           └── tasks.js    pure helpers, no React — the Milestone 5 seam
└── server/             Express REST API (Milestone 4)
```

### Client data flow

State lives in `App.jsx` and moves in one direction: values flow down as props, intent flows back
up as callbacks. `App` is the nearest common parent of the two components that both need the task
list — `TaskList` renders it, `TaskFilters` narrows it — so it is the lowest place the state can
live without being duplicated.

Two things are deliberately _not_ in `App`: the add-form's input value and a row's edit mode.
Nothing outside those components needs either, so they stay local. The rule in both directions is
the same — state belongs at the lowest level that can hold it.

`filterTasks` is called during render rather than stored, so there is exactly one source of truth
for the list. A `visibleTasks` piece of state would be a second copy that can disagree with the
first.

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

### ADR-009 — Vite as the client build tool

**Decision:** Vite with `@vitejs/plugin-react`.
**Alternatives:** Next.js; Parcel; Create React App.
**Why:** browsers cannot execute JSX, so something must transform it — this is the first real
build tool in the project, and it arrives now because until Milestone 3 every file was plain
JavaScript that Node ran directly. Vite serves ES modules to the browser untransformed except for
JSX, so startup does not degrade as the app grows, and it is React's own current recommendation.
Next.js was rejected on architectural grounds rather than quality: it provides its own API routes,
which would compete with the Express server in Milestone 4 for the question "where does backend
code go?" Parcel is good but has a smaller ecosystem, which matters more when the goal is learning
and answers need to be findable. Create React App is deprecated and was removed from the React
docs in 2025.
**Cost accepted:** one more config file, and a build step between source and browser.

### ADR-010 — Plain CSS in a single stylesheet

**Decision:** one hand-written `client/src/index.css`, imported once in `main.jsx`.
**Alternatives:** CSS Modules (already supported by Vite); Tailwind; CSS-in-JS.
**Why:** the entire UI is one screen with roughly a dozen elements. CSS Modules solve name
collisions, Tailwind solves design-system consistency across many screens, and neither problem
exists at this size. A light `block__element--modifier` naming convention gets the same
collision-avoidance by discipline instead of by tooling.
**Revisit if:** the UI grows past a handful of screens, at which point CSS Modules is the cheapest
next step — Vite needs no configuration for it, only a file rename.

### ADR-011 — Client state in `useState`, no state library, no persistence yet

**Decision:** task state is `useState` in `App.jsx`, seeded from a module constant.
**Alternatives:** Redux/Zustand; `localStorage`; waiting for the API before building any UI.
**Why:** a state library earns its keep when state is shared across distant parts of a large tree;
here the whole tree is four components deep. `localStorage` was rejected specifically because it
would be thrown away in Milestone 5 — it is a second persistence mechanism that the API replaces,
so writing it now means writing code with a known expiry date.
**Cost accepted, and it is a real one:** a reload discards every change, which looks like a bug to
anyone who has not read this. The footer in the UI says so explicitly.
**Consequence:** Milestone 5 replaces `SEED_TASKS` and the four handlers in `App.jsx` with API
calls. What that migration does _not_ have to disturb: state ownership stays in `App`, the child
components keep the same props, and every call site keeps the same signature. What it genuinely
does cost — do not let the paragraph above suggest otherwise — is that the handlers become
asynchronous, every one of them acquires a failure path, and §4 requires those failures to reach
the user. That means new state and new UI for loading and error conditions, which is real work
rather than four function bodies being swapped out.

### ADR-012 — React lint plugins forced onto ESLint 10 via `overrides`

**Decision:** `eslint-plugin-react` and `eslint-plugin-jsx-a11y` are installed against ESLint 10
despite declaring a peer range that stops at ESLint 9, using an `overrides` block in the root
`package.json`.
**Why:** ESLint 10 is already in place from Milestone 1 and downgrading it would be the larger
regression. Rather than assume the plugins work, both were checked against v10's removed APIs:
`jsx-a11y` uses none, and `eslint-plugin-react` routes almost everything through a compatibility
shim that prefers the modern `sourceCode.*` methods. Its only unguarded uses of removed APIs are
its React-version _detection_ path and two rules that `recommended` does not enable.
**Consequence, and it is load-bearing:** `settings.react.version` must stay pinned to a literal
version. Setting it to `'detect'` reaches `context.getFilename()` and crashes the entire lint run.
`eslint-plugin-react-hooks` needed none of this — v7 supports ESLint 10 directly.
**Revisit when:** both plugins publish ESLint 10 support; then delete the `overrides` block.
**Alternative rejected:** `--legacy-peer-deps`, which is a flag every future `npm ci` would have
to remember. `overrides` states the compatibility claim in the repository instead.

## 4. Coding conventions

- **Modules:** ES Modules only. Named exports by default; a default export only when a file has
  one obvious primary export (for example a React component).
- **Formatting:** Prettier is authoritative. 100-column lines, single quotes, semicolons,
  trailing commas, 2-space indent. Never hand-format; run `npm run format`.
- **Linting:** `npm run lint` must be clean. Prefix intentionally unused identifiers with `_`.
  The script runs with `--max-warnings 0`, so a warning fails the build exactly like an error.
  Plain `eslint .` exits 0 on warnings, which would let CI stay green while a backlog of them
  accumulated — and several of ours (`react-hooks/exhaustive-deps` in particular) report real
  correctness bugs, not preferences. A warning nobody has to fix is a rule nobody believes. If a
  rule is not worth failing on, set it to `off` and say why.
- **Naming:** `camelCase` for variables and functions, `PascalCase` for React components and
  classes, `SCREAMING_SNAKE_CASE` for module-level constants, `kebab-case` for file names —
  except React component files, which are `PascalCase.jsx` to match the component they export.
- **Comments:** explain _why_, not _what_. The code already says what it does.
- **React components:** one component per file, default-exported, function declarations rather
  than arrow constants. Props are documented with a JSDoc `@param` object type — this is what
  ADR-002 meant by "JSDoc where types genuinely aid comprehension", and it is why
  `react/prop-types` is switched off rather than satisfied with a dependency.
- **Accessibility:** every input has a real `<label>`, icon-only controls carry an accessible
  name, and toggle state is exposed with `aria-pressed`, not colour alone. `eslint-plugin-jsx-a11y`
  catches the source-visible subset of this; it cannot check contrast or focus order.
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
npm run dev          # client dev server on http://localhost:5173
npm run build        # production build into client/dist/
npm run preview      # serve that build to check it
npm run lint
npm run format:check
```

The port is fixed with `strictPort: true` so that Vite fails loudly instead of quietly moving to
another port, which keeps the URL in these docs the URL actually in use.

Server run instructions arrive in Milestone 4, the Docker path in Milestone 8.

---

## 7. Roadmap

| #   | Milestone                         | Status     |
| --- | --------------------------------- | ---------- |
| 1   | Project initialization            | ✅ Done    |
| 2   | Git repository, branching model   | ✅ Done    |
| 3   | React frontend                    | ✅ Done    |
| 4   | Express backend                   | ⬜ Next    |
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
- [x] ~~Milestone 3: add the React ESLint plugins.~~ Done — all three are wired into the
      `client/**` block of `eslint.config.js`. See ADR-012 for the ESLint 10 peer-range problem
      this ran into, and the constraint it leaves behind.
- [ ] **Never set `settings.react.version` to `'detect'`** in `eslint.config.js` — it crashes the
      whole lint run on ESLint 10. Bump the pinned `'19.2'` when React is upgraded. (ADR-012)
- [ ] Delete the `overrides` block in the root `package.json` once `eslint-plugin-react` and
      `eslint-plugin-jsx-a11y` declare ESLint 10 support. (ADR-012)
- [ ] Milestone 5: add a `server.proxy` entry for `/api` to `client/vite.config.js`, then replace
      `SEED_TASKS` and the four `App.jsx` handlers with API calls. (ADR-011)
- [ ] Milestone 7: Jest requires explicit ESM configuration — see ADR-003.
- [ ] Milestone 7: `client/src/lib/tasks.js` is deliberately React-free and is the natural first
      unit test target — `filterTasks` has query/status branches worth covering.
- [ ] Milestone 7: no test currently covers the client at all. `TaskItem`'s edit-cancel-rename
      paths and the empty-title guard in `TaskForm` are the logic most likely to regress silently.
- [ ] Milestone 10: add `CONTRIBUTING.md` and a pull request template. The branching and commit
      rules in §5 are the source material for both.

### Deferred findings from the Milestone 3 review

Raised during the review of PR #1, triaged as "not now" rather than "not real". Each has a
milestone where it stops being theoretical.

- [ ] **Milestone 8 — `crypto.randomUUID()` needs a secure context.** `client/src/lib/tasks.js`
      calls it to mint task ids. It is only defined over HTTPS or on localhost, so it is fine
      today and throws a `TypeError` the moment the app is served over plain HTTP — `vite --host`
      to test on a phone, or an HTTP container deployment. The failure surfaces as the Add button
      silently doing nothing. Milestone 5 dissolves this by giving the server ownership of ids, so
      the only question is whether the window until then needs a guard.
- [ ] **Milestone 5 — `createdAt` is written but never read.** Set in `createTask` and on every
      seed task, then used nowhere. Meanwhile `handleAdd` prepends, so on-screen order is
      insertion order, not creation order. When the server starts returning lists — very likely
      oldest-first — the ordering will silently flip. Either sort by it or drop the field.

The four below are accessibility, for Milestone 7 or 13. All four are invisible to
`eslint-plugin-jsx-a11y`, which only sees what is declared in the source.

- [ ] **Per-row `Edit` and `Delete` buttons carry no task context.** A screen reader user hears
      "Edit, Delete, Edit, Delete" with no way to tell the rows apart. The rule that checks for
      accessible names passes, because the buttons do have text — this is precisely the class of
      defect that needs a human or a browser rather than a linter. `aria-label` fixes it.
- [ ] **Focus is dropped after delete, save, and cancel.** The focused button unmounts and focus
      falls back to `<body>`, sending a keyboard user to the top of the document. Delete is the
      worst case, since there is nothing left to return focus to.
- [ ] **The remaining-count is never announced.** It updates on every toggle, but without
      `aria-live` a screen reader user gets no confirmation that checking the box did anything.
- [ ] **Colour contrast is unverified — not verified-good.** `.chip--active` is white on
      `#2563eb`, and `--text-muted` carries 13px footer text. Both are plausibly near the 4.5:1
      AA line, and neither has been measured.

Also deferred, and deliberately not written up above because none has a scheduled trigger:
`.select()` on opening an edit makes the first keystroke replace the whole title; an in-progress
edit is destroyed without warning if the row stops matching the filter; the `comment:overrides`
key in `package.json` duplicates ADR-012 and can drift; a few hardcoded colours bypass the
`:root` tokens; the `useMemo` in `App.jsx` is ceremony at this list size; titles have no maximum
length; and deleting a task has no confirmation or undo.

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
