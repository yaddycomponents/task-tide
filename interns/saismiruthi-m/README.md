# TaskTide — Track B (AI-assisted)

A React + TypeScript task tracker using GoREST v3, Mantine, CSS Modules, React Router, TanStack Query and Zustand.

## Scope

- Session-only GoREST token login and logout.
- Tasks list with URL-based filters, search, cursor pagination and an overdue count calculated from loaded tasks.
- Create and edit forms with manual validation and field-level GoREST 422 errors.
- Delete confirmation and optimistic status updates with rollback.
- Protected routes, a 404 page, loading/error/empty states and read-only sample task handling.

Dashboard, Board and People remain visible as disabled navigation placeholders. The Tasks page is the implemented feature slice.

## Run locally

Use Node.js `^20.19.0` or `>=22.12.0` (required by the Vite toolchain) and npm.

```bash
npm ci
npm run dev
```

Create a GoREST v3 token with the `tasks:read`, `tasks:write` and `users:read` scopes. Enter it on the app's login screen. The token stays in `sessionStorage` for the current browser session. Never put a token in a `VITE_` variable, `.env` file, source file or report.

## Build and checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The production build writes the app shell and hashed assets to `dist/`. Lazy-loaded route bundles from the latest production build:

| Page chunk | Size | Gzip |
| --- | ---: | ---: |
| Tasks (`Tasks-CKfag8Qo.js`) | 39.03 kB | 13.09 kB |
| Task details (`TaskDetail-Bfqm_ZJC.js`) | 3.63 kB | 1.36 kB |
| Create/edit form (`TaskForm-CpvndDW9.js`) | 9.17 kB | 3.67 kB |

## Deploy to Netlify

The included `netlify.toml` sets `npm run build` as the build command, `dist` as the publish directory, and rewrites client-side routes to `index.html` so refreshing `/tasks/:id` continues to work. Connect this repository to Netlify and use those settings. The app calls GoREST directly from the browser; deployment does not require a token environment variable.

## Screenshot reference

An application screenshot has not been captured into this repository. The [TaskTide Figma design](https://www.figma.com/design/WNzlZkVXeQJrFOhpnoAh7F) is the visual reference; it is not a screenshot of the running or deployed app.

## Submission questions

1. **Which files in `dist/` are lazy-loaded pages, and how big are they?** The Tasks, Task details and Create/edit form chunks are listed above. Their routes load only when opened.
2. **Why is `@tanstack/react-query-devtools` a devDependency?** It is a development debugging tool for inspecting query/cache state. It is rendered only when `import.meta.env.DEV` is true and is not needed by users of the production app.
3. **What does the built `index.html` contain, and how does the browser find code for `/board`?** `dist/index.html` contains the document shell, `#root`, and hashed JavaScript/CSS asset references. Netlify rewrites the initial `/board` request to this file; React Router then checks the route. Board is intentionally out of scope, so the app's wildcard route shows the 404 page.
