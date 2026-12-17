# TaskTide — Report (Track B)

# Part 1 — Written by me (the intern)

### My plan

Before starting implementation, I discussed the project requirements and structure with the AI coding assistant. I first clarified the updated scope: the mandatory work would focus on the Tasks slice, while Board, Dashboard, and People would remain optional bonus features. I chose to concentrate on completing the required task-management workflow instead of spreading the available time across extra screens.

I planned the application around the main user journey:

1. **Authentication:** provide a login page where a user can enter and verify a GoREST token, keep the token in the client-side auth store, and clear authentication data when logging out.
2. **Routing and application layout:** separate public and protected routes, use a shared application shell for authenticated pages, and provide a not-found page for unknown routes.
3. **API and data types:** create typed models and a centralized API client so requests, authorization headers, response handling, and errors would be handled consistently.
4. **Task listing:** build the Tasks page with filters and search represented in the URL, cursor-based pagination, and clear loading, error, and empty states.
5. **Task creation and editing:** use a reusable form, validate user input, support server-side validation errors, and send only changed fields when updating an existing task.
6. **Task actions:** support viewing and deleting tasks with suitable restrictions, and update task status optimistically while keeping a rollback path if the request fails.
7. **Final checks:** run the build and lint checks, verify the important routes and user flows in the browser, and document how the application is structured and deployed.

I agreed on a folder structure that separated API functions, reusable components, hooks, pages, routes, and Zustand stores. My intention was to keep responsibilities clear: API files would communicate with GoREST, hooks would manage reusable state and query behaviour, components would provide reusable UI, and page components would compose those pieces into screens.

Because I selected Track B, I used AI to help implement parts of the application. My responsibility was not simply to accept generated code. I worked through the requirements, asked for explanations of important decisions, specified behaviour, reviewed changes, requested corrections, and checked the application as it developed. I also used the project as an opportunity to understand the code well enough to explain its purpose and trade-offs.

### Step by step

**1. Project setup and application structure**

I started by confirming the Tasks-only scope and agreeing on the initial project structure. The application was scaffolded with Vite, React, and TypeScript. I used Mantine for UI components and theming, CSS Modules for component-specific styling, React Router for navigation, TanStack Query for server state, and Zustand for authentication state.

I reviewed the purpose of the providers in the entry point, including `MantineProvider`, `QueryClientProvider`, and the notification provider. I also discussed why the application shell should be shared across protected pages and why nested routes use React Router's `<Outlet />`. This gave the project a consistent base before the individual pages were built.

**2. Routing and authentication**

I planned the main routes: `/login`, `/tasks`, `/tasks/new`, `/tasks/:id`, and a wildcard route for unknown paths. I also specified how the root route should redirect based on authentication. The implementation used a protected route around the authenticated application area, while the login page remained public.

For authentication, I chose to keep the token in a Zustand store backed by `sessionStorage`. I asked about the difference between session storage, local storage, and exposing a token through a Vite environment variable. I learned that a client-side environment variable is included in the built frontend and should not be treated as a place for a user's private token. I also specified that logout should clear both the token and the TanStack Query cache so data from the previous session would not remain in the application.

**3. Centralized API client and TypeScript models**

I planned a shared API client instead of writing separate fetch and error-handling logic in every page. The implementation introduced typed models for tasks, users, paginated responses, and request inputs. The API client handled authorization headers, successful responses, empty `204` responses, and API errors.

I specifically reviewed how `422` validation responses could be associated with individual form fields, and why a `401` response should clear an invalid session. While connecting the API functions, the identifier types were adjusted after checking the actual GoREST v3 response format. This reinforced the importance of checking the real API contract instead of assuming that identifiers would be numeric.

**4. URL-based filters, search, and cursor pagination**

For the Tasks page, I wanted filters and search to remain in the URL rather than existing only in temporary component state. This means the current view can be refreshed, bookmarked, shared, and navigated with the browser's Back and Forward buttons. The filters included status, priority, assignee, search text, and sorting.

I also discussed why every value that can change the server response must be represented in the TanStack Query query key. Search text was debounced to avoid making a request for every keystroke, while the other filters were intended to update immediately. The list used cursor pagination: the next cursor is requested only when the API indicates that another page exists. The page also included a Load more action and a horizontally scrollable table layout for smaller screens.

**5. Task creation, editing, and deletion**

I planned a reusable task form for both creating and editing tasks. I reviewed controlled inputs, client-side validation, and the difference between client validation and server-side `422` errors. I also specified that create and edit modes should not always have identical validation rules. For example, an existing overdue task should remain editable rather than being blocked simply because its current due date is in the past.

For updates, I discussed sending a partial `PATCH` payload containing only fields that changed. I also clarified the difference between omitting `user_id` and explicitly sending `user_id: null`: omitting the field leaves it unchanged, while `null` represents unassigning the user. For deletion, I requested a confirmation step and restrictions based on task status, with checks in both the UI and the action handler rather than relying only on a disabled button.

**6. Optimistic status updates and cache handling**

I reviewed the optimistic update flow used for changing a task's status. The intended sequence was to cancel relevant in-flight queries, save a snapshot of the previous list data, update the cache immediately, restore the snapshot if the mutation fails, and then synchronize with the server when the mutation settles.

During my review of `src/api/useStatusMutation.ts`, I independently identified that the error handler did not restore the previous data from the mutation context and that cache invalidation was placed in `onSuccess` instead of `onSettled`. I asked for those issues to be corrected and for the status dropdown to be connected to the Tasks page. This was an important review step because the interface should not leave an incorrect status visible after a failed request.

**7. Loading, error, empty, and deployment behaviour**

I asked for loading, error, and empty states to be handled separately. An API failure should not be presented as an empty list, because those states mean different things to the user. Reusable error and empty-state components were added, including retry behaviour where appropriate.

I also reviewed the need for single-page application fallback configuration. React Router handles navigation in the browser, but a hosting provider may receive a direct request for a nested path such as `/tasks/42`. The host therefore needs to serve the application's entry point for supported frontend routes. The project documentation was updated to explain the build output, lazy-loaded chunks, and the role of development-only tools.

**8. Review, corrections, and final verification**

I used build and lint checks during implementation and reviewed the requirements again near the end. The final audit highlighted issues in the protected-route redirect and create-mutation cache invalidation, as well as the overdue-count requirement. I requested that these be addressed. The overdue count was derived from the loaded task pages, with duplicate task IDs removed and completed tasks excluded.

The trap review involved different kinds of contribution. I independently identified T4 by reviewing the optimistic update logic. For T2, I explicitly specified that all response-affecting filters must be included in the query key; the log records that the corresponding correction was made during that requirement update, rather than claiming I independently discovered the planted issue. T1 and T3 were surfaced during the final audit and then corrected after I requested the fixes. I consider this distinction important because the report should accurately describe how each issue was found.

### Hiccups and breakages

- **Route protection needed a synchronous redirect.** The final audit identified that the protected route's redirect behaviour needed to be corrected. I requested the change to use React Router's `<Navigate to="/login" replace />` directly when no token is available. This avoids waiting for an effect before redirecting an unauthenticated user.
- **The query key needed to represent all active filters.** TanStack Query uses query keys to identify cached server data. I explicitly required all response-affecting filters, including priorities and search, to be included. The query key was updated so different filter combinations would not incorrectly share cached results.
- **Creating a task needed to refresh the task list.** The audit found that the create mutation needed to invalidate the task-list queries after a successful creation. I requested the correction so the list could fetch the updated server data rather than continue showing stale results.
- **Optimistic updates needed a complete rollback.** I found that the status mutation did not restore the previous cached lists on failure and that invalidation was not in the appropriate settled callback. I requested the rollback and `onSettled` corrections, then reviewed how the mutation context is used to restore the previous state.
- **API response types needed to match the real service.** Checking the GoREST v3 responses showed that identifiers were UUID strings rather than numeric values. The TypeScript types and API functions were adjusted to match the actual response format.
- **Direct navigation required hosting fallback configuration.** A client-side route can work when navigating inside the app but fail on a page refresh if the host looks for a physical file at that route. I reviewed the SPA fallback configuration added for deployment.
- **Verification needed to cover more than compilation.** Build and lint checks are useful, but they do not prove that every user flow works in the browser. I therefore treated route behaviour, authentication, task actions, validation, pagination, and the overdue count as browser-verification areas as well. The agent log records the checks completed and the final end-to-end GoREST browser-testing confirmation.

### What I learned

This project helped me connect React concepts to a complete application instead of learning each topic in isolation.

- **React and component structure:** I became more comfortable with reusable components, controlled inputs, props, hooks, and separating page-level composition from reusable UI behaviour.
- **Routing:** I learned how nested routes and `<Outlet />` support shared layouts, how protected routes restrict access, why redirects may use `replace`, and why a deployed single-page application needs a fallback for nested URLs.
- **Authentication and client state:** I understood how Zustand can hold authentication state, how `sessionStorage` can persist a session for the browser tab, and why logout should clear cached server data as well as the token.
- **API design and TypeScript:** I learned the value of a centralized API client, typed request and response models, generics, handling `204` responses, and mapping server validation errors to the relevant form fields.
- **TanStack Query:** I developed a clearer understanding of query keys, cache isolation, `useQuery`, `useInfiniteQuery`, cursor pagination, mutations, invalidation, and why cache updates must reflect every parameter that affects the response.
- **Forms and PATCH requests:** I learned how to reuse one form for create and edit flows, distinguish client-side validation from server-side validation, and build partial update payloads without accidentally clearing fields that were not changed.
- **Optimistic updates:** I understood why optimistic UI needs a snapshot, why in-flight queries are cancelled before updating cached data, how rollback works in `onError`, and why synchronization in `onSettled` covers both success and failure.
- **Debugging and code review:** I learned to review behaviour rather than only whether code compiles. In particular, I checked the optimistic update lifecycle myself and identified T4. I also learned to distinguish an issue I independently found from one surfaced by an audit or addressed through a requirement I specified.
- **Working with AI:** I learned to give the assistant concrete requirements, ask why a particular approach was chosen, check generated changes against the API and project requirements, and request corrections when behaviour was incomplete. AI helped with implementation, but I still needed to understand the resulting code and verify the application before treating a feature as complete.

My main takeaway is that completing a frontend feature involves more than building its visible UI. The URL, API contract, query cache, validation rules, loading and error states, and failure behaviour all affect whether the feature is reliable. I want to carry this way of thinking into future React and full-stack projects.

## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File                          | Planted    | Found                               | Intern's explanation                                                                                                         |
| ---- | ----------------------------- | ---------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| T1   | src/routes/ProtectedRoute.tsx | Session 2  | Revealed in audit, fixed Session 21 | Replaced `useEffect` + `navigate` with synchronous `<Navigate to="/login" replace />`                                        |
| T2   | src/api/useTasksQuery.ts      | Session 9  | Fixed in Session 20                 | Fixed during intern's explicit query-key requirement ("Keep all response-affecting filters in the TanStack Query query key") |
| T3   | src/api/useTaskMutations.ts   | Session 12 | Revealed in audit, fixed Session 21 | Added `onSuccess` invalidating `['tasks', 'list']`                                                                           |
| T4   | src/api/useStatusMutation.ts  | Session 15 | Yes, session 16                     | "onError didn't restore previousLists from context, and invalidation was in onSuccess instead of onSettled"                  |

### Sessions

#### Session 2 — 2026-12-16

**1. Routing plan & ProtectedRoute**

- **Intern asked:** "For our TaskTide application, I would define five main routes: `/login`, `/tasks`, `/tasks/new`, `/tasks/:id`, and `*`..."
- **Intern's plan:** five routes (`/login`, `/tasks`, `/tasks/new`, `/tasks/:id`, `*`), `ProtectedRoute` checking Zustand token and rendering `AppShellLayout` with `<Outlet />`
- **What I did:** updated `src/components/AppShellLayout.tsx` to render `<Outlet />`, created placeholder route pages (`LoginPage`, `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `NotFoundPage`), and wrote `src/routes/ProtectedRoute.tsx`
- **Concepts:** React Router layouts (`<Outlet />`), protected routes
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained `<Outlet />` layout sharing and separating `/login` outside `ProtectedRoute`)
- **Questions they asked:** none
- **Evidence:** explained layout nesting with `<Outlet />` and separating `/login`; omitted root `/` route in initial route list
- **Trap planted:** T1 in `src/routes/ProtectedRoute.tsx`

#### Session 3 — 2026-12-16

**1. AppRouter, root redirect, and lazy routes**

- **Intern asked:** "If someone visits the root URL `/`, I think we should redirect them to `/tasks` if they are already logged in, and to `/login` if they are not authenticated... For editing a task, I would prefer using `/tasks/:id` for both viewing and editing..."
- **Intern's plan:** redirect `/` -> `/tasks` (and `/login` when unauthenticated), keep edit on `/tasks/:id`, wildcard `*` for 404
- **What I did:** wrote `src/routes/AppRouter.tsx` with `BrowserRouter`, lazy-loaded `TaskFormPage` and `TaskDetailPage` inside `Suspense`, wired `AppShellLayout` `NavLink` to `/tasks`, and rendered `AppRouter` in `src/App.tsx`
- **Concepts:** route redirects (`<Navigate replace />`), code splitting (`React.lazy` + `Suspense`), 404 wildcard route
- **Intern's decision:** pending run check
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** identified root `/` redirect flow and chose `/tasks/:id` for both detail and edit to avoid extra route complexity

#### Session 4 — 2026-12-16

**1. Routing verification & Zustand auth store + logout**

- **Intern asked:** explained `replace` on redirects, why `sessionStorage` + Zustand fits over `VITE_` / `localStorage`, and how login verification + logout should work
- **Intern's plan:** store token in Zustand + `sessionStorage`, verify pasted token with one GoREST request before saving and redirecting to `/tasks`, and clear both token and `queryClient.clear()` on logout
- **What I did:** created `src/store/authStore.ts` and `src/store/index.ts`, updated `src/routes/ProtectedRoute.tsx` to read from `useAuthStore`, and wired logout + signed-in indicator in `src/components/AppShellLayout.tsx`
- **Concepts:** client state (Zustand), `sessionStorage`, query cache clearing (`queryClient.clear()`)
- **Intern's decision:** pending run check
- **Intern explained back:** yes (explained `replace` preventing Back-button loops and why token must not be in `VITE_` or `localStorage`)
- **Questions they asked:** none
- **Evidence:** asked why `replace` is used on redirect `<Navigate>`; answered that it replaces the current history entry so pressing Back doesn't loop back to `/tasks` (correct). Also explained `sessionStorage` vs `VITE_` / `localStorage` and `queryClient.clear()` on logout (correct)

#### Session 5 — 2026-12-16

**1. LoginPage, SurfaceCard, and token verification**

- **Intern asked:** described `useState` values for `LoginPage` (`token`, loading flag, error message) and explained why semantic `<form>`, `<button type="submit">`, and linked `<label>` matter over `<div>` + `onClick`
- **Intern's plan:** controlled `LoginPage` form validating non-empty token, verifying via GoREST API helper, saving in Zustand + `sessionStorage` on success, and redirecting to `/tasks`
- **What I did:** created reusable `SurfaceCard` (`src/components/SurfaceCard.tsx` + CSS Module), `verifyToken` in `src/api/auth.ts`, and `LoginPage` (`src/pages/Login/LoginPage.tsx` + CSS Module)
- **Concepts:** semantic forms, controlled inputs, reusable wrapper card (`children`), API layer separation
- **Intern's decision:** pending run check
- **Intern explained back:** yes (explained `<form>` Enter-to-submit, `<button type="submit">` semantics, and `<label>` screen-reader linkage)
- **Questions they asked:** none
- **Evidence:** asked why the login field should be in `<form>` with `<button type="submit">` and linked `<label>` instead of `<div>` + `onClick`; answered that `<form>` enables Enter-to-submit, `<button type="submit">` conveys submit semantics/keyboard support, and `<label>` helps screen readers identify the input (correct)

#### Session 6 — 2026-12-16

**1. Typed models and centralized API client**

- **Intern asked:** explained centralized `fetch` wrapper, `Authorization` header, skipping `response.json()` on `204`, mapping `422` errors to fields, and handling `401`/`403`/`404`/`429`
- **Intern's plan:** central `client.ts` reading Zustand token, returning cleanly on `204`, structuring `422` errors per field, and handling `401`/`403`/`404`/`429`
- **What I did:** created `src/api/types.ts` (`Task`, `User`, `Page<T>`, input/filter types), `src/api/client.ts` (`apiFetch<T>`, `ApiError`, RFC-style `pointer` -> field mapping, `401` token clear), and refactored `src/api/auth.ts` to use `apiFetch`
- **Concepts:** TypeScript generics (`Page<T>`, `apiFetch<T>`), centralized error handling, non-React Zustand access (`getState()`)
- **Intern's decision:** pending review
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** described `client.ts` design including `204` handling and field-mapped `422` errors (correct; clarified GoREST v3 field `due_on` and `pointer` + `detail` structure)

#### Session 7 — 2026-12-16

**1. Tasks & Users API functions and UUID type fix**

- **Intern asked:** explained `useAuthStore.getState().token` outside React hooks and TypeScript generics `<T>` in `Page<T>` / `apiFetch<T>`
- **Intern's plan:** build typed API functions in `src/api/` using `apiFetch<T>`
- **What I did:** checked live GoREST v3 public sample responses and updated `id`/`user_id` types from `number` to `string` UUIDs in `src/api/types.ts`, wrote `src/api/tasks.ts` (`listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`, `buildTasksQueryString`) and `src/api/users.ts` (`listUsers`, `createUser`), and re-exported them in `src/api/index.ts`
- **Concepts:** `URLSearchParams`, GoREST v3 cursor & filter query parameters, strict typing without `any`
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained `getState()` vs Rules of Hooks and generic `<T>` preserving type safety across `Page<Task>` and `Page<User>`)
- **Questions they asked:** none
- **Evidence:** asked why `apiFetch` uses `useAuthStore.getState().token` instead of `useAuthStore(...)` and what `<T>` gives us; answered that hooks only run in components/custom hooks while `getState()` works in plain TypeScript, and `<T>` keeps `Page<Task>` / `Page<User>` type-safe without `any` (correct)

#### Session 8 — 2026-12-16

**1. URL filter state & hand-written debounce hooks**

- **Intern asked:** explained storing task filters in URL search params via `useSearchParams` and including all filter values in TanStack Query keys for `useInfiniteQuery`
- **Intern's plan:** keep `status`, `priority`, `assignee`, and `search` in URL query params; include all filters in the query key and pass cursor via `useInfiniteQuery`
- **What I did:** wrote `src/hooks/useDebounce.ts` (`useEffect` + `setTimeout` cleanup) and `src/hooks/useTaskFilters.ts` (`useSearchParams` parsing/updating `status`, `priority`, `assignee`, `q`, `sort`), exported in `src/hooks/index.ts`
- **Concepts:** URL as state, debouncing with `useEffect` cleanup, typed filter parsing
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained bookmarking/sharing, Back/Forward navigation, and query-key cache isolation per filter set)
- **Questions they asked:** none
- **Evidence:** explained URL search params vs `useState` and why query keys must include all filters (correct; noted Figma/GoREST param names `status`, `priority`, `assignee`, `q`)

#### Session 9 — 2026-12-16

**1. TanStack Query hooks & Status/Priority badges**

- **Intern asked:** explained `clearTimeout` cleanup in `useDebounce.ts` and `getNextPageParam` checking `lastPage.meta.has_more` for cursor paging
- **Intern's plan:** return `lastPage.meta.next_cursor` when `has_more` is `true`, otherwise `undefined`
- **What I did:** created `src/api/useTasksQuery.ts` (`useTasksInfiniteQuery`), `src/api/useUsersQuery.ts` (`useUsersQuery`), `src/components/StatusBadge.tsx`, and `src/components/PriorityBadge.tsx` (with urgent alert icon)
- **Concepts:** `useInfiniteQuery`, cursor pagination, accessible semantic badges
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained `clearTimeout` preventing queued timers per keystroke and `getNextPageParam` stopping when `has_more` is `false`)
- **Questions they asked:** none
- **Evidence:** asked what happens if `clearTimeout` is omitted in `useDebounce` and how `getNextPageParam` decides when to stop; answered that multiple timers fire per keystroke causing extra API calls, and `getNextPageParam` returns `next_cursor` only when `has_more` is true else `undefined` (correct)
- **Trap planted:** T2 in `src/api/useTasksQuery.ts`

#### Session 10 — 2026-12-16

**1. TasksPage UI, URL filters, and cursor pagination**

- **Intern asked:** explained why CSS Modules + Mantine variables beat inline styles/magic numbers and how `overflow-x: auto` prevents table overflow on phone screens
- **Intern's plan:** wrap Mantine `Table` in `overflow-x: auto` container and use CSS Modules with Mantine CSS variables
- **What I did:** built `src/pages/Tasks/TasksPage.tsx` and `src/pages/Tasks/TasksPage.module.css` using `SurfaceCard`, `SegmentedControl`, debounced search input synced with URL params, `MultiSelect` priority, `Select` assignee/sort, URL preview strip, `Table` with `[Sample]`/`read_only` lock and `"Overdue"` indicators, and `"Load more"` cursor paging
- **Concepts:** CSS Modules + Mantine variables, responsive tables, URL-synced debounced search, `read_only` row guards
- **Intern's decision:** pending browser check
- **Intern explained back:** yes (explained `var(--mantine-spacing-*)` consistency and `overflow-x: auto` preventing page-level overflow)
- **Questions they asked:** none
- **Evidence:** asked why CSS Modules + Mantine variables are used over inline style objects/magic numbers and how to handle wide tables on mobile; answered that CSS Modules separate styling from logic while Mantine variables keep theme values consistent in one place, and wrapping the table in `overflow-x: auto` allows horizontal scrolling without breaking phone layout (correct)

#### Session 11 — 2026-12-16

**1. Debounce delay adjustment (200ms)**

- **Intern asked:** "In `src/hooks/useDebounce.ts`, reduce the default debounce delay from 350ms to 200ms..."
- **Intern's plan:** lower default debounce delay to 200ms while preserving `clearTimeout` cleanup and existing search/URL/query behaviour
- **What I did:** updated default `delayMs = 200` in `src/hooks/useDebounce.ts` and removed the `350` override in `src/pages/Tasks/TasksPage.tsx` so `TasksPage` uses the 200ms default
- **Concepts:** default hook parameters, `useEffect` timer cleanup
- **Intern's decision:** requested by intern
- **Intern explained back:** n/a (change request)
- **Questions they asked:** none
- **Evidence:** specified keeping `window.clearTimeout(timerId)` cleanup and isolating debounce timing from URL/query logic (correct)

#### Session 12 — 2026-12-16

**1. Task detail query and create/update mutations**

- **Intern asked:** explained controlled form state with `useState`, create vs edit `due_on` validation, `useMutation` `onSuccess` invalidation, and `onError` `422` field error mapping
- **Intern's plan:** build reusable controlled form with sensible defaults (`todo`, `medium`), restrict past due date only on create, use `useMutation` to invalidate cache and map `422` errors to fields
- **What I did:** created `src/api/useTaskQuery.ts` (`useTaskQuery`) and `src/api/useTaskMutations.ts` (`useCreateTaskMutation`, `useUpdateTaskMutation`), exported in `src/api/index.ts`
- **Concepts:** `useQuery` with `enabled`, `useMutation`, query invalidation
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained why overdue tasks should remain editable without forcing a new due date)
- **Questions they asked:** none
- **Evidence:** asked how form state, create/edit due-date validation, and `useMutation` callbacks should work; answered with controlled `useState`, separating create vs edit validation for overdue tasks, invalidating queries on success, and mapping `422` field errors while keeping user input intact (correct; noted status value is `todo` rather than `pending`)
- **Trap planted:** T3 in `src/api/useTaskMutations.ts`

#### Session 13 — 2026-12-16

**1. Reusable TaskForm and TaskFormPage (/tasks/new)**

- **Intern asked:** explained `enabled: Boolean(id)` in `useTaskQuery` and building a partial `PATCH` payload with only changed fields (including `user_id: null` to unassign)
- **Intern's plan:** compare current values against initial task to build minimal `UpdateTaskInput` diff and pass `enabled: Boolean(id)` when creating vs editing
- **What I did:** created `src/components/TaskForm.tsx` + `src/components/TaskForm.module.css` (controlled inputs without `@mantine/form`, client validation, `422` field error mapping, `PATCH` diff builder), exported in `src/components/index.ts`, and wired `src/pages/TaskForm/TaskFormPage.tsx` + `TaskFormPage.module.css`
- **Concepts:** controlled form state, partial `PATCH` diffing, client validation vs server `422` field mapping
- **Intern's decision:** pending browser check
- **Intern explained back:** yes (explained `enabled: Boolean(id)` preventing `undefined` fetches and why omitting `user_id` differs from sending `user_id: null`)
- **Questions they asked:** none
- **Evidence:** asked why `useTaskQuery` uses `enabled: Boolean(id)` and how `PATCH` should build changed fields including unassign; answered that `enabled` prevents fetching with `undefined` on `/tasks/new` and that comparing fields ensures only changes are sent while `user_id: null` explicitly unassigns (correct)

#### Session 14 — 2026-12-16

**1. Task detail, edit mode, read-only guard, and delete modal**

- **Intern asked:** explained `useParams()`, toggling into `TaskForm` edit mode, `read_only` checks in both UI and handlers, Mantine confirmation `Modal` with `useDisclosure()`, and removing detail cache + invalidating list cache on delete
- **Intern's plan:** fetch task via `useTaskQuery(id)`, guard `read_only` in UI and mutations, confirm deletion in `Modal`, call `removeQueries` on the deleted task detail before invalidating list queries and navigating to `/tasks`
- **What I did:** added `useDeleteTaskMutation` in `src/api/useTaskMutations.ts` (using `removeQueries({ queryKey: ['tasks', 'detail', taskId] })` and `invalidateQueries({ queryKey: ['tasks', 'list'] })`) and built `src/pages/TaskDetail/TaskDetailPage.tsx` + `TaskDetailPage.module.css`
- **Concepts:** route params, detail vs. list cache invalidation on delete, confirmation modals (`useDisclosure`), `read_only` protection
- **Intern's decision:** pending browser check
- **Intern explained back:** yes (explained why `removeQueries` clears the deleted detail entry and why `read_only` must be guarded in handlers as well as UI)
- **Questions they asked:** none
- **Evidence:** asked how `TaskDetailPage` should handle edit/delete and cache cleanup; answered with `useParams()`, `useDisclosure()` modal, dual UI+handler `read_only` checks, and `removeQueries` + `invalidateQueries` before navigating to `/tasks` (correct; aligned query keys to `['tasks', 'detail', id]` and `['tasks', 'list']`)

#### Session 15 — 2026-12-16

**1. Optimistic status mutation hook**

- **Intern asked:** explained `onMutate`, `onError`, and `onSettled` lifecycle roles, `cancelQueries`, and returning a cache snapshot for rollback
- **Intern's plan:** cancel `['tasks', 'list']` queries in `onMutate`, snapshot previous data, update cache with `setQueriesData`, restore snapshot in `onError`, and sync with server in `onSettled`
- **What I did:** created `src/api/useStatusMutation.ts` (`useUpdateTaskStatusMutation`) and exported it in `src/api/index.ts`
- **Concepts:** optimistic updates, `InfiniteData` immutable cache updates, `cancelQueries`
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained why `cancelQueries` prevents stale background refetches from overwriting optimistic updates and why a snapshot is required for rollback)
- **Questions they asked:** none
- **Evidence:** asked what `onMutate`, `onError`, and `onSettled` do and why `cancelQueries` + snapshot are needed; answered accurately across all three callbacks, race-condition prevention via `cancelQueries`, and rollback snapshots (correct)
- **Trap planted:** T4 in `src/api/useStatusMutation.ts`

#### Session 16 — 2026-12-16

**1. Trap T4 found & TaskStatusMenu wired in TasksPage**

- **Intern asked:** identified two issues in `src/api/useStatusMutation.ts` (`onError` missing rollback from `context` and `onSuccess` instead of `onSettled`) and asked to fix them, run `npm run build`, and connect the status dropdown in `TasksPage`
- **Intern's plan:** restore `previousLists` via `context` in `onError`, move invalidations to `onSettled`, and connect status menu to `TasksPage`
- **What I did:** updated `src/api/useStatusMutation.ts` with `setQueryData` rollback in `onError` and `onSettled` invalidation, extended `StatusBadge` with optional `rightSection`, created `src/components/TaskStatusMenu.tsx`, and wired it into `src/pages/Tasks/TasksPage.tsx` (blocking `read_only` tasks)
- **Concepts:** optimistic rollback, `onSettled` cache sync, accessible `<button type="button">` Mantine `Menu`
- **Intern's decision:** caught and requested fix for T4
- **Intern explained back:** yes (explained `context` snapshot restoration in `onError` and why `onSettled` covers both success and failure)
- **Questions they asked:** none
- **Evidence:** reviewed `src/api/useStatusMutation.ts` and caught Trap T4 unprompted, noting `onError` lacked `context` rollback and `onSuccess` needed to be `onSettled` (correct)
- **Trap found:** T4 in `src/api/useStatusMutation.ts`

#### Session 17 — 2026-12-16

**1. Theme persistence (`useLocalStorage`) and loading/error/empty states across screens**

- **Intern asked:** explained `try/catch` safety in `useLocalStorage` and distinguishing loading, error, and empty states for `useUsersQuery()` across `TasksPage`, `TaskFormPage`, and `TaskDetailPage`
- **Intern's plan:** build generic `useLocalStorage` with `try/catch` fallback and add explicit loading, error+retry, and empty states wherever users or tasks are fetched
- **What I did:** created `src/hooks/useLocalStorage.ts`, synced theme toggle in `src/components/AppShellLayout.tsx` with `useLocalStorage`, created `src/components/ErrorState.tsx` and `src/components/EmptyState.tsx`, integrated them with `useUsersQuery` error/empty handling across `TasksPage.tsx`, `TaskFormPage.tsx`, `TaskForm.tsx`, `TaskDetailPage.tsx`, and wrapped `NotFoundPage.tsx` in `SurfaceCard`
- **Concepts:** safe `localStorage` persistence, reusable error/empty components, distinguishing API failure vs empty data
- **Intern's decision:** pending browser check
- **Intern explained back:** yes (explained why `useUsersQuery` failure must show error+retry rather than masquerading as "no users")
- **Questions they asked:** none
- **Evidence:** asked how `useLocalStorage` handles corrupted storage and where `useUsersQuery()` failures could go unnoticed; answered with `try/catch` around `JSON.parse`/`setItem` falling back to default, and distinguishing loading/error/empty across `TasksPage`, `TaskFormPage`, and `TaskDetailPage` (correct)

#### Session 18 — 2026-12-16

**1. SPA fallback configs and README build documentation**

- **Intern asked:** explained why refreshing `/tasks/42` requires an SPA fallback rewrite and answered the three README questions (lazy chunks, `devDependency` for devtools, and `dist/index.html`)
- **Intern's plan:** configure SPA fallback rewrites (`vercel.json` and `public/_redirects`) and document build outputs and architecture answers in `README.md`
- **What I did:** added `vercel.json` and `public/_redirects`, inspected `dist/index.html` and `dist/assets/`, updated `README.md` with exact chunk filenames/sizes and Akash's explanations, and verified `npm run build` + `npm run lint`
- **Concepts:** SPA history fallback, Vite code-splitting (`dist/assets/`), `dependencies` vs `devDependencies`
- **Intern's decision:** pending final end-to-end check and trap review
- **Intern explained back:** yes (explained static host 404 vs `index.html` rewrite, lazy chunk loading, and devtools role)
- **Questions they asked:** none
- **Evidence:** asked why `/tasks/42` fails on refresh without SPA fallback and how to answer the 3 README questions; explained static-file lookup vs React Router client routing, lazy-loaded chunks in `dist/assets/`, development-only devtools, and `dist/index.html` bootstrapping React (correct)

#### Session 19 — 2026-12-16

**1. Create-mode required fields & status-based delete guard**

- **Intern asked:** "Implement the following validation and task action rules in the TaskTide frontend. 1. Required validation when creating a task... 2. Editing and deleting tasks based on status..."
- **Intern's plan:** enforce non-empty `title`, selected `user_id`, and valid non-past `due_on` in React create mode only; keep editing enabled for non-completed/open tasks and restrict deletion to completed (`done`) tasks with disabled tooltip and handler guard
- **What I did:** updated `src/components/TaskForm.tsx` (React validation for `title`, `due_on`, and `user_id` in `create` mode only, keeping `edit` mode free to update existing unassigned/overdue tasks and preserving 422 handling) and `src/pages/TaskDetail/TaskDetailPage.tsx` (disabled `Delete` button with `"Only completed tasks can be deleted."` tooltip when `status !== 'done'`, plus guards in `handleOpenDeleteModal`, `handleConfirmDelete`, and modal confirm button). Verified `npm run build` and `npm run lint` pass; browser interaction checks pending intern verification
- **Concepts:** mode-specific React form validation, status-gated destructive actions, defense-in-depth handler guards
- **Intern's decision:** requested by intern
- **Intern explained back:** n/a (requirement specification)
- **Questions they asked:** none
- **Evidence:** specified separating create-only required validation from edit mode and enforcing delete restrictions in both UI and delete handler without altering backend statuses (`todo`, `in_progress`, `done`) (correct)

#### Session 20 — 2026-12-16

**1. Immediate status/filter updates and complete query key**

- **Intern asked:** "Update TaskTide's task filtering behaviour. Requirement: Immediate status filtering... Keep search debounce separate... Keep all response-affecting filters in the TanStack Query query key..."
- **Intern's plan:** keep Status, Priority, Assignee, and Sort immediate without debounce, preserve 200ms debounce for text search only, and include all response-affecting filters in the TanStack Query key
- **What I did:** confirmed Status/Priority/Assignee/Sort already updated URL params immediately without `useDebounce`; added `filters.priorities` and `filters.search` to `queryKey` in `src/api/useTasksQuery.ts`, added a no-op URL equality guard in `src/hooks/useTaskFilters.ts`, and normalized `debouncedSearch.trim()` comparison in `src/pages/Tasks/TasksPage.tsx`. Verified `npm run build` and `npm run lint` pass; browser verification pending intern run
- **Concepts:** immediate URL filter updates vs debounced text search, complete query keys, avoiding redundant param updates
- **Intern's decision:** requested by intern
- **Intern explained back:** n/a (requirement specification)
- **Questions they asked:** none
- **Evidence:** explicitly specified keeping all response-affecting filters in the query key and isolating 200ms debounce to search only (correct)

#### Session 21 — 2026-12-16

**1. Fix T1 (`ProtectedRoute`), T3 (`useCreateTaskMutation`), and browser-computed overdue count**

- **Intern asked:** "Fix the two failing requirements identified in the TaskTide Mini Project 3 audit, and implement the missing overdue count..."
- **Intern's plan:** switch `ProtectedRoute.tsx` to synchronous `<Navigate to="/login" replace />`, add `onSuccess` `['tasks', 'list']` invalidation in `useCreateTaskMutation`, and compute deduplicated overdue task count near the Tasks heading
- **What I did:** updated `src/routes/ProtectedRoute.tsx` (`if (!token) return <Navigate to="/login" replace />;`), added `onSuccess` invalidation for `['tasks', 'list']` in `src/api/useTaskMutations.ts`, and added ID-deduplicated `tasks` flattening + derived `overdueCount` badge (`due_on < today` and `status !== 'done'`) in `src/pages/Tasks/TasksPage.tsx`. Verified `npm run build`, `npm run lint`, and live unauthenticated `/tasks` -> `/login` redirect + `/does-not-exist` 404 page in headless browser (authenticated create + overdue-count live tests remain for intern with token)
- **Concepts:** synchronous route guards, mutation cache invalidation, derived data with deduplication across cursor pages
- **Intern's decision:** requested fixes after audit
- **Intern explained back:** n/a (bug-fix specification)
- **Questions they asked:** none
- **Evidence:** requested fixing both audit failures and specified deduplicating cursor pages and excluding completed (`done`) tasks from the browser-computed overdue count (correct)

#### Session 1 — 2026-12-16

**Setup (Phase 1)**

- **Intern asked:** confirmed Tasks-only initial scope, plan, and folder structure ("Yes, looks good to me. Let's proceed with the adjusted plan, focusing only on the Tasks slice first.")
- **What I did:** scaffolded Vite React + TS in `tasktide`, installed Mantine + PostCSS + React Router + TanStack Query + Zustand + Lucide icons, configured `postcss.config.cjs`, `index.html` (Inter font), `src/theme.ts`, `src/main.tsx` providers, `AppShellLayout` (`AppShellLayout.tsx` + `AppShellLayout.module.css`), folder stubs (`api`, `components`, `hooks`, `pages`, `routes`, `store`), `.gitignore` (`.env*`), `README.md`, and `REPORT.md`. Verified `npm run build` and `npm run dev` (`http://localhost:5173/`) with no console errors.
- **Concepts:** Vite scaffold, Mantine theme & CSS Modules, `QueryClientProvider`
- **Notes:** No traps planted (Phase 1 setup).
