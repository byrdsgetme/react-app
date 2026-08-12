# Do & Enjoy

Do & Enjoy is a playful, browser-local tracker for everyday tasks and things you
want to enjoy. Break an idea into checklist steps, watch its progress update, or
keep it simple with a single complete/reopen action.

![Do & Enjoy dashboard](docs/app-overview.png)

## Features

- Create, edit, and delete Task or Fun items.
- Add and remove checklist steps.
- Derive Todo, In progress, and Completed status from checklist progress.
- Filter the shared dashboard by type and status.
- Persist data in `localStorage` without an account or backend.
- Use an accessible, responsive Bootstrap interface on desktop and mobile.

Data is stored only in the current browser under `do-and-enjoy.items.v1`.
Clearing browser storage removes it permanently, and it does not sync across
devices.

## Development

Requirements:

- Node.js 24 or newer
- npm
- Git

Install dependencies and the Chromium test runtime:

```powershell
npm ci
npx playwright install chromium
```

Start the development server:

```powershell
npm run dev
```

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Oxlint. |
| `npm test` | Run Vitest in watch mode. |
| `npm run test:run` | Run unit and component tests once. |
| `npm run test:coverage` | Run tests with enforced coverage thresholds. |
| `npm run test:e2e` | Start Vite and run the Chromium journeys. |
| `npm run build` | Type-check and create a production build. |
| `npm run check:fast` | Run lint, Vitest, and build. |
| `npm run check` | Run the complete local quality gate. |

## Architecture

- `src/domain` contains the typed model, validation, and pure derived logic.
- `src/state` contains the immutable tracker reducer and actions.
- `src/storage` is the defensive, versioned `localStorage` boundary.
- `src/components` contains accessible presentation and modal components.
- `e2e` contains complete browser journeys; `src/**/*.test.*` contains Vitest
  unit and component coverage.

Status and progress are never persisted. They are calculated from checklist
completion, which prevents stored state from becoming inconsistent. Core domain
and reducer files require 100% coverage; all runtime code requires at least 80%
for statements, branches, functions, and lines.

## Git workflow

`main` is the stable branch. New work uses a short-lived
`codex/<feature-name>` branch and Conventional Commit messages such as `feat:`,
`test:`, `fix:`, `docs:`, and `chore:`.

Before pushing, the Husky pre-push hook runs `npm run check`. Do not bypass a
failed hook to publish broken code. Open a draft pull request, record the test
results, review the diff, and merge only after the complete local gate passes.
