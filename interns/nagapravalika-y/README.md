# TaskTide — Track B (AI-assisted)

**Author:** Nagapravalika Yaga<br>
**Live deployment:** [tasktide-nagapravalika.vercel.app](https://tasktide-nagapravalika.vercel.app)

TaskTide is a React task manager built for the Growfin Mini Project 3. The revised mandatory scope is the Tasks slice: browse and filter tasks, manage task records, and update task status against the GoREST v3 API.

## Implemented Tasks slice

- Token login and logout, with query-cache clearing on logout and authenticated session expiry.
- Protected routes, a not-found page, and loading, error, retry, and empty states.
- Task list with URL-based status, priority, assignee, and debounced search filters; cursor-based “Load more” pagination; and a derived overdue count.
- Create, edit, and delete tasks, with client-side validation and field-level GoREST 422 errors.
- Optimistic status changes with rollback if the API update fails.
- Light and dark themes with the preference saved in local storage.

## Technology

React, TypeScript, Vite, Mantine, CSS Modules, React Router, TanStack Query, Zustand, and GoREST v3.

## Routes

| Route | Behavior |
| --- | --- |
| `/login` | Enter and validate a GoREST token. |
| `/` | Redirect to `/tasks` behind authentication. |
| `/tasks` | Filterable and paginated task list. |
| `/tasks/new` | Create a task. |
| `/tasks/:id` | View or edit a task. |
| `*` | Not-found page. |

The revised mandatory scope uses `/tasks`; `/board` is not implemented. Dashboard and People are also outside this submission’s mandatory scope.

## Run locally

Requires Node.js and npm.

```bash
npm ci
npm run dev
```

Vite prints the local development URL in the terminal. To create a production build or run the linter:

```bash
npm run build
npm run lint
```

## Deployment

For this repository, set the Vercel **Root Directory** to `interns/nagapravalika-y`, the build command to `npm run build`, and the output directory to `dist`.

`vercel.json` rewrites incoming paths to `/index.html`. This SPA fallback lets the app load on a nested URL; React Router then reads the browser path and selects the matching route. `public/_redirects` provides the corresponding fallback for Netlify.

## Token handling

The token is entered on the login screen and stored in `sessionStorage` for the browser tab session. It is sent in API authorization headers; it is not stored in a `VITE_` variable, `.env` file, README, or report. Logout and an authenticated 401 clear the token and query cache.

## Required submission questions

### 1. Which files are the lazy-loaded JavaScript pages, and how large are they?

From `npm run build` in this project, the lazy-loaded page chunks in `dist/assets/` were:

| File | Size |
| --- | ---: |
| `LoginPage-CtKi57Qr.js` | 6.03 kB |
| `NotFoundPage-tsHn6Mxn.js` | 0.75 kB |
| `TasksPage-Dd76ljPE.js` | 47.58 kB |
| `TaskFormPage-B19EXwlz.js` | 88.07 kB |

Vite also reported the gzip sizes in the build output; these figures are the emitted chunk sizes before gzip. A later build can produce different hash suffixes.

### 2. Why is `@tanstack/react-query-devtools` a `devDependency`?

It is a development and debugging tool for inspecting query state while building the app. It is not a library the application needs as a user-facing runtime feature, so it belongs in `devDependencies`.

### 3. What does the built `index.html` contain, and how does the browser resolve routes?

The built `index.html` contains the app’s root element plus references to Vite’s generated JavaScript and CSS assets and the page metadata. On a direct request to a nested URL, the Vercel rewrite serves that entry HTML; React Router reads the URL and renders the matching route, loading its page chunk when needed. Under the revised mandatory scope, `/tasks` replaces `/board`; `/board` is not an implemented route.

## Screenshot

![TaskTide Tasks page](./docs/tasks-screenshot.jpg)

## Project report

See [REPORT.md](./REPORT.md) for the project plan, step-by-step notes, hiccups, and the Jarvis session log.
