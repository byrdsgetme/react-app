# Do & Enjoy

Do & Enjoy is an installable, offline-first tracker for everyday tasks and
things you want to enjoy. Break an idea into checklist steps, watch its progress
update, or keep it simple with a single complete/reopen action.

Live app: [https://byrdsgetme.github.io/react-app/](https://byrdsgetme.github.io/react-app/)

![Do & Enjoy dashboard](docs/app-overview.png)

## Features

- Create, edit, and delete Task or Fun items.
- Add and remove checklist steps with calculated status and progress.
- Filter the shared dashboard by type and status.
- Install from Chrome or Edge on Windows and Chrome on Android.
- Open, view, and edit the app without an internet connection after the first load.
- Export a versioned JSON backup and import it on another device.
- Receive a prompt before reloading when a new app version is available.
- Use an accessible, responsive Bootstrap interface on desktop and mobile.

## Install and use offline

Open the live app once while online. On Windows, use the install icon in the
Chrome or Edge address bar or the app's **Install app** button. On Android,
open the browser menu and choose **Install app** or **Add to Home screen**.

The service worker caches the complete application shell during the first
visit. After it reports **Ready to work offline**, the installed app can start
without a network connection. GitHub Pages is only used for the initial files
and future updates; there is no application server or account.

When an update is available, choose **Reload** after finishing any open form, or
choose **Later**. The app never reloads automatically.

## Data and backups

Items are stored in `localStorage` under `do-and-enjoy.items.v1`. An installed
app and an ordinary tab in the same browser profile share that data. Localhost,
other browser profiles, other browsers, and other devices have separate
storage. Clearing site data removes the local list.

Use **Export backup** to download
`do-and-enjoy-backup-YYYY-MM-DD.json`. Use **Import backup** on another device,
review the item count, and confirm replacement. Import validates the backup
format and all tracker items before changing local data. Importing an empty
valid backup clears the current list only after confirmation.

## Development

Requirements:

- Node.js 24 or newer
- npm
- Git

Install dependencies and Chromium:

```powershell
npm ci
npx playwright install chromium
```

Start the development server:

```powershell
npm run dev
```

Service workers are intentionally disabled during normal Vite development.
Use the production PWA test or Pages build to exercise offline behavior.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Oxlint. |
| `npm test` | Run Vitest in watch mode. |
| `npm run test:run` | Run unit and component tests once. |
| `npm run test:coverage` | Run tests with enforced coverage thresholds. |
| `npm run test:e2e` | Run the standard Chromium user journeys. |
| `npm run test:pwa` | Build and verify manifest, service worker, and offline use. |
| `npm run build` | Type-check and build for the root path. |
| `npm run build:pages` | Build with the `/react-app/` Pages base path. |
| `npm run check:fast` | Run lint, Vitest, and build. |
| `npm run check` | Run the complete local and PWA quality gate. |

## Architecture and delivery

- `src/domain` and `src/state` contain the model, derived logic, and reducer.
- `src/storage` protects the versioned local-storage boundary.
- `src/backup` owns the public backup envelope, parser, and serializer.
- `src/pwa` owns installation, connectivity, and update presentation.
- Vitest covers pure and rendered behavior; Playwright covers normal and built
  offline browser journeys.

Status and progress are derived rather than persisted. Core tracker, reducer,
and backup logic require 100% coverage; all runtime code requires at least 80%.

GitHub Actions runs `npm ci`, Chromium installation, and `npm run check` for
pull requests and `main`. A successful push to `main` builds and deploys the
static Pages artifact. Husky runs the same complete gate before every push.

Use short-lived `codex/<feature-name>` branches and Conventional Commits. Merge
through a pull request only; never bypass a failing pre-push hook.
