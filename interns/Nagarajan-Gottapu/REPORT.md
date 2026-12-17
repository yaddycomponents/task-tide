# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### My plan
I planned to build TaskTide, a task management application, using React, TypeScript, Mantine, TanStack Query, Zustand, and the GoREST v3 REST API. I used AI assistance through Jarvis to break the project into smaller phases and implement each feature step by step rather than generating the entire application at once.

My initial plan was to establish the project structure and development environment, followed by authentication, routing, API integration, task listing, filtering, pagination, task creation, editing, deletion, and optimistic updates.

I decided to separate the application into reusable components, custom hooks, API functions, pages, and a global authentication store. I used Zustand for authentication state and TanStack Query for managing server data, caching, mutations, and synchronization with the API.

I followed an incremental development approach: understand the concept, discuss the implementation with Jarvis, review the generated code, run the application, test the functionality, identify problems, and make corrections. I also focused on understanding the reasoning behind implementation decisions instead of blindly accepting generated code.
### Step by step
Step 1 – Project setup and architecture

I initialized the project using Vite with React and TypeScript. I installed Mantine for UI components, React Router for navigation, TanStack Query for server-state management, and Zustand for authentication state.

I established a modular folder structure containing API functions, reusable components, pages, custom hooks, and a store. I also configured the application providers, Mantine theme, CSS Modules, and React Query Devtools.

Decision: I chose a modular architecture to maintain separation of concerns and make the application easier to extend and maintain.

Step 2 – Routing and protected routes

I implemented routing using React Router with nested routes. I created a shared AppLayout containing the sidebar and used Outlet to render different pages without duplicating the layout.

I also introduced ProtectedRoute to restrict access to authenticated pages and a NotFoundPage for invalid routes.

Decision: I used nested routing so that common layout elements could be reused across multiple pages.

Step 3 – Authentication using Zustand

I implemented token-based authentication using a GoREST personal access token. I created an authentication store using Zustand and persisted the token in sessionStorage.

The LoginPage validates the token by making an authenticated request to the GoREST API. On successful validation, the token is stored and the user is redirected to the Tasks page.

I also implemented logout functionality that clears the token and React Query cache before redirecting to the login page.

Decision: I used Zustand because authentication state needs to be shared across multiple components and should trigger reactive UI updates.

Step 4 – Centralized API client and TypeScript types

I created types.ts to define Task, User, Page, ApiError, and request-related interfaces.

I implemented a reusable apiRequest function in client.ts to centralize API communication, Bearer token authorization, JSON headers, and HTTP error handling.

I handled important HTTP responses such as 401, 403, 404, 422, and 429. I also implemented special handling for 204 No Content responses and extracted server-side validation errors using pointer and detail fields.

Decision: I centralized API communication to avoid repeating fetch logic and maintain consistent error handling throughout the application.

Step 5 – Task API functions and data fetching

I created reusable API functions for listing, retrieving, creating, updating, and deleting tasks. I also implemented user retrieval functionality.

I used TanStack Query hooks to fetch tasks and users. For the task listing, I selected useInfiniteQuery to implement cursor-based pagination using next_cursor and has_more metadata.

I also used enabled: Boolean(id) in the individual task query to prevent requests from running without a valid task ID.

Decision: I selected useInfiniteQuery because the API supports cursor-based pagination and the application needs a Load more functionality.

Step 6 – Search, filtering, debouncing, and URL synchronization

I implemented status, priority, assignee, and search filters using a custom useTaskFilters hook.

I stored the filter values in URL search parameters so that the filtered view could be preserved after refreshing the page or sharing the URL.

I implemented a custom useDebounce hook to delay search updates and reduce unnecessary API requests.

During testing, I encountered an issue where Clear filters did not properly remove the search filter because of competing effects and a stale debounced value. I resolved it using useRef to track the previous debounced value and synchronize the search state correctly.

Decision: I chose URL-based filter management for shareability and debouncing to improve search efficiency.

Step 7 – Tasks listing interface and UI improvements

I implemented the Tasks page using Mantine components, including Table, SegmentedControl, Menu, Checkbox, TextInput, and Badge.

I added loading, error, and empty states, task priority indicators, status badges, overdue date indicators, and pagination controls.

I also redesigned the page to match my Figma reference. I introduced a unified card, filter toolbar, live URL display, task table, and footer showing the matching task count.

Decision: I prioritized a consistent and user-friendly interface while keeping the filters synchronized with the URL.

Step 8 – Task creation and editing

I implemented controlled forms using React useState and added client-side validation for required titles and due dates.

I handled server-side 422 validation responses and displayed field-specific errors under the corresponding inputs.

For editing, I compared the submitted values with the original task and used PATCH to send only the fields that had changed.

Initially, task creation was implemented as a separate page. I later changed my approach and requested a modal-based creation experience using Mantine Modal and useDisclosure.

I also removed the duplicate New task sidebar navigation link and configured /tasks/new to open the modal over the Tasks page.

Decision: I preferred a modal for task creation because it provides a smoother workflow without navigating away from the task list.

Step 9 – Task details and deletion

I implemented TaskDetailPage using React Router's useParams to retrieve the task ID and fetch its details.

I introduced a reusable DeleteTaskModal to confirm destructive actions before calling the DELETE endpoint.

I also handled read_only sample tasks by displaying their details while hiding Edit and Delete actions.

After successful deletion, I removed the individual task from the cache, invalidated the task-list query, and redirected users to the Tasks page when deletion occurred from the detail view.

Decision: I used a confirmation modal to prevent accidental deletion and cache invalidation to synchronize the UI with the server.

Step 10 – Optimistic status updates

I implemented optimistic status updates using TanStack Query's useMutation lifecycle callbacks.

In onMutate, I cancelled outgoing queries, saved the previous task-list cache, and immediately updated the selected task's status in the cache.

I used onError to handle failed requests and onSettled to invalidate the individual task and task-list queries.

I also made non-read-only task status badges clickable using Mantine Menu.

### Hiccups and breakages
Search filter synchronization: The Clear filters functionality initially failed because a stale debounced search value was being written back into the URL. I resolved this using useRef to track the previous debounced value and prevent unnecessary updates.

TanStack Query caching issue: Search and assignee filters did not consistently trigger new queries because their values were missing from the queryKey. I identified the issue and changed the queryKey to include the complete filters object.

Task creation navigation: Initially, task creation was implemented as a separate page, but I wanted it to open as a modal. I introduced TaskFormModal and removed the duplicate New task sidebar link.

Navigation inconsistency: Visiting /tasks/new and using the New task button initially followed different navigation patterns. I corrected this by making both entry points open the same modal over the Tasks page.

Read-only sample tasks: I initially questioned why some tasks could not be edited or deleted. I understood that GoREST provides shared read-only sample tasks and that these must be protected from modifications.

Optimistic update failure handling: During code review, I identified that saving a previous cache snapshot is not sufficient by itself. The previous data must also be restored in onError when an API request fails.

Build and integration verification: I repeatedly used npm run build to verify that TypeScript compilation and the production build succeeded after implementation changes. I also performed manual UI testing for task creation and navigation.

### What I learned
Learned how to structure a React application using reusable components, custom hooks, pages, and API modules.

Understood the difference between client-side state management using Zustand and server-state management using TanStack Query.

Learned how authentication tokens can be stored and managed using sessionStorage and Zustand.

Understood REST API methods such as GET, POST, PATCH, and DELETE and how to handle HTTP status codes.

Learned how TypeScript interfaces, generics, and unknown types improve type safety.

Understood React Router nested routes, Outlet, Navigate, and useParams.

Learned how useQuery and useInfiniteQuery work and how query keys control caching and refetching.

Understood cursor-based pagination and how to implement Load more functionality.

Learned URL-based filtering using useSearchParams and how debouncing reduces unnecessary API requests.

Understood controlled forms, client-side validation, server-side 422 validation, and selective PATCH requests.

Learned how to implement reusable modals, confirmation dialogs, and notifications using Mantine.

Understood cache invalidation, query removal, and synchronization after mutations.

Learned the optimistic update lifecycle using onMutate, onError, and onSettled, including the importance of rollback.

Improved my debugging skills by identifying stale cache issues, effect synchronization problems, and missing cache updates.

Most importantly, learned to question AI-generated implementations, inspect the actual code, test edge cases, and understand why a particular solution is required.
## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/components/ProtectedRoute.tsx | Session 2 | Yes, session 18 | "Incorrect rendering before authentication redirect; use <Navigate to='/login' replace /> instead of redirecting inside useEffect after rendering <Outlet />" |
| T2 | src/api/useTasks.ts | Session 7 | Yes, session 10 | "search and userId were passed to listTasks but missing from queryKey, so TanStack Query didn't detect a new query" |
| T3 | src/api/useTaskMutations.ts | Session 11 | Yes, session 19 | "Create mutation does not invalidate the task-list cache; add onSuccess calling queryClient.invalidateQueries({ queryKey: ['tasks'] })" |
| T4 | src/api/useOptimisticTaskStatus.ts | Session 17 | Yes, session 20 | "Missing rollback implementation in onError; restore previousTasks snapshots via queryClient.setQueryData" |

### Sessions

#### Session 1 — 2026-12-16

**1. Setup**
- **Intern asked:** "Name : Nagarajan Gottapu / Comfort Rating : 2/5 / TaskTide : No create it in other folder"
- **What I did:** Scaffolded Vite (`react-ts`) at `C:\Users\anjig\OneDrive\Documents\tasktide`, installed Mantine (`@mantine/core`, `@mantine/hooks`, `@mantine/dates`, `@mantine/notifications`, `dayjs`, PostCSS plugins), `react-router`, `@tanstack/react-query`, `zustand`, and `@tanstack/react-query-devtools`. Configured `postcss.config.cjs`, `src/theme.ts` (`tide` colour scale), Google Font `Inter` in `index.html`, `QueryClientProvider` + `MantineProvider` in `src/main.tsx`, folder stubs (`api`, `components`, `pages`, `store`, `hooks`), `AppShell` skeleton in `src/App.tsx` + `src/App.module.css`, `.gitignore` (`.env*`), `README.md` (Track B), and `REPORT.md`.
- **Concepts:** Vite + TypeScript setup, Mantine theme & CSS Modules, TanStack Query provider
- **Trap planted:** None

#### Session 5 — 2026-12-16

**1. CSS check & API layer (`types.ts` and `client.ts`)**
- **Intern asked:** "We use a shared API wrapper so that all components can make requests through one place instead of repeating fetch logic..."
- **Intern's plan:** Centralize base URL, `Authorization` header, `401` (re-authenticate), and `422` (map validation errors to form fields) in one wrapper.
- **What I did:** Created `src/api/types.ts` (`Task`, `User`, `Page<T>`, `ApiError`) and `src/api/client.ts` (`apiRequest<T>` with `Bearer` token, `204` handling, and `401`/`403`/`404`/`422`/`429` error mapping).
- **Concepts:** TypeScript generics (`Page<T>`), centralized `fetch` wrapper, custom `ApiError`
- **Intern's decision:** pending
- **Evidence (CSS):** asked why `width: 100%; max-width: 420px;` was used on `.card` instead of fixed `420px`; answered that it stays responsive on small screens without horizontal overflow while capping width at `420px` on desktop (correct)
- **Trap planted:** None (Phase 1 setup)

#### Session 2 — 2026-12-16

**1. Routes, protected routes, and 404**
- **Intern asked:** "yes npm run dev ran successfully and we can proceed with phase 2"
- **Intern's plan:** `ProtectedRoute` checks auth and renders `<Outlet />` if a token exists or `<Navigate to="/login" replace />` if not; a shared layout wraps `<AppShell>` and `<Outlet />` to avoid duplicating the sidebar across pages.
- **What I did:** Created page stubs (`LoginPage`, `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `NotFoundPage`), `AppLayout.tsx` + `AppLayout.module.css`, `ProtectedRoute.tsx`, and wired `BrowserRouter` + nested routes in `App.tsx`.
- **Concepts:** React Router nested layouts, `Outlet`, protected routes, 404 fallback
- **Intern's decision:** pending run
- **Evidence:** asked about `ProtectedRoute` and layout `<Outlet />`; answered accurately on both `<Outlet />` vs `<Navigate replace />` and avoiding `<AppShell>` duplication (correct)
- **Trap planted:** T1 in `src/components/ProtectedRoute.tsx`

#### Session 3 — 2026-12-16

**1. HTML check & Auth store (Zustand + sessionStorage)**
- **Intern asked:** "I think we should store the token in a Zustand store and persist it using sessionStorage..."
- **Intern's plan:** Store GoREST token in Zustand synced with `sessionStorage`; on logout clear Zustand, `sessionStorage`, `queryClient.clear()`, and redirect to `/login`.
- **What I did:** Created `src/store/authStore.ts` (`useAuthStore` with `token`, `setToken`, `clearToken`) and wired `ProtectedRoute.tsx` to read from `useAuthStore`.
- **Concepts:** Client state (Zustand), `sessionStorage`, reactive store selectors
- **Intern's decision:** pending
- **Evidence (HTML):** asked why `<nav aria-label="Primary navigation">` was used instead of `<div>`; answered that `<nav>` is semantic for navigation and `aria-label` gives screen readers an accessible name for the primary navigation (correct)
- **Trap planted:** None

#### Session 4 — 2026-12-16

**1. Token login and logout**
- **Intern asked:** Explained why `setToken` must call `set({ token })` in addition to writing to `sessionStorage`.
- **What I did:** Created reusable `AppCard` (`src/components/AppCard.tsx` + `AppCard.module.css`), implemented `LoginPage` (`src/pages/Login/LoginPage.tsx` + `LoginPage.module.css`) with single-request GoREST v3 token validation and controlled form state, and added the Log out button in `AppLayout.tsx` (`clearToken()`, `queryClient.clear()`, redirect to `/login`).
- **Concepts:** Controlled form state, `fetch` + `try/catch/finally`, `queryClient.clear()`, reusable card component
- **Intern's decision:** pending test
- **Intern explained back:** yes — explained that `sessionStorage` isn't reactive, so skipping `set({ token })` wouldn't trigger Zustand subscribers to re-render
- **Evidence (JavaScript/State):** asked what happens if `setToken` only updates `sessionStorage`; answered accurately about in-memory store reactivity (correct)
- **Trap planted:** None

#### Session 5 — 2026-12-16

**1. CSS check & API layer (`types.ts` and `client.ts`)**
- **Intern asked:** "We use a shared API wrapper so that all components can make requests through one place instead of repeating fetch logic..."
- **Intern's plan:** Centralize base URL, `Authorization` header, `401` (re-authenticate), and `422` (map validation errors to form fields) in one wrapper.
- **What I did:** Created `src/api/types.ts` (`Task`, `User`, `Page<T>`, `ApiError`) and `src/api/client.ts` (`apiRequest<T>` with `Bearer` token, `204` handling, and `401`/`403`/`404`/`422`/`429` error mapping).
- **Concepts:** TypeScript generics (`Page<T>`), centralized `fetch` wrapper, custom `ApiError`
- **Intern's decision:** pending
- **Evidence (CSS):** asked why `width: 100%; max-width: 420px;` was used on `.card` instead of fixed `420px`; answered that it stays responsive on small screens without horizontal overflow while capping width at `420px` on desktop (correct)
- **Trap planted:** None


#### Session 6 — 2026-12-16

**1. API endpoint functions (`tasks.ts` and `users.ts`)**
- **Intern asked:** Explained why `204` returns early before `response.json()` and why `parseFieldErrors` uses `unknown` instead of `any`.
- **What I did:** Updated `Task`/`User` IDs in `src/api/types.ts` to `string` (UUIDs per GoREST v3), created `src/api/tasks.ts` (`listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`), and created `src/api/users.ts` (`listUsers`).
- **Concepts:** `URLSearchParams`, `encodeURIComponent`, `204 No Content`, `unknown` type narrowing
- **Intern's decision:** pending
- **Intern explained back:** yes — explained `204` has no body (so `response.json()` throws) and `unknown` forces runtime property checks before access
- **Evidence (JavaScript):** asked about `204` early return and `unknown` vs `any`; answered both accurately (correct)
- **Trap planted:** None


#### Session 7 — 2026-12-16

**1. Debounce, URL filters, and TanStack Query hooks**
- **Intern asked:** "The active filters should be stored in the URL using useSearchParams... We must include all filter values in the TanStack Query queryKey..."
- **Intern's plan:** Store filters in `useSearchParams` so refresh/sharing works, and include all filters in `queryKey` so TanStack Query caches and refetches per filter set.
- **What I did:** Created `src/hooks/useDebounce.ts`, `src/hooks/useTaskFilters.ts`, `src/api/useTasks.ts` (`useInfiniteQuery` with cursor paging), and `src/api/useUsers.ts`.
- **Concepts:** Custom `useDebounce` with `clearTimeout`, URL as state (`useSearchParams`), `useInfiniteQuery` (`getNextPageParam`)
- **Intern's decision:** pending
- **Evidence (State/TanStack Query):** asked where filters live and why `queryKey` must include them; answered accurately on `useSearchParams` and cache separation per filter set (correct)
- **Trap planted:** T2 in `src/api/useTasks.ts`


#### Session 8 — 2026-12-16

**1. Tasks list UI (`TaskBadges` and `TasksPage`)**
- **Intern asked:** Explained what `clearTimeout` in `useDebounce` does and what happens if omitted.
- **What I did:** Created `src/components/TaskBadges.tsx` (`StatusBadge`, `PriorityBadge` with alert icon on `urgent`) and implemented `src/pages/Tasks/TasksPage.tsx` + `TasksPage.module.css` with URL-synced filters (`SegmentedControl`, `MultiSelect`, `Select`, debounced search), `Table`, `read_only` lock badge, `"Overdue"` indicator, cursor `"Load more"` button, and loading/error/empty states.
- **Concepts:** Debounced controlled search, cursor pagination UI, accessible status/priority indicators
- **Intern's decision:** pending run
- **Intern explained back:** yes — explained that cleanup cancels the previous timer so intermediate keystrokes don't fire extra API calls
- **Evidence (JavaScript/Effects):** asked about `clearTimeout` cleanup in `useDebounce`; answered accurately (correct)
- **Trap planted:** None


#### Session 9 — 2026-12-16

**1. Fix Clear filters / debounced search race**
- **Intern asked:** Reported that clicking "Clear filters" did not erase filters and asked about tasks loading infinitely / seeing sample tasks.
- **What I did:** Fixed the `useEffect` race in `src/pages/Tasks/TasksPage.tsx` by tracking `prevDebouncedRef` so `clearFilters()` resets `prevDebouncedRef.current` and `searchInput` without a stale `debouncedSearch` re-writing `search` into the URL.
- **Concepts:** `useRef` for previous value tracking, avoiding competing `useEffect`s
- **Intern's decision:** pending test
- **Evidence (Out-of-the-box / QA):** caught a real UI bug where "Clear filters" failed to clear the search filter (correct)
- **Trap planted:** None


#### Session 10 — 2026-12-16

**1. Trap T2 found & fixed (`src/api/useTasks.ts`)**
- **Intern asked:** Explained that `priority` refetched because it was in `queryKey`, while `search` and `userId` were missing from `queryKey`, so TanStack Query served the stale cached query until page refresh.
- **What I did:** Updated `queryKey` in `src/api/useTasks.ts` to `['tasks', filters]` so `statuses`, `priorities`, `userId`, and `search` all trigger refetches.
- **Concepts:** TanStack Query cache keys
- **Intern's decision:** accepted & diagnosed independently
- **Evidence (Out-of-the-box / TanStack Query):** spotted the behavioral discrepancy between Priority and Search filters during manual testing and diagnosed the missing `queryKey` fields accurately (correct)
- **Trap found:** T2 in `src/api/useTasks.ts`


#### Session 11 — 2026-12-16

**1. Task query and mutation hooks (`useTaskMutations.ts`)**
- **Intern asked:** "We should use `/tasks/new` for creating a task and `/tasks/:id` for editing an existing task. Before calling the API, we should validate that the title is not empty..."
- **Intern's plan:** Validate title required and non-past due date on new tasks; catch `ApiError` 422 `fieldErrors` under matching inputs; use `useMutation` and invalidate `['tasks']` on success.
- **What I did:** Created `src/api/useTaskMutations.ts` with `useTask(id)`, `useCreateTask()`, and `useUpdateTask()`.
- **Concepts:** `useQuery` with `enabled`, `useMutation`, `invalidateQueries`
- **Intern's decision:** pending
- **Trap planted:** T3 in `src/api/useTaskMutations.ts`


#### Session 12 — 2026-12-16

**1. Create and edit form (`TaskFormPage`)**
- **Intern asked:** Explained why `enabled: Boolean(id)` prevents `useTask(undefined)` from firing `/tasks/undefined`.
- **What I did:** Implemented `src/pages/TaskForm/TaskFormPage.tsx` + `TaskFormPage.module.css` with controlled inputs, client-side validation (`title` required, `due_on` not in past for new tasks), `422` `fieldErrors` under matching inputs, `read_only` guard, and wired `/tasks/:id/edit` in `src/App.tsx`.
- **Concepts:** Controlled inputs, client vs server `422` validation, `PATCH` with only changed fields
- **Intern's decision:** pending run
- **Intern explained back:** yes — explained `enabled: Boolean(id)` stops `useQuery` from sending `/tasks/undefined`
- **Evidence (TanStack Query):** asked why `enabled: Boolean(id)` is passed to `useTask`; answered accurately (correct)
- **Trap planted:** None


#### Session 13 — 2026-12-16

**1. New Task Modal (`TaskFormModal`)**
- **Intern asked:** "Like I want the new task page as a modal page not as a new page completely"
- **What I did:** Created `src/components/TaskFormModal.tsx` using Mantine `Modal` and wired it to the "New task" button in `TasksPage.tsx` via `useDisclosure` (while keeping `/tasks/new` route working).
- **Concepts:** `useDisclosure` UI hook, controlled modal form state
- **Intern's decision:** pending test
- **Evidence (Out-of-the-box / UX):** requested a modal flow for task creation instead of a full page navigation
- **Trap planted:** None


#### Session 14 — 2026-12-16

**1. Figma-matched Tasks list layout (`TasksPage`)**
- **Intern asked:** Uploaded Figma screenshot of the Tasks list screen and asked for `TasksPage` to match it exactly.
- **What I did:** Redesigned `src/pages/Tasks/TasksPage.tsx` and `TasksPage.module.css` to match the Figma layout (header + `+ New task`, single bordered `AppCard`, inline `SegmentedControl` + search + `Priority (N)` menu + `Assignee` menu, live URL preview bar, 6-column table with `Sample` badge on `read_only` rows, `Overdue · MMM D` formatting, `Edit` action, and footer with `Showing X of Y matching tasks` + `Load more`). Enabled `includeCount: true` in `src/api/useTasks.ts`.
- **Concepts:** Mantine `Menu` filter dropdowns, `page[count]=true` metadata, responsive CSS Modules
- **Intern's decision:** pending visual check
- **Trap planted:** None


#### Session 15 — 2026-12-16

**1. Remove duplicate New Task sidebar link & unify `/tasks/new` as modal**
- **Intern asked:** "But I have found an issue like the new task page is a modal page but you are also having newtask as a separate page in the navigation page correct it"
- **What I did:** Removed the "New task" `NavLink` from `AppLayout.tsx` and updated `/tasks/new` in `App.tsx` and `TasksPage.tsx` (`openNewOnMount`) so visiting `/tasks/new` opens `TaskFormModal` over `TasksPage`.
- **Concepts:** Consistent navigation & modal routing
- **Intern's decision:** pending check
- **Evidence (Out-of-the-box / UX):** caught navigation inconsistency between modal creation and sidebar page link
- **Trap planted:** None


#### Session 16 — 2026-12-16

**1. Task detail and delete (`TaskDetailPage` and `DeleteTaskModal`)**
- **Intern asked:** Explained how `read_only` tasks should behave, why a confirmation modal is needed before `DELETE`, and what `useDeleteTask` `onSuccess` must do.
- **What I did:** Added `useDeleteTask` in `src/api/useTaskMutations.ts`, created reusable `src/components/DeleteTaskModal.tsx`, implemented `src/pages/TaskDetail/TaskDetailPage.tsx` (with `read_only` guard, `Overdue` check, and delete redirect), and wired the inline `Delete` button in `src/pages/Tasks/TasksPage.tsx`.
- **Concepts:** Route params (`useParams`), destructive action confirmation modal, `removeQueries` + `invalidateQueries`
- **Intern's decision:** pending test
- **Intern explained back:** yes — explained `read_only` button hiding, confirmation before destructive delete, and cache invalidation + redirect on success
- **Evidence (UX/State):** explained `read_only` handling, confirmation modal rationale, and `onSuccess` invalidation + redirect accurately (correct)
- **Trap planted:** None


#### Session 17 — 2026-12-16

**1. Optimistic status updates (`useOptimisticTaskStatus`)**
- **Intern asked:** Explained the roles of `onMutate`, `onError`, and `onSettled` in optimistic updates with rollback.
- **What I did:** Created `src/api/useOptimisticTaskStatus.ts` (`useMutation` updating `['tasks']` infinite query cache in `onMutate`) and wired a clickable status `Menu` on non-`read_only` rows in `TasksPage.tsx`.
- **Concepts:** Optimistic updates, `cancelQueries`, `getQueriesData` / `setQueriesData`, `onError`, `onSettled`
- **Intern's decision:** pending test
- **Intern explained back:** yes — explained snapshot + immediate cache update in `onMutate`, rollback + error in `onError`, and server sync invalidation in `onSettled`
- **Evidence (TanStack Query):** explained `onMutate`, `onError`, and `onSettled` lifecycle accurately (correct)
- **Trap planted:** T4 in `src/api/useOptimisticTaskStatus.ts`


#### Session 18 — 2026-12-17

**1. Trap T1 found & fixed (`src/components/ProtectedRoute.tsx`)**
- **Intern asked:** "Trap 1 - Incorrect rendering before authentication redirect." (with `<Navigate to="/login" replace />` fix)
- **What I did:** Updated `src/components/ProtectedRoute.tsx` to return `<Navigate to="/login" replace />` immediately when `!isAuthenticated` instead of rendering `<Outlet />` and redirecting in `useEffect`.
- **Concepts:** Protected routes, declarative `<Navigate>` redirect vs `useEffect`
- **Intern's decision:** accepted & provided exact fix
- **Evidence (Routing/Out-of-the-box):** spotted that `useEffect` + `navigate()` renders `<Outlet />` for a frame before redirecting and provided the declarative `<Navigate replace />` fix (correct)
- **Trap found:** T1 in `src/components/ProtectedRoute.tsx`


#### Session 19 — 2026-12-17

**1. Trap T3 found & fixed (`src/api/useTaskMutations.ts`)**
- **Intern asked:** "trap 3 -> Problem: Create mutation does not invalidate the task-list cache." (with `onSuccess` invalidation fix)
- **What I did:** Updated `useCreateTask()` in `src/api/useTaskMutations.ts` to call `queryClient.invalidateQueries({ queryKey: ['tasks'] })` in `onSuccess`.
- **Concepts:** Cache invalidation after `POST` mutation
- **Intern's decision:** accepted & provided exact fix
- **Evidence (TanStack Query/Out-of-the-box):** spotted that `useCreateTask` lacked `onSuccess` cache invalidation (unlike `useUpdateTask` and `useDeleteTask`) and provided the fix (correct)
- **Trap found:** T3 in `src/api/useTaskMutations.ts`


#### Session 20 — 2026-12-17

**1. Trap T4 found & fixed (`src/api/useOptimisticTaskStatus.ts`)**
- **Intern asked:** "Trap 4 -> Problem: Missing rollback implementation." (with `onError` snapshot rollback fix)
- **What I did:** Updated `onError` in `src/api/useOptimisticTaskStatus.ts` to restore every `[queryKey, data]` snapshot from `context?.previousTasks` using `queryClient.setQueryData`.
- **Concepts:** Optimistic update rollback (`onError` + `context`)
- **Intern's decision:** accepted & provided exact fix
- **Evidence (TanStack Query/Out-of-the-box):** spotted that `onMutate` returned `previousTasks` but `onError` never restored it, and provided the exact rollback loop (correct)
- **Trap found:** T4 in `src/api/useOptimisticTaskStatus.ts`