# TaskTide (Track B)

Mini Project 3 — React + TypeScript, Mantine, CSS Modules, React Router, TanStack Query, Zustand, and GoREST v3 (Tasks slice).

## Features

- **Session token auth (`/login`):** GoREST personal access token stored in `sessionStorage` + Zustand (`clearToken` + `queryClient.clear()` on logout).
- **Protected routes & 404:** Declarative route guards (`ProtectedRoute`), `AppShell` sidebar layout, and a custom 404 page.
- **Tasks list (`/tasks`):** URL-synced filters (`status`, `priority`, `assignee`, debounced `search`), cursor-based **Load more**, derived **Overdue** count, and optimistic status dropdown with rollback on failure.
- **Create, edit & delete (`/tasks/new`, `/tasks/:id`):** Hand-written controlled form + validation, GoREST `422` field-level error mapping, `read_only` sample guard, and confirmation modal for deletion.
- **Error, loading & empty states:** Skeleton loaders, `Retry` actions, `401` re-login prompt, `403` permission notice, and empty filter reset.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment

Both `vercel.json` (Vercel) and `public/_redirects` (Netlify / Cloudflare Pages) are included so direct refreshes on client routes like `/tasks` fall back to `/index.html`.

## Screenshot

<!-- Add a screenshot of your deployed or running TaskTide Tasks screen here before final submission: -->
<!-- ![TaskTide Tasks view](./screenshot.png) -->
