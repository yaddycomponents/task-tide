# TaskTide (Track B — AI-assisted)

Growfin Mini Project 3 — Task Management UI (mandatory **Tasks slice**) built with React, TypeScript, Mantine, CSS Modules, React Router, TanStack Query, Zustand, and GoREST v3.

*(Note: Board, Dashboard, and People were excluded as bonus scope per updated project instructions.)*

## Features Implemented (Tasks Slice)

- **Session token auth:** `/login` verifies your GoREST v3 personal access token (`Authorization: Bearer <token>`), stores it in Zustand + `sessionStorage` for the current tab session, protects all app routes, and clears both token and TanStack Query cache on logout or `401`.
- **Tasks list (`/tasks`):** URL-backed status, priority, assignee, sort and debounced search filters; priority selections use GoREST's comma-separated `filter[priority]`, while multiple assignees use separate supported `filter[user_id]` requests and merge their cursor pages. Includes cursor pagination (**Load more**), browser-derived overdue count, clickable `StatusBadge` progression (`To do` -> `In progress` -> `Done`) and read-only lock indicators. The written Growfin rubric calls for a per-row status dropdown; current UI uses the previously requested clickable badge, so change that interaction to a dropdown before rubric submission if required.
- **Create, detail, edit & delete:** Create Task modal (`+ New task` / `/tasks/new` redirect) and Task detail/edit/delete (`/tasks/:id`) with manually managed `useState` validation, diffed `PATCH` updates, field-level `422` errors, `read_only` protection, and delete confirmation modal.
- **Code splitting & polish:** `React.lazy` + `Suspense` route chunks (`Login`, `Tasks`, `TaskForm`, `NotFound`), loading skeletons, error retry states, empty states, and 375 px mobile layout support.

## Getting Started

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Screenshot

<!-- Add a screenshot of your running TaskTide /tasks view before submitting, e.g.: ![TaskTide Tasks view](./docs/screenshot.png) -->

## README Questions (Answer in your own words)

### 1. Which files in `dist/` are your lazy-loaded pages, and how big are they?
<!-- Latest `npm run build` (2026-12-17):
- `dist/assets/NotFound-DclRT1-U.js`: 0.76 kB (gzip 0.46 kB)
- `dist/assets/Login-Dlc4pzYF.js`: 6.01 kB (gzip 2.51 kB)
- `dist/assets/TaskForm-swGFHzNq.js`: 6.98 kB (gzip 2.53 kB)
- `dist/assets/Tasks-B181PDNY.js`: 27.19 kB (gzip 8.85 kB)
- Main JavaScript: 503.42 kB (gzip 157.37 kB); Vite reports a chunk-size advisory.
Chunk filenames vary after source changes. -->

### 2. Why is `@tanstack/react-query-devtools` a `devDependency`?
<!-- Write your answer in your own words here. -->

### 3. What does the built `index.html` contain, and how does the browser find the code for `/tasks/:id`?
<!-- Inspect `dist/index.html` and write your answer in your own words here. -->
