# Task Manager

A deliberately small task manager, built incrementally as a vehicle for practising modern
software engineering workflow: feature branches, pull requests, code review, automated testing,
containerisation, and CI/CD.

The business logic is intentionally simple. The engineering around it is not.

**Repository:** https://github.com/amiremanueli-eng/task-manager

## Status

**Milestone 3 of 13 complete — React frontend.**
The interface is complete and interactive, but it holds its tasks in memory: a page reload
restores the sample list. There is no server yet, and no persistence. See the
[roadmap](#roadmap) below.

## Planned features

- Add a task
- Edit a task
- Delete a task
- Mark a task as completed
- Search and filter tasks

## Tech stack

| Layer      | Choice                  | Introduced in |
| ---------- | ----------------------- | ------------- |
| Frontend   | React 19                | Milestone 3   |
| Build tool | Vite 8                  | Milestone 3   |
| Styling    | Plain CSS               | Milestone 3   |
| Backend    | Node.js + Express       | Milestone 4   |
| API style  | REST                    | Milestone 4   |
| Language   | JavaScript (ES Modules) | Milestone 1   |
| Testing    | Jest                    | Milestone 7   |
| Container  | Docker                  | Milestone 8   |
| CI/CD      | GitHub Actions          | Milestone 9   |
| Linting    | ESLint 10 (flat config) | Milestone 1   |
| Formatting | Prettier 3              | Milestone 1   |

## Repository layout

```
TaskManager/
├── package.json        npm workspaces root; shared scripts and dev tooling
├── eslint.config.js    one lint configuration for both workspaces
├── .prettierrc.json    one formatting configuration for both workspaces
├── .editorconfig       editor-level whitespace defaults
├── .gitattributes      forces LF line endings inside the repository
├── .nvmrc              pinned Node.js version
├── CLAUDE.md           architecture, decisions, conventions, roadmap
├── client/             React frontend
│   ├── index.html      Vite entry point
│   ├── vite.config.js  dev server and build configuration
│   └── src/
│       ├── main.jsx        mounts React onto #root
│       ├── App.jsx         owns all task state
│       ├── index.css       the single stylesheet
│       ├── components/     TaskForm, TaskFilters, TaskList, TaskItem
│       └── lib/tasks.js    pure task helpers, no React
└── server/             Express REST API (Milestone 4)
```

This is an **npm workspaces monorepo**: `client` and `server` are separate packages with their
own `package.json`, but a single `npm install` at the root installs everything and hoists shared
dev dependencies into one `node_modules`.

## Prerequisites

- **Node.js 24** or newer — the version is pinned in `.nvmrc`
- **npm 11** or newer (ships with Node 24)
- **Git**
- **Docker** — not needed until Milestone 8

Check your versions:

```bash
node --version
npm --version
```

## Getting started

```bash
git clone https://github.com/amiremanueli-eng/task-manager.git
cd task-manager
npm install
```

`npm install` must be run from the repository root, not from inside `client/` or `server/`.
The root install is what wires the workspaces together.

## Available scripts

Run from the repository root:

| Command                | What it does                                                  |
| ---------------------- | ------------------------------------------------------------- |
| `npm run dev`          | Start the client dev server on http://localhost:5173          |
| `npm run build`        | Build the client for production into `client/dist/`           |
| `npm run preview`      | Serve the production build locally to check it                |
| `npm run lint`         | Check all workspaces — warnings fail too (`--max-warnings 0`) |
| `npm run lint:fix`     | Fix the lint errors that can be fixed automatically           |
| `npm run format`       | Rewrite all files to Prettier style                           |
| `npm run format:check` | Verify formatting without writing — this is what CI will run  |

## Running the app

```bash
npm run dev
```

Then open http://localhost:5173. Editing a component updates the page instantly without losing
the state already in it, which is Vite's Fast Refresh at work.

Tasks live in React state only. Adding, editing, completing, deleting, and searching all work,
but nothing survives a reload — persistence arrives with the API in Milestones 4 and 5.

## Contributing workflow

This project follows **GitHub Flow**. `main` is always deployable and is never committed to
directly.

```bash
git switch main && git pull            # start from an up-to-date main
git switch -c feat/task-creation-form  # branch
# ... commit in small, focused steps ...
git push -u origin feat/task-creation-form
# open a pull request, get it reviewed, let CI pass, squash merge, delete the branch
```

Branch names are `<type>/<kebab-case-description>`, using the same type vocabulary as commits.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): imperative summary under ~72 chars

Optional body explaining WHY. The diff already shows what changed.
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `build`, `perf`.
Scope is optional: `client`, `server`, `deps`, `docker`.

## Roadmap

- [x] 1. Project initialization
- [x] 2. Git repository and branching model
- [x] 3. React frontend
- [ ] 4. Express backend
- [ ] 5. Connect frontend and backend
- [ ] 6. Task CRUD
- [ ] 7. Automated tests
- [ ] 8. Docker
- [ ] 9. GitHub Actions CI
- [ ] 10. Pull request workflow
- [ ] 11. Branch protection
- [ ] 12. Continuous deployment
- [ ] 13. Nice-to-have improvements

## License

MIT
