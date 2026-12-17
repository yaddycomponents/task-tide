# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### My plan
<!-- How I planned the project with AI before writing code: the breakdown, the order, the structure. -->
### How I Planned the Project with AI Before Writing Code

Before starting development, I used AI to break the project into smaller tasks, decide the order of implementation, and plan the folder structure. I planned the following steps:

1. **Project Setup:** Set up React with TypeScript using Vite and install the required libraries such as Mantine, React Router, Zustand, and TanStack Query.

2. **Folder Structure:** Plan separate folders for pages, reusable components, API functions, custom hooks, Zustand stores, and TypeScript types to keep the code organized and maintainable.

3. **Authentication:** Plan token-based login using the GoREST API, store the token in sessionStorage, manage authentication using Zustand, and implement protected routes and logout.

4. **API Integration:** Create a reusable API client to handle HTTP requests, attach the authorization token, check responses, and manage API errors.

5. **Task Management (CRUD):** Build task creation, task listing, task details, editing, and deletion using reusable components and API functions.

6. **Search, Filters, and Pagination:** Add task search, status filters, URL-based filter state, cursor-based pagination, and overdue task count.

7. **Optimistic Updates:** Implement a status dropdown that updates the UI immediately using TanStack Query. Save the previous cache and restore it if the API request fails.

8. **Reusable Components and UI States:** Plan reusable components such as TaskForm, StatusBadge, StatusSelect, DeleteModal, AppShell, and QueryErrorAlert. Include loading, error, empty, and not-found states.

9. **Testing and Deployment:** Test authentication, CRUD operations, filtering, pagination, optimistic updates, rollback, and responsive design before preparing the application for deployment.

### Step by step
<!-- Each main step, the prompts I used, what I kept or changed, and why. -->
### Step 1 – Setting up React Router, Layouts, and Protected Routes
- **Prompt used:** How should I structure routes, protected pages, and shared layouts?
- **What I kept:**
  - Used `<Outlet />` inside `<AppShell.Main>` to render child pages.
  - Kept `/login` as a public route.
  - Placed `/tasks`, `/tasks/new`, and `/tasks/:id` inside `ProtectedRoute`.
  - Used `<Navigate to="/login" replace />` for unauthenticated users and `<Outlet />` for authenticated users.
  - Redirected `/` to `/tasks` and used `NotFoundPage` for unknown routes.
- **What I learned:** The `replace` option replaces the current browser history entry instead of adding a new one.
- **Why:** This keeps navigation organized, protects task pages, and provides a consistent layout with proper redirects and 404 handling.

### Step 2 – Token Login and Logout

I worked on implementing login and logout functionality using Zustand, sessionStorage, and React Query.

- **Prompt used:** Why should we use sessionStorage instead of localStorage or a `.env` variable?
- **What I learned:** Used sessionStorage to store the GoREST token because it remains available during page refreshes but is cleared when the tab session ends.

- **Prompt used:** How should I implement the Zustand auth store?
- **What I kept:** Used `setItem()` to save the token and `removeItem()` to remove it. Updated the Zustand state using `set()`.
- **Why:** To keep the token synchronized between browser storage and application state.

- **Prompt used:** Why should we use `queryClient.clear()` during logout?
- **What I learned:** It clears cached API data to prevent previous user data from being displayed after logout.

- **Prompt used:** Why use `<form onSubmit={handleSubmit}>` instead of `onClick`?
- **What I kept:** Used a form with a submit button for login.
- **Why:** It supports Enter key submission, browser validation, and proper form handling.

### Step 3 – API Layer and TypeScript Types

I created a separate API layer to manage communication between the React frontend and the GoREST backend.

- **Prompt used:** When GoREST returns a `401` or `422` HTTP status, does `fetch()` reject automatically?
- **What I learned:** `fetch()` rejects only for network-level failures. For HTTP errors, I need to check `response.ok` and throw an error when it is `false`.
- **Why:** This allows the calling code and TanStack Query to handle API failures using `try/catch`.

- **Prompt used:** How should the common fetch wrapper handle authentication and API errors?
- **What I kept:** Created `client.ts` with a reusable `apiFetch<T>` function. It attaches the `Authorization: Bearer <token>` header, handles `204 No Content`, and converts unsuccessful responses into a typed `ApiError`.
- **What I learned:** The `Authorization` header sends the access token so GoREST can authenticate API requests.

- **Prompt used:** What does `toApiError` do when GoREST returns a `422` validation error?
- **What I learned:** It converts validation errors into a field-error object. For example, `item.pointer.replace(/^\//, '')` removes the leading `/` from `/title`, producing `title`.
- **Why:** This helps display validation messages next to the corresponding form fields.

# Step 4 – Tasks List with Filters, Debounced Search and Cursor Pagination
**Prompt used:** Why should `status`, `priority`, and `search` live in the URL using `useSearchParams` instead of only in `useState`?

- **What I kept:** URL-based filter management using `useSearchParams`.
- **What I changed:** Created `useTaskFilters.ts` to read, validate, and update filter parameters.
- **Why:** URL parameters preserve page state across refreshes and allow filtered views to be shared. They also support browser back and forward navigation.
**Prompt used:** How can we implement debouncing without using Mantine's `useDebouncedValue`?

- **What I kept:** A custom hook using `useState`, `useEffect`, and `clearTimeout`.
- **What I changed:** Created `useDebounce.ts`.
- **Why:** Debouncing waits until the user pauses typing before triggering the API request, reducing unnecessary network calls.
**Prompt used:** How should `useInfiniteQuery`, query keys, and `getNextPageParam` work with GoREST's cursor-based pagination?

- **What I kept:** TanStack Query's `useInfiniteQuery` and filter-specific query keys.
- **What I changed:** Created `useTasksQuery.ts` with `taskKeys.list(filters)` and cursor-based pagination using `has_more` and `next_cursor`.
- **Why:** Each filter combination gets a separate cache entry. Cursor pagination allows additional tasks to be fetched without replacing previously loaded pages.
**Prompt used:** How should the `/tasks` page display filters, task information, status, and priority?

- **What I kept:** Mantine components and CSS Modules.
- **What I changed:** Created `TasksPage.tsx`, `TasksPage.module.css`, and reusable `StatusBadge.tsx`.
- **Why:** Component separation improves reusability and maintainability. The page includes filters, debounced search, Load more, loading skeletons, retryable errors, and empty states.
**Prompt used:** Why was the overdue count not updating when new tasks were loaded?

- **What I kept:** The overdue count as derived data.
- **What I changed:** Removed the incorrect `useState` and `useEffect` implementation and calculated the count directly from the current task list.
- **Why:** The overdue count depends on the currently loaded tasks and today's date. Calculating it during rendering keeps it updated without maintaining duplicate state or causing an extra render cycle.

**Trap found:** The original `useEffect` had an empty dependency array (`[]`), so it ran only once and did not recalculate when tasks changed.
**Prompt used:** Why did we write `.filters` and `.taskCard` as single-column layouts by default and expand them inside `@media (min-width: 48em)`?

- **What I kept:** A mobile-first responsive design.
- **What I changed:** Used media queries to arrange filters and task cards into multiple columns on wider screens.
- **Why:** This ensures the application works well on smaller screens while using available space efficiently on desktop screens.

# Step 5 – Create, Edit, Detail and Delete Tasks
- **Prompt used:** How should I manage API operations like fetching, creating, updating, and deleting tasks using React Query?
- **What I kept:** Created `useTaskMutations.ts` with `useTaskQuery`, `useCreateTaskMutation`, `useUpdateTaskMutation`, and `useDeleteTaskMutation`.
- **Why:** To separate API operations from UI components and make mutation logic reusable.

- **Prompt used:** How should I implement form validation manually?
- **What I kept:** Added validation for empty or whitespace-only titles, maximum title length, description length, date format, priority, and status. Kept `due_on` optional and validated it whenever a date was provided.
- **Why:** To prevent invalid data from being submitted to the backend and provide immediate feedback to users.

- **Prompt used:** How should I handle backend `422` validation errors in React?
- **What I kept:** Used `ApiError` with `instanceof` for type-safe error handling and passed backend `fieldErrors` into the corresponding input's `error` prop. Cleared individual field errors when the user changed that field.
- **Why:** To display validation messages beside the relevant fields instead of showing a generic error message.

- **Prompt used:** How should I implement editing an existing task using the same form?
- **What I kept:** Planned to fetch the task using `useTaskQuery`, populate the shared form with existing values, and submit changes using `useUpdateTaskMutation`.
- **Why:** To avoid duplicating form components and maintain consistent validation for create and edit operations.
### Step 6 – Status Dropdown with Optimistic Updates and Rollback
- **Prompt used:** Why do we use `cancelQueries()` and take a snapshot of the previous cached data in `onMutate`?
- **What I learned:** `cancelQueries()` prevents ongoing refetches from overwriting the optimistic update. I saved the previous task lists as a snapshot so that I could restore them if the API request failed.
- **Why:** This prevents race conditions and provides a restore point when an update is unsuccessful.

- **Prompt used:** How should I implement optimistic status updates using `useMutation()`?
- **What I kept:** Created `useOptimisticStatusMutation.ts` and used `setQueriesData()` to update the cached task lists immediately. Added a `StatusSelect` component in `StatusBadge.tsx` and integrated it into `TasksPage.tsx`.
- **Why:** Optimistic updates make the application feel faster because users can see their changes immediately instead of waiting for the server response.

- **Prompt used:** Why should we implement rollback in `onError`?
- **What I learned:** If the API request fails, `onError` uses the snapshot returned from `onMutate` to restore the previous cached task lists.
- **Why:** Without rollback, the UI might display a status that was never successfully saved in the backend.

- **Prompt used:** Why add `aria-label={`Status for ${taskTitle}`}` to the status dropdown when the table already has a Status column header?
- **What I learned:** The table contains multiple status dropdowns, one for each task. The `aria-label` gives each dropdown a meaningful accessible name based on its task title.
- **Why:** Screen-reader users can identify which task's status they are modifying.

- **Prompt used:** How can I verify that optimistic updates and rollback work when the application is offline?
- **What I learned:** Tested status changes using Chrome DevTools Network → Offline. Initially, the UI did not roll back when the API request failed, so I added the missing rollback logic in `onError`.
- **Why:** Testing offline behaviour verifies that failed API requests do not leave incorrect status information in the UI.

# Step 7 – Loading, Error, and Empty States

I worked on handling API loading states, errors, and empty states for the task list and task detail pages.

- **Prompt used:** How should I handle different API errors such as 401, 404, and 429?
- **What I kept:** Created a reusable `QueryErrorAlert.tsx` to handle authentication errors, not-found errors, rate limits, and general API failures.
- **Why:** To provide meaningful error messages instead of displaying generic errors.

- **Prompt used:** What should happen when the GoREST token is invalid or expired and the API returns 401?
- **What I kept:** Added a **Log in again** action that calls `clearToken()`, clears the React Query cache using `queryClient.clear()`, and redirects to `/login`.
- **Why:** To clear invalid authentication data and allow users to log in again instead of repeatedly retrying with an invalid token.

- **Prompt used:** Why should we provide Retry and Back to tasks actions?
- **What I kept:** Added Retry to execute the failed request again and Back to tasks to navigate to the task list.
- **Why:** To help users recover from errors and navigate easily.

- **Prompt used:** How can I avoid duplicating error-handling components across pages?
- **What I kept:** Reused `<QueryErrorAlert />` in `TasksPage.tsx` and `TaskDetailPage.tsx` and exported it through `index.ts`.
- **Why:** To maintain reusable and consistent error handling.

- **Prompt used:** How should I verify authentication error handling?
- **What I tested:** Planned to log in using an invalid GoREST token (`bad-token`) and verify the 401 error and Log in again flow. Also tested offline status rollback.
- **Why:** To ensure authentication failures and network errors are handled correctly.


### Hiccups and breakages
<!-- What broke, how I found it, how I fixed it. -->
**What broke:** When I switched the browser Network tab to Offline and changed a task's status, the UI updated immediately. Even after reconnecting and refreshing, the updated status remained instead of rolling back.

**How I found it:** I inspected in chrome DevTools then I learned that TanStack Query v5 uses `networkMode: 'online'` by default for mutations. When offline, it pauses the mutation instead of executing the API request. When the connection is restored, it automatically retries the request, which is why the update was saved.

**How I fixed it:** Added `networkMode: 'always'` to `useOptimisticStatusMutation.ts` so the request executes even when offline. The request now fails immediately, triggers `onError`, restores the previous cached status, and displays an error notification. Also kept query invalidation in `onSettled` to synchronize the cache with the backend.

### What I learned

- How to use React components, props, state, and hooks to build the frontend.
- How to use React Router for navigation and protected routes.
- How to implement token-based login and logout using Zustand and sessionStorage.
- How to use TypeScript interfaces and types to maintain consistent data structures.
- How to use TanStack Query for API calls, caching, mutations, and pagination.
- How to add search, filters, and URL-based state management.
- How to implement optimistic updates and roll back changes when API requests fail.
- How to create reusable components to avoid repeating code.
- How to handle loading, error, and empty states to improve user experience.
- How to use AI to understand concepts, plan implementation, and solve problems during development.

## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | tasktide/src/components/ProtectedRoute.tsx | Session 2 | Yes, session 6 | "useEffect will get executed only after rendering so before that <Outlet /> will display the child component... resolve by using if(!hasToken) then <Navigate to='/login' replace />" |
| T2 | tasktide/src/pages/Tasks/TasksPage.tsx | Session 9 | Yes, session 10 | "the dependency array in useEffect is empty which means it wont calculate the count when there comes a task with overdue... so need the dependency array to include task and today" |
| T3 | tasktide/src/api/useTaskMutations.ts | Session 12 | Yes, session 13 | "there is a trap in useCreateTaskMutation and useUpdateTaskMutation. After successfully creating or updating a task, the /tasks list cache is not invalidated. Therefore, the list may continue displaying stale data." |
| T4 | tasktide/src/api/useOptimisticStatusMutation.ts | Session 14 | Yes, session 15 | "In optimistic updates, we must implement rollback in onError. Since onMutate saves the previous cache state, we use the returned context to restore that snapshot if the API request fails." |

### Sessions

#### Session 1 — 2026-12-16

**1. Setup (Phase 1)**
- **Intern asked:** introduced herself as Nanthitha (self-rating: 2/5 React and React Router, 1/5 TanStack Query)
- **What I did:** scaffolded `tasktide` with Vite (`react-ts`); installed Mantine (`@mantine/core`, `@mantine/hooks`, `@mantine/dates`, `@mantine/notifications`, `dayjs`), PostCSS presets, `react-router`, `@tanstack/react-query`, `@tanstack/react-query-devtools`, and `zustand`; configured `postcss.config.cjs`, `src/theme.ts`, Inter font in `index.html`, providers (`QueryClientProvider`, `MantineProvider`, `Notifications`, `ReactQueryDevtools`) in `src/main.tsx`, folder structure (`api`, `components`, `pages`, `store`, `hooks`), `AppShell` + `Sidebar` (`Sidebar.tsx` + `Sidebar.module.css`), `.gitignore` (`.env*`), and `README.md` (`Track B`).
- **Check:** `npm run build` (`tsc -b && vite build`) passed; `npm run dev` started on `http://localhost:5173/` (browser check handed off to intern because Chrome remote debugging was unavailable).
- **Trap planted:** none (Phase 1 setup).

#### Session 2 — 2026-12-16

**1. Routes, protected routes, and 404 (Phase 2 — Step 1)**
- **Intern asked:** shared scope update ("Scope changed: build only the Tasks slice. Board, Dashboard and People are bonus...")
- **Intern's plan:** answered that `<Outlet />` goes inside `AppShell.Main` as the placeholder for the matching child route, `/tasks`, `/tasks/new`, `/tasks/:id` belong inside the protected layout, `ProtectedRoute` redirects to `/login` when false and renders `<Outlet />` when true, `path="/"` should be the root login page, and `path="*"` shows the 404 page.
- **What I did:** wrapped `<App />` in `<BrowserRouter>` in `tasktide/src/main.tsx`; created `ProtectedRoute.tsx` and `AppLayout.tsx`; added placeholder pages (`LoginPage.tsx`, `TasksPage.tsx`, `TaskDetailPage.tsx`, `TaskFormPage.tsx`, `NotFoundPage.tsx`); wired `<Routes>` in `tasktide/src/App.tsx` with `/` redirecting to `/tasks` and `*` rendering `NotFoundPage`.
- **Concepts:** React Router (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Navigate`, `useParams`), layout routes, redirects.
- **Intern's decision:** pending verification
- **Intern explained back:** pending
- **Questions they asked:** none yet
- **Evidence:** asked which component goes inside `AppShell.Main` and how `ProtectedRoute`, `/`, and `*` should behave; answered `<Outlet />` and protected route guard accurately, and suggested `/` as login (discussed redirecting `/` to `/tasks` instead).
- **Trap planted:** T1 in `tasktide/src/components/ProtectedRoute.tsx`

#### Session 3 — 2026-12-16

**1. Token login and auth store (Phase 2 — Step 2, part 1)**
- **Intern asked:** `"ok before that clarify this have you done layout part - mobile view??"`
- **Intern's plan:** explained that `setToken` saves to `sessionStorage` with `setItem`, `clearToken` removes with `removeItem`, and `queryClient.clear` deletes cached server data on logout to prevent data leakage.
- **What I did:** created `tasktide/src/store/authStore.ts` (Zustand + `sessionStorage`) and exported it from `store/index.ts`; connected `ProtectedRoute.tsx` to `useAuthStore` (preserving T1); built `LoginPage.tsx` and `LoginPage.module.css` with a controlled `PasswordInput`, validation for empty tokens, and redirect to `/tasks` when already signed in.
- **Concepts:** Zustand client state, `sessionStorage`, controlled form input, `queryClient.clear()`.
- **Intern's decision:** accepted
- **Intern explained back:** yes (explained `replace: true` prevents a Back-button redirect loop between `/` and `/tasks`; explained `sessionStorage` tab scoping and `queryClient.clear` preventing data leakage)
- **Questions they asked:** asked whether the mobile layout view was implemented (`AppLayout.tsx` responsive `AppShell`).
- **Evidence:** asked why `replace` is passed on redirects; answered "to prevent navigation loop... when a user back from /tasks to /, it will again redirect to /tasks" (correct). Asked why `sessionStorage` vs `localStorage`/`.env`; answered "because it keeps the token only for the current browser tab session" (correct). Asked how `setToken`/`clearToken` work and why `queryClient.clear()` is needed on logout; answered accurately about `setItem`/`removeItem` and preventing data leakage (correct). Proactively checked on mobile responsiveness (out-of-the-box/UX thinking).
- **Trap planted:** none (no traps in token handling).

#### Session 4 — 2026-12-16

**1. Sidebar navigation and logout (Phase 2 — Step 2, part 2)**
- **Intern asked:** `"ok for login i need to generate a token in GoRest how this works??"`
- **Intern's plan:** answered HTML `<form>` question before wiring logout.
- **What I did:** updated `Sidebar.tsx` and `Sidebar.module.css` to link to `/tasks` and `/tasks/new` (trimmed to the Tasks slice), added a `Log out` button that calls `clearToken()`, `queryClient.clear()`, and `navigate('/login', { replace: true })`, and passed `close` from `AppLayout.tsx` so mobile navigation closes the drawer.
- **Concepts:** React Router `Link`/`useLocation`, semantic `<form>` submission, clearing query cache on logout.
- **Intern's decision:** accepted
- **Intern explained back:** yes (HTML `<form>` handles submission as a whole rather than only button clicks)
- **Questions they asked:** asked how GoREST access token generation and authentication work.
- **Evidence:** asked why `<form onSubmit>` with `type="submit"` is used instead of `onClick` on the button; answered "because a form handles the entire form submission process, not just button clicks" (partly correct — right about semantic form handling; added Enter-key submission and assistive/password-manager support).
- **Trap planted:** none (no traps in token handling).

#### Session 5 — 2026-12-16

**1. API types and fetch wrapper (Phase 2 — Step 3, part 1)**
- **Intern asked:** answered `fetch` error-handling question before building `src/api/`
- **Intern's plan:** explained that `fetch` only rejects on network failures, so `!response.ok` must be checked and thrown for calling code to catch.
- **What I did:** created `tasktide/src/api/types.ts` (typed `Task`, `User`, `Page<T>`, `TaskStatus`, `TaskPriority`, `ProblemDetails`, `TaskInput`) and `tasktide/src/api/client.ts` (`apiFetch<T>` with `Authorization: Bearer` header, `204` handling, and `ApiError` parsing GoREST v3 RFC 9457 `errors` into `fieldErrors`); exported via `src/api/index.ts`.
- **Concepts:** TypeScript generics (`Page<T>`, `apiFetch<T>`), `fetch` wrapper, RFC 9457 `422` Problem Details parsing, custom `Error` subclass.
- **Intern's decision:** pending review
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** asked whether `fetch()` rejects on `401`/`422` and how `!response.ok` should be handled; answered "fetch will only reject network level failures and not other HTTP status and using response.ok will help us to catch and throw the error when it is false so that the calling code can handle API failures using try/catch" (correct).
- **Trap planted:** none (no traps in token/auth client code).

#### Session 6 — 2026-12-16

**1. Trap T1 found and fixed (`ProtectedRoute.tsx`)**
- **Intern asked:** `"this is the solution to trap: ok useEffect will get executed only after rendering so before that <Outlet /> will display the url that matches the child component /tasks.. so even the unauthorised user can able to see the tasks page.. we can resolve this by using if(!hasToken) then <Navigate to="/login" replace />.."`
- **Intern's plan:** replace the `useEffect` + `useNavigate` redirect with an early render return of `<Navigate to="/login" replace />`.
- **What I did:** updated `tasktide/src/components/ProtectedRoute.tsx` to return `<Navigate to="/login" replace />` before rendering `<Outlet />`, and updated the Trap register for T1.
- **Concepts:** React render vs `useEffect` timing, declarative `<Navigate>` guard.
- **Intern's decision:** intern initiated and fixed T1
- **Intern explained back:** yes (explained `useEffect` runs after render, exposing `<Outlet />` briefly before redirecting)
- **Questions they asked:** none
- **Evidence:** caught Trap T1 by reasoning about React's render/`useEffect` lifecycle and proposed the exact `<Navigate to="/login" replace />` fix (correct, out-of-the-box/debugging catch).
- **Trap planted:** none

#### Session 7 — 2026-12-16

**1. Task and user API endpoints (Phase 2 — Step 3, part 2)**
- **Intern asked:** explained `toApiError` regex `item.pointer.replace(/^\//, '')` before adding endpoint functions.
- **Intern's plan:** explained that GoREST prefixes field pointers with `/` and stripping the leading `/` matches keys to React form field names.
- **What I did:** created `tasktide/src/api/tasks.ts` (`getTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`) and `tasktide/src/api/users.ts` (`getUsers`), and exported them from `src/api/index.ts`.
- **Concepts:** REST endpoints, `URLSearchParams`, cursor & filter query parameters (`page[size]`, `page[after]`, `filter[status]`, `filter[priority]`, `search`).
- **Intern's decision:** accepted
- **Intern explained back:** yes (explained `item.pointer.replace(/^\//, '')` regex and why field keys must match form inputs)
- **Questions they asked:** none
- **Evidence:** asked what `item.pointer.replace(/^\//, '')` does on a `422` response; answered "GoREST sends field names with a / prefix. We remove that prefix so the error keys match our React form field names... ^ represents starting of a string, \/ for front slash, '' replace with empty" (correct).
- **Trap planted:** none

#### Session 8 — 2026-12-16

**1. Debounce and URL task filter hooks (Phase 2 — Step 4, part 1)**
- **Intern asked:** answered why `status`, `priority`, and `search` belong in URL search params and TanStack Query keys.
- **Intern's plan:** explained that URL state persists across refreshes/unmounts while `useState` is lost, and including filters in query keys isolates cache entries and triggers refetches on filter changes.
- **What I did:** created `tasktide/src/hooks/useDebounce.ts` (custom `useState` + `useEffect` timer with `clearTimeout` cleanup) and `tasktide/src/hooks/useTaskFilters.ts` (reads/validates `status`, `priority`, `search` from `useSearchParams` and updates them with `{ replace: true }`), exported via `src/hooks/index.ts`.
- **Concepts:** URL search params as page state, custom debounce hook with `useEffect` cleanup.
- **Intern's decision:** pending review
- **Intern explained back:** yes (explained URL state persistence and query key cache isolation)
- **Questions they asked:** none
- **Evidence:** asked why `status`, `priority`, and `search` live in the URL and TanStack Query key instead of `useState`; answered "they are part of page state and not UI state and they are preserved even in page refresh... We include those parameters in the TanStack Query key so each filter combination has its own cache entry and the correct API request is triggered when filters change" (correct).
- **Trap planted:** none

#### Session 9 — 2026-12-16

**1. Tasks list, cursor paging, and Overdue badge (Phase 2 — Step 4, part 2)**
- **Intern asked:** answered `useTasksQuery` skeleton question (`queryKey` and `getNextPageParam`).
- **Intern's plan:** explained that `queryKey` includes `['tasks', filters]` so filter changes get distinct cache entries and fetch matching data, and `getNextPageParam` checks `has_more` and returns `next_cursor` when more pages exist.
- **What I did:** created `tasktide/src/api/useTasksQuery.ts` (`taskKeys` + `useInfiniteQuery`), `tasktide/src/components/StatusBadge.tsx` (`StatusBadge`, `PriorityBadge`), and built `tasktide/src/pages/Tasks/TasksPage.tsx` + `TasksPage.module.css` with URL-synced filters, debounced search, cursor-based Load more, loading skeletons, retryable error alert, and empty state.
- **Concepts:** `useInfiniteQuery`, cursor paging, query key factory, responsive CSS Grid/Flex with Mantine CSS variables.
- **Intern's decision:** pending verification
- **Intern explained back:** yes (explained `queryKey` and `getNextPageParam` for cursor paging)
- **Questions they asked:** none
- **Evidence:** asked how to fill in `queryKey` and `getNextPageParam` using `has_more` and `next_cursor`; answered "queryKey includes tasks and filter when there changes the filter, TanStack query gets differrnt key and fetches the corresponding filter. getNextPageParam will check whether the page contains next page using hasMore is so it retrives it using next_cursor else it wont" (correct).
- **Trap planted:** T2 in `tasktide/src/pages/Tasks/TasksPage.tsx`

#### Session 10 — 2026-12-16

**1. Trap T2 found and fixed (`TasksPage.tsx`) + CSS mobile-first check**
- **Intern asked:** `"found trap 2: the dependency array in useEffect is empty which means it wont calculate the count when there comes a task with overdue the effect will not get runned. so need the dependency array to include task and today.."` and answered CSS `@media (min-width: 48em)` question.
- **Intern's plan:** identified the empty `[]` dependency array freezing `overdueCount` at `0` and suggested adding `[tasks, today]`; explained that we should instead compute `overdueCount` directly from `tasks` as derived state without `useState`/`useEffect`.
- **What I did:** removed `overdueCount` `useState` + `useEffect` in `tasktide/src/pages/Tasks/TasksPage.tsx` and replaced it with `const overdueCount = tasks.filter((task) => isTaskOverdue(task, today)).length;`; updated Trap register for T2.
- **Concepts:** derived data (calculate during render instead of storing in state), CSS mobile-first media queries (`min-width`).
- **Intern's decision:** accepted derived-data fix
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** caught Trap T2's stale `overdueCount` bug (spotted empty `[]` dependency array; partly caught the full trap — discussed why deriving `overdueCount` directly avoids storing derived data in `useState` and avoids re-running effects on new `flatMap` array references). Asked why `.filters` and `.taskCard` default to single-column and expand at `@media (min-width: 48em)`; answered "We follow a mobile-first approach. We define a simple single-column layout by default so the application works well on smaller screens. Using media queries, we enhance the layout for larger screens by arranging elements into multiple columns" (correct).
- **Trap planted:** none

#### Session 11 — 2026-12-16

**1. Figma-matched Sidebar & Tasks UI (Phase 2 — UI alignment)**
- **Intern asked:** `"i need to design the ui same as the figma design do change anything even though we didnt implement the feature i need it.. also give a short summary of what u have done so far and what else need to be done.."` (uploaded 3 Figma screenshots after the Figma file key returned an access error).
- **Intern's plan:** answered Step 5 validation/mutation question (client validation before API call, `422` field errors under fields, `invalidateQueries` on success) and requested aligning the UI to the Figma screenshots first.
- **What I did:** updated `Sidebar.tsx` + `Sidebar.module.css` (wave logo mark, `Search ⌘K` quick search, `Dashboard`/`Board`/`Tasks`/`People` links, `GoREST token` footer with logout icon); added `AppLayout.module.css` (`gray-0` main canvas) and `BonusPlaceholderPage.tsx` for `/dashboard`, `/board`, `/people` in `App.tsx`; updated `StatusBadge.tsx` + `StatusBadge.module.css` with soft pill badges (`StatusBadge`, `PriorityBadge`, `SampleBadge`); rebuilt `TasksPage.tsx` + `TasksPage.module.css` to match the Figma table layout (header + `+ New task`, segmented status tabs, search/priority toolbar, `/tasks?...` URL bar, table with `Sample` tag, assignee initials, overdue styling, and footer with `Load more`).
- **Concepts:** CSS Modules with Mantine CSS variables, semantic HTML `<table>`, Figma layout alignment.
- **Intern's decision:** pending visual check
- **Intern explained back:** yes (explained client-side validation + `422` error mapping + query invalidation flow)
- **Questions they asked:** requested exact Figma UI match and project progress summary.
- **Evidence:** asked about local validation and cache invalidation on create/edit; answered accurately that client validation runs before the API call, `422` errors display per field, and cache entries are invalidated on success (correct).
- **Trap planted:** none

#### Session 12 — 2026-12-16

**1. Create task form, validation, and 422 field errors (Phase 2 — Step 5, part 1)**
- **Intern asked:** answered client-side validation rules for task form fields (`title`, `description`, `due_on`, `status`, `priority`).
- **Intern's plan:** validate non-empty/max-length `title`, max-length `description`, valid `due_on`, and allowed `status`/`priority` values before calling the API.
- **What I did:** created `tasktide/src/api/useTaskMutations.ts` (`useTaskQuery`, `useCreateTaskMutation`, `useUpdateTaskMutation`, `useDeleteTaskMutation`) and set `staleTime: 60_000` in `useTasksQuery.ts`; built shared controlled `TaskForm.tsx` + `TaskForm.module.css` (hand-written state + validation without `@mantine/form`, clearing field errors on change, mapping `ApiError` `422` `fieldErrors` onto inputs); wired `/tasks/new` in `TaskFormPage.tsx`.
- **Concepts:** controlled inputs, hand-written validation, `useMutation`, `422` field error mapping.
- **Intern's decision:** pending testing
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** asked what client-side validation checks to run on the task form; answered accurately about non-empty/whitespace `title`, length limits, valid `due_on`, and supported `status`/`priority` values (correct; kept `due_on` optional in the form so tasks without due dates remain supported).
- **Trap planted:** T3 in `tasktide/src/api/useTaskMutations.ts`

#### Session 13 — 2026-12-16

**1. Trap T3 found and fixed + Task detail, edit, and delete modal (Phase 2 — Step 5, part 2)**
- **Intern asked:** `"there is a trap in useCreateTaskMutation and useUpdateTaskMutation. After successfully creating or updating a task, the /tasks list cache is not invalidated. Therefore, the list may continue displaying stale data. We use error instanceof ApiError instead of catch (error: any) because we want TypeScript to verify the type of the error before accessing its properties."`
- **Intern's plan:** invalidate `taskKeys.all` in `onSuccess` for both `useCreateTaskMutation` and `useUpdateTaskMutation`.
- **What I did:** fixed `tasktide/src/api/useTaskMutations.ts` to invalidate `taskKeys.all` on create and update; created `DeleteTaskModal.tsx` (reusable confirm dialog); built `TaskDetailPage.tsx` (`/tasks/:id` with loading skeleton, 404/error states, `read_only` sample guard, edit form, and delete modal); wired `Delete` button in `TasksPage.tsx` to `DeleteTaskModal`.
- **Concepts:** cache invalidation (`invalidateQueries`), TypeScript type narrowing (`instanceof`), route params (`useParams`), confirm modal.
- **Intern's decision:** intern initiated T3 fix; accepted detail/delete modal implementation
- **Intern explained back:** yes (explained missing `taskKeys.all` invalidation and `instanceof` type narrowing)
- **Questions they asked:** none
- **Evidence:** caught Trap T3 in `useTaskMutations.ts` ("the /tasks list cache is not invalidated. Therefore, the list may continue displaying stale data" — correct, out-of-the-box/debugging catch). Asked why `if (error instanceof ApiError)` is used instead of `catch (error: any)`; answered "we want TypeScript to verify the type of the error before accessing its properties" (correct).
- **Trap planted:** none

#### Session 14 — 2026-12-16

**1. Optimistic status dropdown (Phase 2 — Step 6)**
- **Intern asked:** answered optimistic update lifecycle question (`onMutate`, `onError`, `onSettled`).
- **Intern's plan:** cancel outgoing queries and snapshot cache in `onMutate`, update UI optimistically, restore snapshot on `onError`, and invalidate in `onSettled`.
- **What I did:** created `tasktide/src/api/useOptimisticStatusMutation.ts` (`useMutation` updating all `InfiniteData<Page<Task>>` caches for `taskKeys.all`), added `StatusSelect` in `StatusBadge.tsx` + `StatusBadge.module.css` (semantic `<select>` styled as the Figma status pill), and wired it in `TasksPage.tsx` for non-read-only tasks.
- **Concepts:** optimistic cache updates (`cancelQueries`, `getQueriesData`, `setQueriesData`), semantic `<select>` accessibility.
- **Intern's decision:** pending testing
- **Intern explained back:** yes (explained `onMutate` race-condition cancellation + snapshot, `onError` restore, and `onSettled` sync)
- **Questions they asked:** none
- **Evidence:** asked why `cancelQueries` and snapshotting `previousLists` happen in `onMutate` and what `onError`/`onSettled` do; answered "In onMutate, I cancel ongoing queries to avoid race conditions, take a snapshot of the previous cache, and update it immediately. If the mutation fails, onError restores the snapshot. Finally, onSettled invalidates the relevant queries to synchronize the cache with the backend" (correct).
- **Trap planted:** T4 in `tasktide/src/api/useOptimisticStatusMutation.ts`

#### Session 15 — 2026-12-16

**1. Trap T4 found and fixed (`useOptimisticStatusMutation.ts`) + accessibility evidence**
- **Intern asked:** `"when i go to offline and return back online the state was changed.."` -> explained HTML `aria-label` -> diagnosed missing rollback in `onError` (`"In optimistic updates, we must implement rollback in onError. Since onMutate saves the previous cache state, we use the returned context to restore that snapshot if the API request fails. Otherwise, the UI might display a status that was never successfully saved in the backend"`).
- **Intern's plan:** restore `context.previousLists` inside `onError` so failed requests revert immediately.
- **What I did:** updated `tasktide/src/api/useOptimisticStatusMutation.ts` to restore every `[queryKey, data]` entry from `context.previousLists` in `onError` and invalidate `taskKeys.detail(variables.id)` in `onSettled`; marked T4 found in the Trap register.
- **Concepts:** optimistic rollback (`context.previousLists`), HTML accessibility (`aria-label` per row control).
- **Intern's decision:** intern initiated and explained T4 fix
- **Intern explained back:** yes (explained rollback via `context` in `onError` and `aria-label` uniqueness per row)
- **Questions they asked:** none
- **Evidence:** observed offline status mismatch in browser testing and diagnosed Trap T4 in `useOptimisticStatusMutation.ts` (correct, out-of-the-box/debugging catch). Asked why `aria-label={`Status for ${taskTitle}`}` is needed on `<select>` despite a `Status` table header; answered "Although the table has a Status column header, multiple dropdowns exist in that column. The aria-label gives each dropdown a meaningful, unique name based on its task title, helping screen-reader users identify which task's status they are modifying" (correct).
- **Trap planted:** none

#### Session 16 — 2026-12-16

**1. Offline mutation `networkMode` investigation (Phase 2 — Step 6 follow-up)**
- **Intern asked:** `"in network tab i went offline and changed the status, the ui changed then i retured to online refreshed it still show the updated ui not the previous"`
- **Intern's plan:** verified real-world offline -> online behavior in DevTools.
- **What I did:** explained TanStack Query v5's default `networkMode: 'online'` (pauses mutations while `navigator.onLine` is false and replays them upon reconnect) and added `networkMode: 'always'` to `useOptimisticStatusMutation.ts` so offline status updates fail immediately and trigger `onError` rollback.
- **Concepts:** TanStack Query `networkMode` (`'online'` vs `'always'`).
- **Intern's decision:** pending re-test
- **Intern explained back:** pending
- **Questions they asked:** reported unexpected offline -> online mutation replay behavior during manual testing.
- **Evidence:** noticed TanStack Query paused and replayed the offline mutation upon reconnecting rather than failing immediately (strong manual testing observation / edge-case catch).
- **Trap planted:** none

#### Session 17 — 2026-12-16

**1. Loading, error, and empty state polish (Phase 2 — Step 7)**
- **Intern asked:** answered `401 Unauthorized` error handling question.
- **Intern's plan:** offer a "Login Again" action alongside "Retry" on `401` errors to clear auth state and cached data and redirect to `/login`.
- **What I did:** created reusable `tasktide/src/components/QueryErrorAlert.tsx` (handles `401` with `Log in again` clearing token + `queryClient.clear()`, `404` without retry, `429` rate limit message, and `Retry` + optional `Back to tasks`); wired it into `TasksPage.tsx` and `TaskDetailPage.tsx`; styled `NotFoundPage.tsx` + `NotFoundPage.module.css` consistently with the Figma cards.
- **Concepts:** shared error UI extraction, `401`/`404`/`429` error handling, loading/empty states.
- **Intern's decision:** pending testing
- **Intern explained back:** yes (explained why `401` needs `Log in again` clearing auth and query cache)
- **Questions they asked:** none
- **Evidence:** asked what the error state should offer on `401 Unauthorized` besides `Retry`; answered "For a 401 error, I would provide a Login Again option in addition to Retry because the token may be invalid or expired. Login Again clears the existing authentication state and cached user data and redirects the user to the login page" (correct).
- **Trap planted:** none

#### Session 18 — 2026-12-16

**1. Explicit `403` error handling and shared error message helper (Phase 2 — Step 7, part 2)**
- **Intern asked:** `"403 (a read_only sample row, or a missing scope), 422 (validation: an errors array where each entry has a pointer like /title and a detail ) is this implemented i checked but im not able to find how to check"`
- **Intern's plan:** audited error coverage for `403` and `422` and asked how to verify both end-to-end.
- **What I did:** added `getFriendlyErrorMessage` in `tasktide/src/api/client.ts` (explicit handling for `401`, `403`, `404`, `429`) and wired it across `QueryErrorAlert.tsx`, `TaskForm.tsx`, `DeleteTaskModal.tsx`, and `useOptimisticStatusMutation.ts`.
- **Concepts:** HTTP status handling (`403` vs `422`), shared error formatting helper.
- **Intern's decision:** pending testing
- **Intern explained back:** pending
- **Questions they asked:** asked how GoREST persistence works, how to test loading/error/empty states, and whether `403` and `422` handlers were implemented and testable.
- **Evidence:** proactively verified edge cases (`403` missing scope / `read_only` row and `422` pointer validation) instead of assuming they worked (strong QA / out-of-the-box thinking).
- **Trap planted:** none

#### Session 19 — 2026-12-17

**1. Assignee filter in Tasks toolbar (Figma UI alignment)**
- **Intern asked:** `"have a assignee near search and priority like in this pic dont change any other functionality.."`
- **Intern's plan:** add the `Assignee` dropdown next to `Search` and `Priority` matching the Figma layout without altering existing behavior.
- **What I did:** added optional `userId` (`filter[user_id]`) support in `tasktide/src/api/tasks.ts`, added `assignee` URL param support in `tasktide/src/hooks/useTaskFilters.ts`, and added the searchable/clearable `Assignee` `Select` next to `Priority` in `tasktide/src/pages/Tasks/TasksPage.tsx`.
- **Concepts:** URL search params (`assignee`), GoREST `filter[user_id]`, query key propagation.
- **Intern's decision:** pending visual check
- **Intern explained back:** pending
- **Questions they asked:** none
- **Evidence:** checked visual alignment against the Figma Tasks screenshot and requested adding the missing Assignee toolbar filter (attention to UI detail).
- **Trap planted:** none

#### Session 20 — 2026-12-17

**1. Deploy prep: SPA fallback and README (Phase 2 — Step 8)**
- **Intern asked:** answered SPA fallback question (`"React Router handles routing on the client side. When we refresh a nested route like /tasks, the browser sends a request directly to the server..."`) and confirmed Step 8 passed (`"step 8 was passed continue it"`).
- **Intern's plan:** explained why static hosts return `404` on direct refreshes of client-side routes and why an SPA fallback rewrites routes to `index.html`.
- **What I did:** added `tasktide/vercel.json` (Vercel rewrite to `/index.html`), `tasktide/public/_redirects` (Netlify/Cloudflare fallback), updated `tasktide/README.md` with setup, build, deploy notes, and a screenshot placeholder; verified `npm --prefix tasktide run build` passed and `dist/_redirects` was generated.
- **Concepts:** static hosting vs client-side routing, SPA fallback (`vercel.json` / `_redirects`), production build (`tsc -b && vite build`).
- **Intern's decision:** accepted
- **Intern explained back:** yes (explained client-side routing vs static file server 404 and `index.html` fallback)
- **Questions they asked:** none
- **Evidence:** asked why static hosts return `404` on `/tasks` refresh without an SPA fallback; answered "React Router handles routing on the client side. When we refresh a nested route like /tasks, the browser sends a request directly to the server. Since the static hosting server doesn't have a physical file for that route, it returns 404. To solve this, we configure an SPA fallback that serves index.html for application routes, allowing React Router to handle the URL" (correct).
- **Trap planted:** none
