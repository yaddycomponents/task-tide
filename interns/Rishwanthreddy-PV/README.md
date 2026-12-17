# Track B — TaskTide

TaskTide is a React and TypeScript task tracker for Growfin Mini Project 3.

## Run locally

```sh
npm install
npm run dev
```

Sign in through TaskTide with a GoREST v3 token. The Tasks screen supports shareable filters and cursor pagination. Use **New task** or **Edit** to open a form in a modal. Click a task title to see its details.

## Check the production build

```sh
npm run lint
npm run build
npm run preview
```

Use the preview to check a direct task-detail refresh, the light/dark preference across a reload, and the Tasks layout at desktop and 375 px widths.

### Route chunks from the local build

| Page | File in `dist/assets/` | Minified bytes |
| --- | --- | --- |
| Tasks | `dist/assets/TasksPage-CluvkIwn.js` | 43,523 |
| Task detail | `dist/assets/TaskDetailPage-UpuEV5kk.js` | 2,822 |

These are the route entry chunks. Vite may also load shared assets for a route.

<!-- Review notes to complete in your own words: explain why React Query Devtools is a dev dependency, what dist/index.html contains, and how the browser loads the Tasks route. Add a screenshot from the local UI review. -->

See [REPORT.md](REPORT.md) for the project plan and session log.
