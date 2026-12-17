# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### 1. My Plan

My goal was to build the Tasks feature of TaskTide using React and TypeScript, following the given requirements and Figma design as closely as possible.

I divided the work into smaller steps so that I could understand each concept before moving to the next implementation.

My plan was to:

1. Set up the React + TypeScript project using Vite and install the required dependencies.
2. Understand the folder structure and organize the application into components, pages, hooks, API functions, and stores.
3. Implement routing, protected routes, login, and logout.
4. Build a reusable API layer using TypeScript, including proper handling of HTTP errors.
5. Implement the tasks list with filters, URL search parameters, debounced search, and cursor-based pagination.
6. Build create and edit task forms with client-side validation and server-side validation error handling.
7. Implement task details, delete confirmation, and permission-based UI using `read_only`.
8. Add optimistic updates for task status changes.
9. Implement light/dark theme switching and polish the UI.

I followed a step-by-step learning approach. Before implementing major features, I tried to understand the concepts, explain my approach, and then review and test the implementation.

### 2. Step by Step

#### 1. Project Setup

- Created a React + TypeScript project using Vite.
- Installed required libraries like Mantine, React Router, TanStack Query, and Zustand.
- Created the folder structure and configured the theme.

#### 2. Routing

- Created different pages for Login, Tasks, Task Details, and Task Form.
- Implemented protected routes.
- Added lazy loading and a 404 page.

#### 3. Authentication

- Implemented token-based login and logout.
- Used Zustand and `sessionStorage` to manage the token.
- Cleared the query cache during logout.

#### 4. API Integration

- Created API functions for tasks and users.
- Defined TypeScript interfaces for API requests and responses.
- Implemented common error handling for different HTTP status codes.

#### 5. Tasks List

- Displayed the list of tasks.
- Added search, status, and priority filters.
- Stored filters in URL parameters.
- Implemented debounced search and Load More using cursor pagination.

#### 6. Create and Edit Tasks

- Created a reusable task form.
- Added validation for required fields and due dates.
- Handled backend validation errors.
- Implemented task assignment and unassignment.

#### 7. Task Details and Delete

- Created a page to view individual task details.
- Added edit and delete options.
- Added a confirmation modal before deleting a task.
- Handled read-only tasks.

#### 8. Optimistic Updates

- Added the option to change task status.
- Updated the UI immediately before receiving the API response.
- Implemented rollback if the API request failed.

#### 9. Theme and UI

- Added light and dark theme switching.
- Stored theme preference in `localStorage`.
- Improved the UI and responsiveness.

### 3. Hiccups and Breakages

#### Authentication
Initially, I found it difficult to understand protected routes, redirects, and token management. I learned how to handle them using React Router and Zustand.

#### API Errors
I learned that `fetch()` does not automatically throw errors for HTTP status codes like 401 and 422. I handled these errors manually.

#### Assignee Issue
After creating a task, the assignee was displayed as "Unassigned". The API did not always return the nested user object. I fixed this by matching `user_id` with the active users list.

#### Search and Pagination
I faced difficulty understanding URL parameters, query keys, and cursor pagination. I learned how they work together.

#### Form Validation
I learned how to display backend validation errors under the correct form fields and send only changed fields in PATCH requests.

#### Optimistic Updates
I initially found it difficult to understand how to update the UI before receiving the server response. I learned how to save previous data and restore it if the request failed.

### 4. What I Learned

- React components, props, and hooks.
- TypeScript interfaces and types.
- React Router and protected routes.
- API integration using Fetch API.
- TanStack Query for fetching and updating data.
- Zustand for state management.
- Form handling and validation.
- Search, filters, and pagination.
- Optimistic updates and cache management.
- Mantine UI and CSS Modules.
- Browser storage using `sessionStorage` and `localStorage`.

Overall, this project helped me understand how to build a frontend application step by step, integrate backend APIs, handle errors, and debug real-world issues. It also improved my confidence in React and TypeScript.## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/components/ProtectedRoute.tsx | Session 2 | Yes, Session 9 | "The protected page rendered before authentication was checked, so I used `<Navigate />` to prevent unauthorized content from rendering." |
| T2 | src/pages/Tasks/TasksPage.tsx | Session 5 | Yes, Session 9 | "Using the array index as a key could cause incorrect row reuse when filtering or deleting tasks, so I used the stable `task.id`." |
| T3 | src/api/useTasks.ts | Session 8 | Yes, Session 9 | "Failed optimistic updates left incorrect data in the UI, so I restored the previous cached data in `onError` to roll back failed changes." |

### Sessions

#### Session 1 — 2026-12-17

**Setup**
- **Intern asked:** Planned a 9-step Tasks-only scope in React + TypeScript and asked to review the plan, suggest folder structure, and proceed step by step.
- **What I did:** Reviewed the plan against the brief, noted missing items (404 route, lazy-loaded pages, `read_only` handling, reusable card, `401`/`403`/`422`/`429` handling, SPA fallback, README questions), flagged that Figma MCP could not access the Figma file, scaffolded Vite (`react-ts`), installed Mantine + Router + TanStack Query + Zustand + PostCSS, configured `src/theme.ts` (`tide` palette) and Google Fonts `Inter`, created the folder structure, built an empty `AppShell` with CSS Modules, updated `.gitignore` (`.env*`), and created `README.md` and `REPORT.md`.
- **Concepts:** Project setup, Mantine theme, `QueryClientProvider`, `AppShell`, CSS Modules
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None


#### Session 2 — 2026-12-17

**1. Routes, protected routes, and 404**
- **Intern asked:** Answered routing questions on `<Outlet />`, `replace` in `<Navigate>`, and lazy-loading `TasksPage` and `TaskDetailPage`.
- **Intern's plan:** Use `<Outlet />` inside a protected route wrapper to render child routes when authenticated and redirect to `/login` when not; lazy-load `TasksPage` and `TaskDetailPage`.
- **What I did:** Created placeholder pages (`LoginPage`, `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `NotFoundPage`), `ProtectedRoute.tsx`, `AppLayout.tsx` (with `<Outlet />` and sidebar `NavLink`s), and wired `BrowserRouter` with `<Suspense>` lazy routes and `*` 404 in `App.tsx`.
- **Concepts:** React Router nested layouts, protected routes, `replace` redirects, code splitting with `React.lazy` and `Suspense`
- **Intern's decision:** accepted
- **Intern explained back:** yes ("`<Suspense fallback={...}>` displays a temporary loading UI while a lazy-loaded component is being downloaded")
- **Evidence:** Asked why `replace` is used on `<Navigate to="/login" replace />`; answered "replaces the current page in browser history instead of adding a new entry, preventing the user from going back to the protected page" (correct).
- **Trap planted:** T1 in `src/components/ProtectedRoute.tsx`

#### Session 3 — 2026-12-17

**1. Token login and logout**
- **Intern asked:** Answered questions on `sessionStorage` vs `localStorage`/`VITE_`, `queryClient.clear()`, Zustand `setToken`/`clearToken`, and `<form onSubmit>`.
- **Intern's plan:** Store the token in Zustand + `sessionStorage`, clear both and call `queryClient.clear()` on logout.
- **What I did:** Created `src/store/authStore.ts`, reusable `src/components/CardBox.tsx` + CSS Module, `src/pages/Login/LoginPage.tsx` + CSS Module (validates token with one GoREST request), wired `ProtectedRoute.tsx` to `useAuthStore`, and added logout to `AppLayout.tsx`.
- **Concepts:** Client state (Zustand + `sessionStorage`), `queryClient.clear()`, reusable `children` wrapper component
- **Intern's decision:** accepted
- **Intern explained back:** yes ("checks whether the user is already logged in; if a valid token exists, redirects to `/tasks` instead of showing login again")
- **Evidence:** Asked (HTML) why the login input and submit button should be inside `<form onSubmit={...}>` instead of just `<button onClick={...}>`; answered "handles form submission properly, supports pressing Enter to submit and provides built-in HTML validation" (correct).
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None

#### Session 4 — 2026-12-17

**1. GoREST v3 API layer and types**
- **Intern asked:** Answered questions on `fetch()` error handling (`401`/`422`), `204 No Content`, and `Page<T>` structure for cursor pagination.
- **Intern's plan:** Check `response.ok` / `response.status` manually (and skip `response.json()` on `204`), and type `Page<T>` with `data: T[]` and `meta: { has_more, next_cursor, total? }`.
- **What I did:** Created `src/api/types.ts`, `src/api/client.ts` (`ApiError` + `apiFetch` handling `401`, `403`, `404`, `422`, `429`, `204`), `src/api/tasks.ts`, and `src/api/users.ts`, and updated `LoginPage.tsx` to use `verifyToken` instead of calling `fetch` directly.
- **Concepts:** Typed `fetch` wrapper, `Authorization` header, `Page<T>` generics, structured API errors
- **Intern's decision:** accepted
- **Intern explained back:** yes ("401 means the token is invalid/expired so we clear it; `!tokenOverride` prevents clearing an existing session token during login verification")
- **Evidence:** Asked (JS) whether `fetch()` rejects on `401`/`422` and what happens on `204` with `response.json()`; answered `fetch()` does not reject on HTTP status codes (must check `response.ok`/`status`) and `response.json()` on `204` throws a parse error because there is no body (correct).
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None

#### Session 5 — 2026-12-17

**1. Tasks list, filters, URL params, and cursor pagination**
- **Intern asked:** Answered questions on URL search params (`useSearchParams`), query keys including filters, and `useDebounce` `clearTimeout` cleanup.
- **Intern's plan:** Store filters in `useSearchParams`, include active filters in the `['tasks', filters]` query key, and use `clearTimeout` in `useEffect` cleanup for debounced search.
- **What I did:** Created `src/hooks/useDebounce.ts`, `src/hooks/useTaskFilters.ts`, `src/api/useTasks.ts` (`useTasksInfinite` with `useInfiniteQuery` and `useActiveUsers`), `src/components/TaskBadges.tsx` (`StatusBadge` & `PriorityBadge`), and `src/pages/Tasks/TasksPage.tsx` + `TasksPage.module.css`.
- **Concepts:** URL as state, debounced search, `useInfiniteQuery` cursor pagination, query keys
- **Intern's decision:** accepted
- **Evidence:** Asked (CSS) why `TasksPage.module.css` uses `var(--mantine-spacing-md)` / `var(--mantine-color-tide-6)` and what `flex-wrap: wrap` does on `.filters`; answered that Mantine CSS variables keep spacing/colours consistent and easy to update, and `flex-wrap: wrap` wraps filters onto the next line on narrow screens instead of overflowing (correct).
- **Trap planted:** T2 in `src/pages/Tasks/TasksPage.tsx`

#### Session 6 — 2026-12-17

**1. Create and edit task form with 422 handling**
- **Intern asked:** Answered questions on client-side validation (`title` required, `due_on` not in the past for new tasks while keeping existing past dates on edit), `422` `pointer` mapping, and `queryClient.invalidateQueries` in `onSuccess`.
- **Intern's plan:** Strip `/` from `item.pointer` to populate `fieldErrors`, validate `title` and `due_on` on submit, and invalidate `['tasks']` on mutation success.
- **What I did:** Added `useTask`, `useCreateTask`, and `useUpdateTask` to `src/api/useTasks.ts`, added `/tasks/:id/edit` to `src/App.tsx`, and built `TaskFormPage.tsx` + `TaskFormPage.module.css` using `CardBox`, controlled inputs (no `@mantine/form`), client-side validation, `PATCH` diffing (`user_id: null` to unassign), and `422` field error mapping.
- **Concepts:** Controlled inputs, client-side validation, `useMutation`, cache invalidation, `422` `pointer` mapping
- **Intern's decision:** accepted
- **Intern explained back:** yes ("PATCH only updates changed fields to avoid overwriting unchanged values, and `user_id: null` tells the backend to remove the assignee instead of ignoring it")
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None

#### Session 7 — 2026-12-17

**1. Task detail and delete confirmation**
- **Intern asked:** Answered questions on `useParams()`, `enabled: Boolean(id)`, cache removal + invalidation + `replace: true` after delete, and `read_only` UI rules.
- **Intern's plan:** Read `id` with `useParams()`, gate `useTask` with `enabled: Boolean(id)`, hide Edit/Delete when `read_only` is true, and remove/invalidate queries + redirect with `replace: true` on delete.
- **What I did:** Added `useDeleteTask` to `src/api/useTasks.ts` and built `TaskDetailPage.tsx` + `TaskDetailPage.module.css` with `CardBox`, loading skeletons, error + Retry, `read_only` badge, and a Mantine `Modal` delete confirmation.
- **Concepts:** Route params, conditional queries (`enabled`), `Modal` confirmation (`useDisclosure`), cache removal & invalidation
- **Intern's decision:** accepted
- **Intern explained back:** yes ("`cancelQueries()` stops ongoing task requests so an older response doesn't overwrite the optimistic update")
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None

#### Session 8 — 2026-12-17

**1. Optimistic status updates**
- **Intern asked:** Explained `onMutate`, `onError`, and `onSettled` for optimistic updates.
- **Intern's plan:** Cancel ongoing queries, snapshot previous data and return it from `onMutate`, restore on `onError`, and invalidate in `onSettled`.
- **What I did:** Added `useUpdateTaskStatus` in `src/api/useTasks.ts` and a `"Move to"` `Menu` on editable rows in `TasksPage.tsx`.
- **Concepts:** Optimistic updates, `cancelQueries`, `setQueriesData`, `onSettled` invalidation
- **Intern's decision:** accepted
- **Intern explained back:** yes ("`cancelQueries()` stops ongoing task requests so an older response doesn't overwrite the optimistic update")
- **Trap planted:** T3 in `src/api/useTasks.ts`

#### Session 9 — 2026-12-17

**1. Theme toggle and UI polish**
- **Intern asked:** Answered why theme preference is stored in `localStorage` instead of `sessionStorage`.
- **Intern's plan:** Persist light/dark preference in `localStorage` so it survives browser restarts, since it isn't sensitive like the auth token.
- **What I did:** Created `src/hooks/useThemePreference.ts` (`useState` + `useEffect` + `localStorage` + `useMantineColorScheme`) and added the theme toggle button to `AppLayout.tsx`.
- **Concepts:** `localStorage` persistence, `useMantineColorScheme`
- **Intern's decision:** pending test/review
**2. Assignee fallback fix**
- **Intern asked:** "When I create a task and assign it to a user, the task list still displays it as 'Unassigned'. Please investigate and fix this issue."
- **What I did:** Updated `TasksPage.tsx` and `TaskDetailPage.tsx` to resolve the assignee from `useActiveUsers()` via `task.user_id` when `task.user` is omitted by GoREST, falling back to `User #<id>` if `user_id` is present.
- **Evidence:** Intern noticed a real edge case where GoREST's `include=user` did not populate `task.user` on a newly created task (out-of-the-box thinking / testing).
- **Trap planted:** None
