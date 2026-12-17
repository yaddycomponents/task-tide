# TaskTide — Track B: AI-Assisted

TaskTide is a responsive Tasks workspace built with React, TypeScript, Vite, Mantine, React Router, TanStack Query, Zustand, and the GoREST v3 API.

The core scope is complete for the **Tasks slice**. Board, Dashboard, and People are intentionally not implemented.

## Features

- GoREST Bearer-token login, validation, session-only storage, and logout
- Protected routes, public login screen, and a standalone 404 page
- Task table with URL-persisted status, priority, assignee, and debounced text search filters
- Cursor-based Load More pagination using `meta.next_cursor` and `meta.has_more`
- Browser-calculated overdue count from loaded tasks
- Create, view, edit, and delete task flows
- Manual client-side form validation plus GoREST 422 field errors under the matching field
- Per-row optimistic status changes with rollback and an error notification
- TanStack Query loading, empty, error, retry, cache invalidation, and cache update handling
- Read-only handling for GoREST sample records
- Responsive 375px layout and Vercel SPA fallback configuration

## Run locally

```bash
npm install
npm run dev
```

Open the local URL that Vite prints. Sign in with a GoREST token that has the required scopes:

- `tasks:read` to validate and list tasks
- `tasks:write` to create, edit, change status, and delete tasks
- access to users for the assignee picker

The token is stored only in `sessionStorage` for the current browser session. It is never put in an environment variable, source file, git commit, browser console, or `REPORT.md`.

## Production build

```bash
npm run build
npm run preview
```

## Deployment

This repository includes [vercel.json](./vercel.json), which rewrites direct route requests to `index.html`. That is required for refreshes on `/tasks/:id` to work in a single-page app.

To deploy with Vercel:

1. Push the repository, including `package-lock.json` and `vercel.json`.
2. Import it into Vercel.
3. Keep the defaults: build command `npm run build`, output directory `dist`.
4. Deploy, then verify `/login`, `/tasks`, an existing `/tasks/:id`, and a browser refresh on that detail URL.

No environment variable is needed or permitted for the API token.

## Project structure

```text
src/
  api/          typed GoREST client, resource functions, and TanStack hooks
  components/   shared shell, state, guard, and badge UI
  hooks/        debounce and URL-filter hooks
  pages/        Login, Tasks, TaskForm/details, and 404 routes
  store/        session-only Zustand authentication state
```

## Review prompts

1. Why are filters represented in the URL instead of only in React state?
   - A URL can be refreshed, bookmarked, and shared without losing the selected view.
2. Why does a task list query key include the filters?
   - Each filter combination is different server state, so it needs a separate cached result.
3. Why does an optimistic status mutation save a snapshot first?
   - If the PATCH request fails, the snapshot restores the interface to the server-confirmed value.

## API notes

All requests go through `src/api/`. The app uses GoREST v3 task responses, `filter[...]` parameters, cursor paging, and JSON-pointer 422 errors as documented in the [GoREST task reference](https://www.gorest.co.in/reference/tasks).

## Submission notes

- Commit `package-lock.json`; do not commit `node_modules`, `dist`, or any `.env*` file.
- Complete Part 1 of [REPORT.md](./REPORT.md) in your own words before submission.
- Add your own deployed-app screenshots to this README before final handoff.
