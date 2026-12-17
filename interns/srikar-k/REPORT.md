# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### My plan
<!-- How I planned the project with AI before writing code: the breakdown, the order, the structure. -->
Before writing code, I broke the project into 9 steps with Jarvis: setup, routing and auth, a typed API layer, the Tasks list with URL filters, cursor paging and an Overdue count, the create/edit form with 422 errors, task detail and delete, optimistic status updates, polish, and finally build, deploy and report. When the scope changed, I built only the Tasks slice and left Board, Dashboard and People as bonus.

For structure, all GoREST calls and query hooks live in src/api, the token lives in a Zustand store in src/store, custom hooks live in src/hooks, and each route has its own folder in src/pages. For each step, I explained my plan or filled in a skeleton first, and Jarvis wrote the rest.

### Step by step
<!-- Each main step, the prompts I used, what I kept or changed, and why. -->
1. Setup. Jarvis scaffolded Vite + React + TypeScript with Mantine, the tide theme, Router, TanStack Query and Zustand. I checked that dev, build and lint all ran cleanly.
2. Routes. I planned /login as public, and /tasks, /tasks/new, /tasks/:id and * inside ProtectedRoute and AppLayout. I used <Navigate replace /> so the protected page never shows before the redirect.
3. Login and logout. I wrote the auth store with sessionStorage. Logout clears the token and calls queryClient.clear(), so the next user can't see cached data. Login checks the token with GoREST, and 401 and 403 show different messages.
4. API layer. I asked for one request<T>() helper that adds the Bearer token, plus shared Task, User and Page<T> types. I approved fixing the types after we checked the real GoREST v3 response format.
5. Tasks list. I wrote the useDebounce cleanup, the useTaskFilters URL logic with a type guard, and the query key with filters and getNextPageParam. Overdue is calculated with useMemo, and I labelled it "overdue in loaded tasks" because only loaded pages are counted.
6. Form. I planned one controlled form for create and edit, a past-date check that's strict on create, PATCH with only the changed fields, and user_id: null to unassign. I wrote parseValidationErrors without any, so 422 errors appear under the right field.
7. Detail and delete. Delete goes through a confirm modal. On success I remove the detail cache, invalidate the lists and navigate with replace.
8. Move to. I explained the optimistic update: cancel queries, snapshot, update, roll back in onError, and refetch in onSettled. The menu is disabled while that row is saving.
9. Lazy loading. TasksPage stays in the main bundle, and the form, detail and 404 pages are lazy-loaded. Suspense wraps the Outlet so the sidebar stays mounted. I also added SPA fallback files for deploy.
10. Traps. I found both: T1 was key={index} in TasksPage, and T2 was a missing list invalidation in useUpdateTaskMutation.

### Hiccups and breakages
<!-- What broke, how I found it, how I fixed it. -->
- npm run dev failed with "Found another Vite dev process". An old server was still running, so I stopped it by its PID and started again.
- The first API types didn't match GoREST v3. After checking the docs, we fixed the ids, the enums, the cursor meta and the 422 format, and made 204 responses skip JSON parsing.
- The build failed on ApiError because of the erasableSyntaxOnly TypeScript setting. Jarvis rewrote the class fields to fix it.
- I guessed lastPage.nextCursor, but the real path is lastPage.meta.next_cursor, gated by meta.has_more.
- My priority type guard missed 'urgent', so it was added to TASK_PRIORITIES.
- T2: after editing a task, /tasks showed old badges until I refreshed. I traced it to the update mutation never invalidating the lists.
- T1: rows were keyed by index, so after filtering or a Move to, React could reuse the wrong row's DOM and menu state. Changed to key={task.id}.

### What I learned
- Server state belongs in TanStack Query, not useState. The query key must include everything the data depends on, and mutations must update or invalidate every affected query.
- Filters in the URL survive a refresh and can be shared. replace keeps the Back button useful.
- Derived values like the Overdue count should be calculated, not stored, so they never go out of sync.
- Optimistic updates need a snapshot and a rollback. cancelQueries stops old refetches from overwriting them.
- Semantic HTML matters: a button for actions, a link for navigation, and error messages under each field with aria-invalid.
- Always check the real API format instead of guessing. Two of my mistakes came from guessing.
- AI writes fast, but I still have to read every file. Both traps looked fine until I thought about what happens when the list changes.

## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/pages/Tasks/TasksPage.tsx | Session 11 | Yes, session 17 | "task rows use key={index} instead of key={task.id}... React matches rows by position, not by task, reusing the wrong row's DOM/state" |
| T2 | src/api/useTasks.ts | Session 12 | Yes, session 16 | "useUpdateTaskMutation updates the detail cache with setQueryData but never invalidates taskKeys.lists(), so going back to /tasks still shows the old badges and overdue count" |

### Sessions

#### Session 1 — 2026-12-16

**1. Setup**
- **Intern asked:** "I am at 2/5 in React, 1/5 in React Router and 1/5 in TankStack Query. I want to improve my understanding of these concepts through this project."
- **Intern's plan:** 9-step Tasks-slice plan (setup, routing/auth, typed API, Tasks list + URL filters + cursor paging + browser Overdue count, create/edit forms + 422 errors, task detail/delete + cache sync, optimistic status updates, polish/responsive, build/deploy/report)
- **What I did:** scaffolded Vite React TS app, installed Mantine + Router + TanStack Query + Zustand + Tabler icons + PostCSS plugins, configured `src/theme.ts`, Google Fonts (`Inter`), `postcss.config.cjs`, `.gitignore` (`.env*`), folder stubs (`src/api`, `src/components`, `src/hooks`, `src/store`, `src/utils`, `src/pages/*`), `AppLayout.tsx` + `AppLayout.module.css`, `README.md`, and verified `npm run build`, `npm run lint`, and `npm run dev` in browser with zero console errors
- **Concepts:** project scaffolding, theme configuration, AppShell layout
- **Intern's decision:** accepted (Phase 1 setup)
- **Intern explained back:** n/a (setup phase)
- **Questions they asked:** none yet
- **Evidence:** reported self-assessment (React 2/5, React Router 1/5, TanStack Query 1/5) and requested step-by-step learning focus
- **Trap planted:** none (Phase 1)


#### Session 2 — 2026-12-17

**1. Routes, protected routes, 404**
- **Intern asked:** filled in `ProtectedRoute` and `<Routes>` skeleton; explained placing `*` inside `ProtectedRoute` so unauthenticated users go to `/login` while authenticated users see 404 with the shared sidebar
- **Intern's plan:** keep `/login` public outside `ProtectedRoute` and `AppLayout`, redirect `/` to `/tasks`, and place `/tasks`, `/tasks/new`, `/tasks/:id`, and `*` inside `ProtectedRoute` -> `AppLayout`
- **What I did:** created `src/components/ProtectedRoute.tsx`, placeholder pages (`LoginPage`, `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `NotFoundPage`), updated `src/components/AppLayout.tsx` to render `<Outlet />`, and wired `<BrowserRouter>` + `<Routes>` in `src/App.tsx`
- **Concepts:** React Router, layout routes (`<Outlet />`), redirects (`<Navigate replace />`), 404 fallback
- **Intern's decision:** accepted and supplied the route structure and guard implementation
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** asked why `<Navigate to="/login" replace />` is better than redirecting in `useEffect` and what `replace` does; answered "prevents the protected page from rendering when the user is not authenticated... prevents the back button from returning the user to the unauthorized route and triggering another redirect" (correct); placed `*` inside `ProtectedRoute` to satisfy "all routes except `/login` protected" (correct)
- **Trap planted:** none


#### Session 7 — 2026-12-17

**1. Tasks list: API page function (first piece)**
- **Intern asked:** "Keeping the cursor out of the query key helps TanStack Query treat all pages as part of the same task list. When we load another page, only the pageParam changes, so TanStack Query fetches the next page and adds it to the existing results instead of creating a completely separate cache entry for each cursor. Note: Please verify as yes if you are making changes in codebase."
- **Intern's plan:** put filters in URL search params and include search, status, and priority in the query key; pass cursor as the infinite query page parameter.
- **What I did:** added `getTasks` to serialize search, status, priority, and cursor into GoREST's supported URL parameters and return `Page<Task>`; exported it from the API barrel.
- **Concepts:** URL filters, cursor paging, typed API calls.
- **Intern's decision:** implementation awaits review.
- **Intern explained back:** yes; explained that cursor belongs in `pageParam` so pages stay under one filtered-list cache entry.
- **Questions they asked:** none.
- **Evidence:** asked why cursor belongs in a page parameter; answered that TanStack Query then appends pages within one list cache entry (correct).
- **Trap planted:** none


#### Session 5 — 2026-12-17

**1. API layer and shared types (first piece)**
- **Intern asked:** "I would put the shared Task, User, and Page<T> types inside src/api/types.ts so they can be reused across the application without duplicating definitions. To include the session token in every API request, I would handle it inside the centralized request<T>() function. It will read the token from Zustand, add it to the Authorization header using Bearer, and send the request using fetch(). This avoids writing authentication logic repeatedly in different components."
- **Intern's plan:** define shared types in `src/api/types.ts`; read Zustand token in centralized `request<T>()` and attach a Bearer header.
- **What I did:** added typed API models and `src/api/client.ts` with centralized fetch, auth header, network and HTTP error handling; exported them from `src/api/index.ts`.
- **Concepts:** API layer, TypeScript generics, typed errors, request headers.
- **Intern's decision:** implementation awaits their review.
- **Intern explained back:** not yet.
- **Questions they asked:** none.
- **Evidence:** asked where types belong and how to attach session auth; answered with `src/api/types.ts` and Zustand-backed `request<T>()` (correct).
- **Trap planted:** none


#### Session 6 — 2026-12-17

**1. GoREST response types and request helper correction**
- **Intern asked:** "I approve the corrections. First verify the actual GoREST response formats, then update types.ts, client.ts, and index.ts wherever necessary. Keep the existing project structure. Explain the changes briefly, run the production build, and update REPORT.md. Do not commit or push until I review and approve the final changes."
- **Intern's plan:** approved corrections after confirming GoREST's response formats.
- **What I did:** checked the official GoREST v3 task, user, pagination, authentication, and error response references; corrected task/user fields, UUID ID types and enums, cursor-page metadata, and problem-detail validation errors; handled successful 204 responses without attempting JSON parsing; exported `UserStatus`.
- **Concepts:** aligning TypeScript contracts to API JSON, cursor pagination, HTTP no-content responses.
- **Intern's decision:** approved changes for implementation; final review pending.
- **Intern explained back:** not yet.
- **Questions they asked:** none.
- **Evidence:** identified `Task`, `User`, `Page<T>`, centralized request helper as shared integration contracts and approved updating them after API verification.
- **Build:** `npm run build` passed after adjusting `ApiError` fields for the project's `erasableSyntaxOnly` TypeScript setting.
- **Trap planted:** none


#### Session 3 — 2026-12-17

**1. Token store and ProtectedRoute**
- **Intern asked:** planned login/logout flow and filled in `useAuthStore` (`sessionStorage.getItem`, `setToken`, `clearToken`)
- **Intern's plan:** trim and validate token on `/login`, save in `sessionStorage` via Zustand, redirect after login; check Zustand token in `ProtectedRoute`; remove token, clear Zustand state, call `queryClient.clear()`, and redirect to `/login` on logout
- **What I did:** implemented `src/store/authStore.ts` (with empty-string guard on `setToken`), exported from `src/store/index.ts`, and wired `src/components/ProtectedRoute.tsx` to read `token` via `useAuthStore((state) => state.token)`
- **Concepts:** client state (Zustand), `sessionStorage`, selector subscriptions
- **Intern's decision:** accepted (supplied `authStore` implementation)
- **Intern explained back:** yes (HTML semantics and `sessionStorage` vs `VITE_` / `localStorage` / `queryClient.clear()`)
- **Questions they asked:** none
- **Evidence:**
  - HTML (follow-up from Session 2): asked why `"Tasks"` and `"Back to tasks"` use `<a>` (`Link`) while `"Log out"` uses `<button>` (`ActionIcon`) instead of `<div onClick>`; answered "we use `<a>` tags for navigation between pages and `<button>` for actions like logout. Unlike `<div onClick>`, these elements provide proper HTML semantics, built in keyboard accessibility and screen reader support" (correct)
  - Client state & security: asked why token lives in Zustand + `sessionStorage` rather than `VITE_` `.env` or `localStorage`, and why logout calls `queryClient.clear()`; answered "`sessionStorage` keeps the token after a page refresh but clears it when the browser tab is closed", "`VITE_` `.env` are exposed in the frontend", "`queryClient.clear()` removes cached data so the next user cannot access the previous user's data" (correct)
- **Trap planted:** none


#### Session 4 — 2026-12-17

**1. Login verification, SurfaceCard, and Logout**
- **Intern asked:** explained selector subscription in `ProtectedRoute` ("`useAuthStore((state) => state.token)` re-renders only when the token changes... avoiding unnecessary re-renders")
- **Intern's plan:** verify token on `/login`, save via Zustand/`sessionStorage`, redirect to tasks; on logout clear token + `queryClient.clear()` + redirect to `/login`
- **What I did:** created reusable `src/components/SurfaceCard.tsx` + `SurfaceCard.module.css`, `src/api/auth.ts` (`verifyToken` with `401`/`403`/`429`/network error handling), `src/pages/Login/LoginPage.tsx` + `LoginPage.module.css` (manual `useState` form state & validation), and wired logout + `"Signed in"` status in `src/components/AppLayout.tsx`
- **Concepts:** API layer separation, controlled inputs, `async`/`await` error handling, cache clearing on logout
- **Intern's decision:** accepted (pending verification)
- **Intern explained back:** yes (selector subscription in `ProtectedRoute`)
- **Questions they asked:** none
- **Evidence:** asked why `useAuthStore((state) => state.token)` uses a selector instead of calling `useAuthStore()`; answered "`useAuthStore((state) => state.token)` re-renders only when the token changes... using a selector improves performance by avoiding unnecessary re-renders" (correct)
- **Trap planted:** none


#### Session 8 — 2026-12-17

**1. Tasks list: custom `useDebounce` hook**
- **Intern asked:** filled in `useDebounce` `useEffect` (`setTimeout` + `clearTimeout` cleanup) and asked to move faster through remaining steps
- **Intern's plan:** build `useDebounce` with timer + cleanup so rapid keystrokes only trigger a request after typing pauses
- **What I did:** explained why we still proceed one small piece at a time per `AGENTS.md`, created `src/hooks/useDebounce.ts`, and exported it from `src/hooks/index.ts`; verified `npm run build` and `npm run lint`
- **Concepts:** custom hooks, `useEffect` cleanup, debouncing
- **Intern's decision:** accepted (supplied `useDebounce` effect body)
- **Intern explained back:** yes (explained timer cancellation on re-run/unmount, preventing extra requests, out-of-order overwrites, and stale updates after unmount)
- **Questions they asked:** none
- **Evidence:** JavaScript / Effects: asked how to schedule and clean up `useDebounce` and why cleanup matters; answered "`clearTimeout(timerId)`... prevents extra requests, and the results could even come back in the wrong order... leftover timer would still call `setDebouncedValue` on a component that's gone" (correct)
- **Trap planted:** none


#### Session 9 — 2026-12-17

**1. Tasks list: `useTaskFilters` and updated `getTasks` filters**
- **Intern asked:** provided `isPriority` type guard (`low`, `medium`, `high`), `URLSearchParams` cloning/deletion logic, `{ replace: true }` rationale, and flagged that `status` also needed a type guard instead of `as TaskStatus`
- **Intern's plan:** parse comma-separated priority values safely with a type guard, validate `status` with a type guard, clone `prev` into `new URLSearchParams(prev)` before setting/deleting keys, and pass `{ replace: true }` so Back skips filter tweaks
- **What I did:** added `TASK_STATUSES` and `TASK_PRIORITIES` (including `'urgent'`) in `src/api/types.ts`, updated `getTasks` in `src/api/tasks.ts` (`include=user`, `page[count]=true`, `sort=-created_at`, multi-value `filter[priority]`, `filter[user_id]`), and implemented `src/hooks/useTaskFilters.ts`
- **Concepts:** URL as state (`useSearchParams`), TypeScript type guards, browser history replacement
- **Intern's decision:** accepted (supplied type guard and `URLSearchParams` logic; Jarvis added `'urgent'` to `TASK_PRIORITIES`)
- **Intern explained back:** yes (explained why cloning `prev` creates a new reference, why deleting empty keys keeps URLs clean, and why `{ replace: true }` prevents Back button clutter)
- **Questions they asked:** none
- **Evidence:**
  - JavaScript & TypeScript: wrote `isPriority` type guard and `new URLSearchParams(prev)` update logic; noted `['low', 'medium', 'high']` omitted `'urgent'` from `TaskPriority`
  - Out-of-the-box thinking: proactively caught that `status` used `as TaskStatus` without runtime validation (e.g., `?status=banana`) and proposed validating it with a type guard too
- **Trap planted:** none


#### Session 10 — 2026-12-17

**1. Tasks list: `useTasksQuery`, `useUsersQuery`, and `401` handling**
- **Intern asked:** supplied `queryKey: ['tasks', 'list', filters]` and `getNextPageParam` logic; explained structural key comparison, prefix invalidation, why `undefined` stops pagination while `null` is a valid param, and why omitting `filters` mixes cached lists
- **Intern's plan:** hierarchical query key ending with `filters`, cursor-based `getNextPageParam` returning `undefined` when no next page exists
- **What I did:** added `src/api/useTasks.ts` (`taskKeys`, `useTasksQuery` using `lastPage.meta.has_more` and `lastPage.meta.next_cursor`), `src/api/users.ts` (`getUsers`, `useUsersQuery`), updated `src/api/client.ts` to clear the token on `401`, and exported from `src/api/index.ts`
- **Concepts:** TanStack Query (`useInfiniteQuery`), hierarchical query keys, cursor pagination, `401` session expiry
- **Intern's decision:** accepted (supplied query key and pagination logic; Jarvis adjusted field path to `lastPage.meta.next_cursor`)
- **Intern explained back:** yes (explained prefix invalidation, key comparison by value, `undefined` vs `null` in `getNextPageParam`, and stale filter cache bug)
- **Questions they asked:** none
- **Evidence:** TanStack Query: asked what belongs in `queryKey`, how `getNextPageParam` works, and what breaks if `filters` is omitted; answered all three accurately (note: guessed `lastPage.nextCursor` instead of `lastPage.meta.next_cursor`)
- **Trap planted:** none


#### Session 11 — 2026-12-17

**1. Tasks list UI, badges, and derived Overdue count**
- **Intern asked:** explained `isOverdue` rule (non-`done` task with `due_on` before today via `dayjs(..., 'day')`), derived `tasks`/`overdueCount` with `useMemo`, and why browser-side counting is incomplete at 500 tasks (proposed honest `"X overdue in loaded tasks"` label)
- **Intern's plan:** derive `tasks` and `overdueCount` from `data.pages` using a pure `isOverdue` helper instead of `useState`, and label the count honestly as loaded tasks
- **What I did:** created `src/utils/dates.ts` (`isOverdue`, `formatDueDate`, `getInitials`), `src/components/TaskBadges.tsx` (`StatusBadge`, `PriorityBadge` with Urgent alert icon), `src/pages/Tasks/TasksPage.tsx` + `TasksPage.module.css` (status tabs, debounced search, priority/assignee filters, URL preview strip, `Load more` cursor pagination, loading/error/empty states, `Sample` lock badge)
- **Concepts:** derived state (`useMemo`), accessibility (text + icon alongside colour), infinite query UI states
- **Intern's decision:** accepted (pending verification in browser)
- **Intern explained back:** yes (explained derived Overdue count and the 500-task pagination limit)
- **Questions they asked:** none
- **Evidence:**
  - Derived data & JavaScript: asked how Overdue is determined and what breaks at 500 tasks; answered "`dayjs(task.due_on).isBefore(dayjs(), 'day')`", "done task with a past date was finished", "count only covers the tasks the browser has loaded... goes up each time I click Load more", and proposed `"overdue in loaded tasks"` (correct)
- **Trap planted:** T1 in `src/pages/Tasks/TasksPage.tsx`


#### Session 12 — 2026-12-17

**1. Create/Edit `TaskForm`, `422` field errors, and `useCreateTaskMutation` / `useUpdateTaskMutation`**
- **Intern asked:** answered CSS responsive question (`flex: 1 1 100%` + `min-width: 0` on flex items), explained controlled vs. uncontrolled inputs and field-level `422` errors, outlined Create vs. Edit `due_on` and `POST` vs. `PATCH` diffing (`user_id: null` vs. `undefined`), and wrote `parseValidationErrors` + `onSuccess` cache strategy
- **Intern's plan:** share one controlled `TaskForm` for Create and Edit; disallow past `due_on` on Create (and only when changed on Edit); send full payload on `POST` and changed-only fields on `PATCH` (`user_id: null` to unassign); narrow `422` `errors` by `pointer` under each field; invalidate/update task queries on success
- **What I did:** created `src/api/errors.ts` (`parseValidationErrors`), added `getTask`/`createTask`/`updateTask` in `src/api/tasks.ts`, added `useTaskQuery`/`useCreateTaskMutation`/`useUpdateTaskMutation` in `src/api/useTasks.ts`, built `src/components/TaskForm.tsx`, and wired `/tasks/new` in `src/pages/TaskForm/TaskFormPage.tsx`
- **Concepts:** controlled inputs, `useMutation`, RFC 9457 `422` field errors, `PATCH` merge-patch semantics
- **Intern's decision:** accepted (supplied `parseValidationErrors` and validation/diffing rules)
- **Intern explained back:** yes (controlled inputs as single source of truth, `aria-invalid` + phone visibility for field-level `422` errors, and `min-width: 0` overriding `min-width: auto` in flex layouts)
- **Questions they asked:** none
- **Evidence:**
  - CSS (follow-up from Session 11): asked why `@media (max-width: 48em)` uses `flex: 1 1 100%; min-width: 0;` instead of `320px`; answered "`flex: 1 1 100%` means the control can grow, can shrink, and starts at 100% of the row... `min-width: 0` is needed because a flex item's default `min-width` is `auto`... lets the item shrink" (correct)
  - Forms & JS: explained controlled vs. uncontrolled inputs, `422` pointer-to-field mapping + `aria-invalid`, and narrowed `unknown` `error.body` without `any` in `parseValidationErrors` (correct)
- **Trap planted:** T2 in `src/api/useTasks.ts`


#### Session 13 — 2026-12-17

**1. Task detail, edit, and delete confirmation modal**
- **Intern asked:** explained `noValidate` + `required` (`aria-required` + label asterisk) and outlined delete confirmation modal + `removeQueries(taskKeys.detail(id))` + `invalidateQueries(taskKeys.lists())` + `navigate('/tasks', { replace: true })`
- **Intern's plan:** guard destructive delete with a Mantine `Modal` (Cancel focused by default, loading/error handling), remove detail cache on delete to avoid a 404 refetch, invalidate lists, and replace history
- **What I did:** added `deleteTask` in `src/api/tasks.ts`, `useDeleteTaskMutation` in `src/api/useTasks.ts`, and built `src/pages/TaskDetail/TaskDetailPage.tsx` (loading skeleton, 404/error Retry, read-only `Sample` guard, `TaskForm` edit mode with changed-fields `PATCH`, and delete `Modal`)
- **Concepts:** route params (`useParams`), cache removal vs. invalidation, confirmation modal (`useDisclosure`)
- **Intern's decision:** accepted (supplied delete cache and modal strategy)
- **Intern explained back:** yes (explained `noValidate` vs `required` and `removeQueries` vs `invalidateQueries`)
- **Questions they asked:** none
- **Evidence:**
  - HTML: asked why `<form noValidate>` is used alongside `required`; answered "`noValidate` turns off the browser's built-in validation... `required` still does a job: it adds `aria-required`, so screen readers announce the field as required, and Mantine shows the asterisk" (correct)
  - TanStack Query: explained why `removeQueries` is used instead of `invalidateQueries` on the deleted task detail key (correct)
- **Trap planted:** none


#### Session 14 — 2026-12-17

**1. Optimistic status updates with rollback (`Move to` menu)**
- **Intern asked:** explained `onMutate` (cancelling queries, snapshotting `lists` and `detail`, immutable cache update, returning context), `onError` (rollback + notification), `onSettled` (invalidation), and why `await queryClient.cancelQueries` prevents stale refetches from overwriting optimistic writes
- **Intern's plan:** add `useMoveTaskStatusMutation` with `onMutate`/`onError`/`onSettled` and disable the row's menu while pending
- **What I did:** added `useMoveTaskStatusMutation` in `src/api/useTasks.ts` and a `"Move to"` Mantine `Menu` on non-`read_only` rows in `src/pages/Tasks/TasksPage.tsx`
- **Concepts:** optimistic updates, cache snapshots, `onError` rollback, `onSettled` refetch
- **Intern's decision:** accepted (supplied optimistic update lifecycle and pending-row guard)
- **Intern explained back:** yes (explained `cancelQueries` race condition, rollback on failure, and `onSettled` reconciliation)
- **Questions they asked:** none
- **Evidence:** TanStack Query: asked what `onMutate`, `onError`, `onSettled` do and why `cancelQueries` is awaited first; answered all four accurately, including disabling the row menu while pending to prevent races (correct)
- **Trap planted:** none


#### Session 15 — 2026-12-17

**1. Lazy-loaded routes, `Suspense` fallback, and SPA fallback**
- **Intern asked:** proposed keeping `TasksPage` in the main bundle while lazy-loading `TaskFormPage`, `TaskDetailPage`, and `NotFoundPage`, with `<Suspense>` around `<Outlet />` in `AppLayout`
- **Intern's plan:** keep `TasksPage` eager for fast initial landing, split heavier form/detail/404 pages into separate `dist/` chunks, and wrap `<Outlet />` in `<Suspense>` so the sidebar stays mounted
- **What I did:** updated `src/App.tsx` with `React.lazy` for `TaskFormPage`, `TaskDetailPage`, and `NotFoundPage`, wrapped `<Outlet />` in `<Suspense>` with `Skeleton` fallback in `src/components/AppLayout.tsx`, and added `vercel.json` + `public/_redirects` for SPA routing fallback
- **Concepts:** code splitting (`React.lazy`, `Suspense`), SPA history fallback
- **Intern's decision:** accepted (supplied code-splitting strategy)
- **Intern explained back:** yes (explained why `TasksPage` stays eager and heavier/rare routes split out)
- **Questions they asked:** none
- **Evidence:** JavaScript / Build: explained route-level code splitting trade-offs (`TasksPage` eager vs. `@mantine/dates`/`Modal` routes lazy) and keeping sidebar mounted via `<Suspense>` in `AppLayout` (correct)
- **Trap planted:** none


#### Session 16 — 2026-12-17

**1. Trap T2 found and fixed**
- **Intern asked:** `"I found a trap: in useTasks.ts, useUpdateTaskMutation updates the detail cache with setQueryData but never invalidates taskKeys.lists()..."`
- **What I did:** confirmed T2, marked it found in the Trap register, and added `queryClient.invalidateQueries({ queryKey: taskKeys.lists() })` to `useUpdateTaskMutation` in `src/api/useTasks.ts`
- **Concepts:** cache invalidation after mutations
- **Evidence:** Out-of-the-box thinking / TanStack Query: identified missing `taskKeys.lists()` invalidation in `useUpdateTaskMutation` and explained the exact stale-list symptom (correct)


#### Session 17 — 2026-12-17

**1. Trap T1 found and fixed**
- **Intern asked:** `"I found a trap: in TasksPage.tsx the task rows use key={index} instead of key={task.id}..."`
- **What I did:** confirmed T1, marked it found in the Trap register, and updated `src/pages/Tasks/TasksPage.tsx` to use `key={task.id}`
- **Concepts:** React list reconciliation (`key` stability)
- **Evidence:** Out-of-the-box thinking / React: identified `key={index}` in `TasksPage.tsx` and explained how filtering/reordering/optimistic moves reuse the wrong row's DOM and `Menu` state (correct)
