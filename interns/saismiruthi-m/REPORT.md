# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### My plan
<!-- How I planned the project with AI before writing code: the breakdown, the order, the structure. -->
I planned to build TaskTide using Track B (AI-assisted development). My main goal is to learn React and TypeScript through practical implementation rather than just copying code.

After the reviewer updated the scope, I decided to focus on the mandatory Tasks slice first. My implementation order is:

1. Project setup and configuration.
2. Routing, protected routes and 404 page.
3. Token login and logout.
4. API integration using GoREST v3.
5. Tasks list, URL-based filters, search and pagination.
6. Create, edit and delete tasks with validation.
7. Optimistic status updates with rollback.
8. Loading, error and empty states.
9. Deployment and final verification.

I decided to work with Jarvis as my coding mentor and complete each step with explanations.

### Step by step
<!-- Each main step, the prompts I used, what I kept or changed, and why. -->
#### Session 1 — 2026-12-16

**1. Project setup**
- **My plan:** Set up the React application using Vite and TypeScript.
- **What I did:** Created the Vite React TypeScript project and installed Mantine, React Router, TanStack Query, Zustand and other required packages.
- **Configuration:** Set up the Mantine theme, Inter font, PostCSS and CSS Modules structure.
- **Application layout:** Created the initial Mantine AppShell with a sidebar containing TaskTide branding, Tasks and New Task navigation.
- **Project structure:** Created folders for API, components, pages, hooks and store.
- **Repo setup:** Added .env* to .gitignore and created the initial README.
- **Verification:** npm run build, npm run lint and npm run dev completed successfully. I opened the application in the browser and confirmed that the sidebar rendered correctly. The browser console showed no errors.
- **What I learned:** Basic project structure, Vite, React, TypeScript, Mantine, CSS Modules and the purpose of QueryClientProvider.
- **My decision:** Approved the Phase 1 setup and prepared to move to Phase 2.
- **Problems faced:** No major issues during setup.

#### Session 2 — 2026-12-16

**1. Routing and protected routes**

* **My plan:** Set up client-side routing for the Tasks-only application.
* **What I did:** Added `BrowserRouter` in `main.tsx`, created `ProtectedRoute.tsx`, and configured nested routes in `App.tsx`.
* **Routes created:** `/login`, `/tasks`, `/tasks/new`, `/tasks/:id`, `/` and `*`.
* **Concepts learned:** React Router, `BrowserRouter`, nested layout routes, `Outlet`, `Navigate`, protected routes and 404 handling.
* **Testing:** Tested all six URLs with `isAuthenticated = false` and `true`.
* **Results:** Unauthenticated users were redirected to `/login`. Authenticated users could access protected pages, and `/` redirected to `/tasks`. The login and 404 pages appeared without the sidebar.
* **My understanding:** Learned how protected routes control access and how nested layouts allow pages to share the same AppShell.
* **Problems faced:** Initially had confusion with an outdated editor buffer in `App.tsx`. Resolved it by reloading the saved file.
* **My decision:** Completed routing verification and prepared to move to the next implementation step.

#### Session 3 — 2026-12-16

**3. Token login and logout**
* **My plan:** Implement GoREST v3 token authentication and maintain the login session within the browser tab.
* **What I did:** Created a Zustand authentication store to manage the token and used sessionStorage to preserve it across page refreshes.
* **API integration:** Created a token verification function to validate the GoREST personal access token before login.
* **Login:** Implemented a controlled login form using useState.
* **Logout:** Added a Log out button to the sidebar. It clears the Zustand token, sessionStorage and TanStack Query cache, then redirects to `/login`.
* **Verification:** Successfully logged in using my GoREST token, refreshed `/tasks` and remained authenticated. Tested logout and confirmed redirection to `/login`. Also tested direct access to `/tasks` after logout and confirmed redirection to `/login`.
* **Code quality:** npm run lint, npx tsc --noEmit and npm run build passed according to Jarvis.
* **My decision:** Completed the login and logout implementation and browser verification before moving to the API layer.

#### Session 4 — 2026-12-16

**4. API layer and types**

* **My plan:** Create a centralized API layer with reusable request handling, TypeScript types and separate endpoint functions for tasks and users.
* **What I did:**
  - Created `src/api/types.ts` with Task, User, TaskStatus, TaskPriority, Page<T> and validation error types.
  - Created `src/api/client.ts` with a reusable `apiFetch<T>` function and custom `ApiError` class.
  - Implemented automatic Bearer token attachment using Zustand's `getState()`.
  - Added handling for network errors and HTTP statuses 401, 403, 404, 422 and 429.
  - Added special handling for 204 No Content responses.
  - Created `src/api/tasks.ts` with functions to fetch, create, update and delete tasks.
  - Created `src/api/users.ts` with functions to fetch active users and create users.
  - Updated `src/api/index.ts` to export API functions and shared types.
* **Concepts:** TypeScript interfaces, union types, generics, API wrapper, custom errors, URLSearchParams, REST API methods and cursor pagination.
* **Verification:** `npx tsc --noEmit`, `npm run lint` and `npm run build` passed.
* **My decision:** Accepted the API layer implementation and prepared to move to Step 4.

### Session 5 — Step 4: Tasks List UI

**My plan:**
- Build the Tasks page with URL-based filters, search and cursor pagination.
- Reuse shared components and TanStack Query hooks.
- Display loading, error and empty states.

**What I did:**
- Implemented `useTasks` and `useUsers`.
- Created StatusBadge, PriorityBadge and SectionCard.
- Built the Tasks page with status, priority, assignee, search and sort filters.
- Added cursor-based Load more and browser-calculated Overdue count.
- Connected filters to URL query parameters.

**Verification:**
- Tested status, priority and assignee filters.
- Tested multiple searches.
- Verified filters persist after refresh.
- Tested Clear filters and Load more.
- Checked the Overdue count.
- Tested the layout at 375px mobile width.
- TypeScript, lint and production build passed.

**My decision:** Completed the mandatory Tasks list UI before moving to task creation and editing.

#### Session 6 — 2026-12-16

**6. Final Browser Verification**

- **My plan:** Verify the completed Tasks feature through the browser, including CRUD operations, optimistic updates, error handling and mobile responsiveness.
- **What I tested:**
  - Task creation, editing and deletion.
  - Read-only task restrictions.
  - Status updates and optimistic rollback.
  - Loading skeleton and error states.
  - Empty state using a search with no matching results.
  - Retry after simulating a failed API request.
  - Mobile layout at 375 × 812 resolution.
- **Network verification:** Confirmed the GoREST tasks GET request returned `200 OK`. Used Chrome DevTools Network throttling and request blocking to simulate loading and failure scenarios.
- **Responsive testing:** Verified that filters stack vertically and the task table remains accessible through horizontal scrolling.
- **Result:** Completed the browser checks for the mandatory Tasks feature.
- **What I learned:** Understood how loading skeletons improve perceived responsiveness, how API failures can be simulated using DevTools, and how responsive layouts adapt to mobile screens.
- **My decision:** Completed browser verification and prepared for final deployment and submission.

### Hiccups and breakages
<!-- What broke, how I found it, how I fixed it. -->
#### Session 1 — 2026-12-16
- I did not face any major errors during the initial setup.
- I needed guidance understanding the purpose of the installed libraries and project folder structure.
- I verified the application in the browser and checked the console. No errors were found.

#### Session 2 — 2026-12-16
* Initially, I had confusion because my editor showed an outdated version of `App.tsx`.
* Resolved it by reloading the saved file using **File: Revert File**.
* Understood the importance of checking saved files and reviewing changes before accepting them.
* No major routing or build errors occurred during testing.

#### Session 3 — 2026-12-16
* Initially, the GoREST Session section in the sidebar did not have a logout option. Identified this during testing and asked Jarvis to implement it.
* Antigravity displayed 20 duplicate identifier errors in Sidebar.tsx.
* Jarvis inspected the saved file and found no duplicate imports. The issue was attributed to stale editor content or TypeScript diagnostics.
* Lint, TypeScript and build checks passed after verification.

#### Session 4 — 2026-12-16

* During GoREST testing, I encountered a 401 Unauthorized response.
* Checked whether the token existed in `sessionStorage` using `Boolean(sessionStorage.getItem('tasktide_token'))`.
* Learned that `fetch()` does not automatically reject HTTP error statuses such as 401 and 422. We need to check `response.ok`.
* Understood why a 204 No Content response must be handled before calling `response.json()`.
* No TypeScript, lint or build errors remained after implementation.

### Session 5 — Step 4

- Initially, the Assignee filter produced `user_id=NaN` because GoREST v3 uses UUID string IDs, not numeric IDs.
- Updated user and task ID types to strings.
- Added UUID validation in `useTaskFilters`.
- Fixed a runtime error caused by calling `.trim()` on a non-string value.
- Resolved stale editor/browser state and verified the updated implementation.

#### Session 6 — 2026-12-16

- Used Chrome DevTools Network throttling to simulate slow API responses and observe the loading skeleton.
- Used Request Blocking to simulate a failed Tasks API request.
- Observed the error message and Retry option when the API request failed.
- Restored normal network conditions and confirmed that the Tasks list loaded successfully.
- Verified that searching for a non-existent task displayed the empty state.

### What I learned

#### Session 1 — 2026-12-16
- Learned how Vite creates a React + TypeScript project.
- Understood the basic purpose of Mantine and PostCSS.
- Learned how CSS Modules help organize component styles.
- Understood the role of MantineProvider and QueryClientProvider.
- Got an introduction to the AppShell layout and sidebar.
- Learned how to run the application using npm run dev.
- Understood why build and lint checks are important.

#### Session 2 — 2026-12-16
* Learned how `BrowserRouter` enables client-side routing.
* Understood the difference between `<Link>` and `<a href>`.
* Learned how nested routes and `<Outlet />` work.
* Understood how `ProtectedRoute` checks authentication.
* Learned how `<Navigate replace />` redirects users.
* Understood how the root route redirects to `/tasks`.
* Learned how wildcard routes handle unknown URLs using a 404 page.
* Practised testing routes with authenticated and unauthenticated states.

#### Session 3 — 2026-12-16
- Learned how Zustand manages shared authentication state.
- Understood how sessionStorage preserves the token across page refreshes within a browser tab.
- Learned how Bearer tokens authenticate API requests.
- Understood controlled forms and asynchronous token verification.
- Learned why queryClient.clear() is used during logout to remove previously cached server data.
- Understood how logout clears authentication state and prevents unauthenticated access to protected routes.

#### Session 4 — 2026-12-16

- Learned how to define TypeScript interfaces and union types for API data.
- Understood generics through `Page<T>`.
- Learned how to create a reusable API fetch wrapper.
- Understood custom error handling using `ApiError`.
- Learned how Zustand's `getState()` accesses shared state outside React components.
- Understood Bearer token authentication and HTTP request headers.
- Learned how `response.ok` and HTTP status codes work.
- Understood why 204 responses have to be handled separately.
- Learned how `URLSearchParams` builds query strings safely.
- Understood GET, POST, PATCH and DELETE operations.
- Learned how cursor pagination and optional filters work.

#### Session 5 — Step 4

- Learned how URL query parameters can keep filter state shareable and persistent after refresh.
- Understood how `useInfiniteQuery` handles cursor-based pagination.
- Learned how debouncing reduces unnecessary search requests.
- Understood how overdue counts can be calculated from task data instead of stored separately in state.
- Learned why GoREST uses UUID string IDs instead of numeric IDs.
- Understood runtime validation using `typeof` and defensive input handling.

#### Session 6 — 2026-12-16

- Learned how loading skeletons provide visual feedback while data is being fetched.
- Understood how Chrome DevTools Network throttling simulates slow network conditions.
- Learned how Request Blocking helps test API failure handling.
- Understood how error states and Retry actions improve user experience.
- Learned how empty states communicate that no tasks match the applied filters.
- Understood how responsive layouts adapt to a 375px mobile screen.


## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/api/useTasks.ts | Session 5 | Revealed, fixed Session 7 | |
| T2 | src/api/useTaskMutations.ts | Session 6 | Revealed, fixed Session 7 | |

### Sessions

#### Session 1 — 2026-12-16

**1. Setup**
- **Intern asked:** "The Tasks-only plan looks good. You can start Phase 1 (Base Setup)."
- **Intern's plan:** agreed to the updated Tasks-only slice plan (Board, Dashboard, People as bonus)
- **What I did:** scaffolded Vite + React + TypeScript; installed Mantine (`core`, `hooks`, `dates`, `notifications`, `dayjs`), PostCSS, React Router, TanStack Query (+ devtools), Zustand, and Tabler icons; configured `postcss.config.cjs`, `src/theme.ts`, Inter font in `index.html`, `src/` folder stubs, Mantine `AppShell` sidebar (`src/components/Sidebar/Sidebar.tsx` + CSS Module), `.gitignore` (`.env*`), and `README.md` stub; verified `npm run lint`, `npm run build`, and `npm run dev`
- **Concepts:** Mantine theme (`colors.tide`), CSS Modules, `AppShell` layout, `QueryClientProvider`
- **Intern's decision:** accepted Phase 1 setup plan
- **Intern explained back:** n/a (Phase 1 setup is ungraded)
- **Questions they asked:** none yet
- **Evidence:** n/a (Phase 1 setup is ungraded)
- **Trap planted:** none (no traps during setup)

#### Session 2 — 2026-12-16

**1. Routing plan and page placeholders (Step 1A)**
- **Intern asked:** "Please start with the first step: Routes, protected routes and the 404 page... let me try implementing things before giving me the complete code."
- **Intern's plan:** `/login` outside `AppShell`; `/tasks`, `/tasks/new`, `/tasks/:id` inside `AppShell`; `/` redirects to `/tasks` if logged in or `/login` otherwise; `*` renders 404; protected route checks token and renders `<Outlet />` or `<Navigate to="/login" replace />`
- **What I did:** explained React Router concepts (`BrowserRouter`, `<Outlet />`, `<Navigate />`, `*` fallback), created minimal placeholder pages (`LoginPage`, `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `NotFoundPage`), and provided a skeleton for `BrowserRouter`, `ProtectedRoute`, and `<Routes>` for the intern to implement
- **Concepts:** React Router, nested layouts, protected routes, redirects, 404 fallback
- **Intern's decision:** proposed the route structure and asked to try the implementation first
- **Intern explained back:** yes (explained `<Link>` vs `<a href>`)
- **Questions they asked:** none yet
- **Evidence:** asked "What is the difference between navigating with React Router's `<Link>` versus a plain HTML `<a href="...">` tag, and what happens to our React state if you use `<a href>`?"; answered "`<Link>` is used for navigation without reloading the entire page, so React state is preserved. But `<a href>` reloads the page, so the React application starts again and its in-memory state is lost." (correct)
- **Trap planted:** none yet

**2. AppLayout and route tree in `src/App.tsx` (Step 1B)**
- **Intern asked:** "Please modify `src/App.tsx` to implement the routing structure we discussed... Use the correct imports from `react-router` and the existing page components. Please explain the changes briefly and update Part 2 of REPORT.md. Don't modify my Part 1. I'll review the diff before accepting."
- **Intern's plan:** implemented `BrowserRouter` in `src/main.tsx` and `ProtectedRoute` in `src/components/ProtectedRoute.tsx` themselves first, then asked Jarvis to update `src/App.tsx` with `AppLayout` (`<Outlet />`) and nested `<Routes>`
- **What I did:** refactored `src/App.tsx` into `AppLayout` (wrapping `AppShell` with `<Outlet />`) and `App` (`<Routes>` for `/login`, `ProtectedRoute` -> `AppLayout` -> `/`, `/tasks`, `/tasks/new`, `/tasks/:id`, and `*` -> `NotFoundPage`); verified `npm run lint` and `npm run build`
- **Concepts:** nested layout routes (`<Outlet />`), route protection (`ProtectedRoute`), index redirect (`<Navigate />`), 404 catch-all (`*`), `replace` history behavior
- **Intern's decision:** implemented `main.tsx` and `ProtectedRoute.tsx` independently and requested `App.tsx` update for diff review
- **Intern explained back:** yes (explained why `replace` prevents a Back-button redirect loop)
- **Questions they asked:** verified modified files before accepting placeholder diff
- **Evidence:** asked "why do we pass the `replace` prop on `<Navigate to=\"/login\" replace />`?"; answered "`replace` replaces the current history entry instead of adding a new one, preventing the user from going back to the protected page." (correct)
- **Trap planted:** none yet

**3. Toggle temporary auth flag for route testing (Step 1C)**
- **Intern asked:** "Please change `isAuthenticated` from `false` to `true` in `src/components/ProtectedRoute.tsx` so I can test the authenticated routes. Keep the rest of the code unchanged."
- **Intern's plan:** verified all 6 unauthenticated route behaviors (`/`, `/tasks`, `/tasks/new`, `/tasks/42` -> `/login`; `/login` -> Login page; `/banana` -> 404), then requested flipping the temporary flag to test authenticated routes
- **What I did:** updated `isAuthenticated` to `true` in `src/components/ProtectedRoute.tsx`
- **Concepts:** route guard testing, unauthenticated vs authenticated redirects
- **Intern's decision:** accepted `src/App.tsx` and verified unauthenticated routes before moving to authenticated testing
- **Intern explained back:** n/a (testing step)
- **Questions they asked:** spotted duplicate `App()` buffer in editor earlier and verified exact disk file
- **Evidence:** verified unauthenticated routing behavior across all 6 test URLs (`/` -> `/login`, `/tasks` -> `/login`, `/tasks/new` -> `/login`, `/tasks/42` -> `/login`, `/login` -> Login page, `/banana` -> 404 page)
- **Trap planted:** none yet

**4. Authenticated routing verification (Step 1D)**
- **Intern asked:** "I tested all six routes with `isAuthenticated = true`. Everything works as expected... Please update Part 2 of REPORT.md with the test results, leave Part 1 untouched, and guide me through the next step."
- **Intern's plan:** verified all 6 routes with `isAuthenticated = true` and requested moving to Step 2
- **What I did:** recorded authenticated routing verification results in Part 2 and introduced Step 2 (Token login and logout)
- **Concepts:** protected route layout verification, transitioning to client state
- **Intern's decision:** Step 1 (Routes, protected routes, 404) completed and verified
- **Intern explained back:** n/a (verification step)
- **Questions they asked:** none
- **Evidence:** verified authenticated routing behavior across all 6 test URLs (protected pages render inside `AppShell` sidebar; `/` redirects to `/tasks`; `/login` and `/banana` render without sidebar)
- **Trap planted:** none yet

#### Session 3 — 2026-12-16

**1. Zustand auth store and ProtectedRoute wiring (Step 2A)**
- **Intern asked:** "Please help me implement Step 2A. Create `src/store/authStore.ts`, update `src/store/index.ts`, and modify `ProtectedRoute.tsx` to use the Zustand auth store instead of the hardcoded authentication flag."
- **Intern's plan:** store token in Zustand + `sessionStorage` (read on startup), verify token with GoREST before saving on login, and on logout clear token from Zustand + `sessionStorage`, call `queryClient.clear()`, and redirect to `/login`
- **What I did:** created `src/store/authStore.ts` (`readInitialToken`, `login`, `logout`), exported `useAuthStore` in `src/store/index.ts`, and updated `src/components/ProtectedRoute.tsx` to read `token` from `useAuthStore`; verified `npm run lint` and `npm run build`
- **Concepts:** client state (Zustand), `sessionStorage`, derived state (`Boolean(token)`), protected route selectors
- **Intern's decision:** accepted Step 2A scope and requested implementation of the three store/guard files for review
- **Intern explained back:** yes (explained why token is entered at `/login` and stored in `sessionStorage` instead of `VITE_` env or `localStorage`)
- **Questions they asked:** none
- **Evidence:** asked "Why do we ask the user to paste the GoREST token on `/login` and keep it in `sessionStorage`, instead of putting it in a `VITE_` `.env` variable or keeping it in `localStorage`?"; answered "We ask users to paste their GoREST token on the login page because each user should use their own token. A `VITE_` environment variable exposes the token in the frontend code, so it isn't secure. We use `sessionStorage` because the token survives page refreshes but is automatically cleared when the browser tab is closed. `localStorage` keeps it for longer, even after closing and reopening the browser." (correct)
- **Trap planted:** none (no traps in token handling)

**2. GoREST token verification and `LoginPage` form (Step 2B)**
- **Intern asked:** "Please implement Step 2B using the skeletons we discussed. 1. Create `src/api/auth.ts`... 2. Re-export `verifyToken` from `src/api/index.ts`. 3. Update `src/pages/Login/LoginPage.tsx` with a controlled form using `useState`, without `@mantine/form`. 4. Save the token only after successful verification. 5. Update Part 2 of REPORT.md, leaving Part 1 untouched."
- **Intern's plan:** verify token against GoREST v3 before saving to Zustand/`sessionStorage`, keep `@mantine/form` out, handle 401/403/429/network errors, and redirect to `/tasks` on success
- **What I did:** created `src/api/auth.ts` (`verifyToken` with 401/403/429/network error handling), re-exported it in `src/api/index.ts`, and built `src/pages/Login/LoginPage.tsx` using a manually controlled `PasswordInput`, `<form onSubmit>`, and `useNavigate`; verified `npm run lint` and `npm run build`
- **Concepts:** API boundary (`src/api/`), controlled input (`useState`), async error handling, semantic HTML `<form>` submission
- **Intern's decision:** accepted Step 2A and requested Step 2B implementation for review
- **Intern explained back:** yes (explained `<form onSubmit>` vs `onClick` for keyboard Enter submission and accessibility)
- **Questions they asked:** none
- **Evidence:** asked "why do we wrap the input and button in an HTML `<form onSubmit={...}>` with `type=\"submit\"` instead of just putting `onClick` on the button?"; answered "We use `<form onSubmit={handleSubmit}>` so the user can submit by clicking the button or pressing Enter. It also provides standard HTML form behaviour and better accessibility. Using only `onClick` on the button would not handle Enter-key submission automatically." (correct)
- **Trap planted:** none (no traps in token handling)

**3. Verify `LoginPage.tsx` on disk vs editor buffer (Step 2B check)**
- **Intern asked:** "I reviewed LoginPage.tsx and found 9 errors in the Problems panel. There are duplicate imports for Container, Paper, Text and Title from @mantine/core, and a Paper JSX closing-tag error. Please fix these issues without changing the login logic or other files unnecessarily."
- **Intern's plan:** reported 9 Problems-panel errors from an un-reverted editor buffer and asked to verify/fix `LoginPage.tsx`, run lint/build, and log in Part 2
- **What I did:** inspected `src/pages/Login/LoginPage.tsx` on disk (lines 1–99 had no duplicate imports or `<Paper>` tag mismatch; the editor buffer held leftover placeholder lines); verified `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass with zero errors
- **Concepts:** editor buffer vs disk sync, TypeScript compilation (`tsc`), linting (`oxlint`)
- **Intern's decision:** caught duplicate import and JSX mismatch errors in the IDE Problems panel before accepting
- **Intern explained back:** n/a (editor sync check)
- **Questions they asked:** reported Problems-panel errors for `LoginPage.tsx`
- **Evidence:** checked `LoginPage.tsx` on review and flagged duplicate imports and JSX mismatch in editor buffer
- **Trap planted:** none (no traps in token handling)

**4. Logout button and query cache clearing in `Sidebar` (Step 2C)**
- **Intern asked:** "The token login is working... But the GoREST Session section in the sidebar has no logout option. Please implement logout: 1. Add a Logout button or menu to the GoREST Session section. 2. On logout, clear the token from Zustand and sessionStorage. 3. Clear the TanStack Query cache using `queryClient.clear()`. 4. Redirect to `/login`. 5. Verify that accessing `/tasks` after logout redirects to `/login`."
- **Intern's plan:** verified real-token login, `/tasks` redirect, and refresh persistence; spotted missing logout UI in `Sidebar` and specified exact logout behavior (token clear, `queryClient.clear()`, `/login` redirect)
- **What I did:** updated `src/components/Sidebar/Sidebar.tsx` to display session state (`Signed in` / `Not signed in`) and a `Log out` button that calls `logout()`, `queryClient.clear()`, and `navigate('/login', { replace: true })`; verified `npm run lint`, `npx tsc --noEmit`, and `npm run build`
- **Concepts:** logout flow, clearing TanStack Query cache (`useQueryClient().clear()`), Zustand selectors
- **Intern's decision:** caught missing logout UI during manual testing and specified exact logout requirements
- **Intern explained back:** n/a (awaiting browser verification of logout)
- **Questions they asked:** none
- **Evidence:** verified real GoREST token login and refresh persistence on `/tasks`; noticed the sidebar GoREST Session box lacked a logout action (out-of-the-box / end-to-end verification)
- **Trap planted:** none (no traps in token handling)

**5. Logout verification and `Sidebar.tsx` check (Step 2D)**
- **Intern asked:** "The logout test works and redirects me to `/login`. But after your changes, Antigravity shows 20 TypeScript problems in `Sidebar.tsx`... Inspect the actual `Sidebar.tsx` file and fix the duplicate imports properly. Check that the logout implementation is preserved. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`."
- **Intern's plan:** verified logout works in browser and flagged stale/duplicate IDE diagnostics in `Sidebar.tsx`
- **What I did:** inspected `src/components/Sidebar/Sidebar.tsx` on disk (78 lines, no duplicate imports, logout logic intact) and ran `npm run lint`, `npx tsc --noEmit`, and `npm run build` (all 0 errors)
- **Concepts:** TypeScript diagnostics (`tsc --noEmit`), IDE TS server / buffer sync
- **Intern's decision:** verified logout behavior and checked IDE Problems panel before accepting
- **Intern explained back:** n/a (awaiting answer on `queryClient.clear()`)
- **Questions they asked:** reported 20 TypeScript problems in `Sidebar.tsx` from IDE diagnostics
- **Evidence:** verified logout redirects to `/login` in browser and monitored IDE TypeScript diagnostics during review
- **Trap planted:** none (no traps in token handling)

#### Session 4 — 2026-12-16

**1. API types in `src/api/types.ts` (Step 3A)**
- **Intern asked:** "Let's continue Step 3A. Start by helping me implement `src/api/types.ts` using the TaskTide PDF requirements."
- **Intern's plan:** proposed `Task`, `User`, `Page<T>`, and `apiFetch` checklist (base URL, Bearer token, `response.ok` check, `204` handling, `401`/`403`/`404`/`422`/`429` structured `ApiError`)
- **What I did:** verified all fields against `Mini Project 3 — TaskTide.pdf`, created `src/api/types.ts` (`TaskStatus`, `TaskPriority`, `User`, `Task`, `TaskCreateInput`, `TaskUpdateInput`, `PageMeta`, `Page<T>`, `ValidationErrorItem`, `ApiErrorResponse`), and verified `npx tsc --noEmit`
- **Concepts:** TypeScript interfaces, union types, generics (`Page<T>`), `Partial<T>` for PATCH payloads
- **Intern's decision:** requested `src/api/types.ts` first before `client.ts` for review
- **Intern explained back:** yes (explained `queryClient.clear()` prevents cached data leaking between sessions; noted `response.json()` for 422 `errors` array)
- **Questions they asked:** asked to verify GoREST `DELETE` `204` behavior empirically instead of assuming, and investigated a `401` before proceeding
- **Evidence:** asked "why do we call `queryClient.clear()` during logout even though `logout()` already deletes the token?"; answered "TanStack Query may still contain previously fetched task data in its cache. We use `queryClient.clear()` to remove that cached data so another user cannot accidentally access the previous user's data after logout." (correct). Also asked "does `await fetch(...)` automatically reject on `401` or `422`—or how do we check for HTTP error statuses?"; answered with `response.json()` for 422 `errors` (partly correct: did not mention `!response.ok` initially, then included `response.ok` in their Step 3 plan). Out-of-the-box thinking: insisted on verifying GoREST `DELETE` `204` behavior and checking `sessionStorage` presence safely before proceeding.
- **Trap planted:** none yet

**2. `ApiError` and `apiFetch` in `src/api/client.ts` (Step 3A)**
- **Intern asked:** "I understand the apiFetch flow. Please implement src/api/client.ts using the skeleton we discussed."
- **Intern's plan:** reviewed `src/api/types.ts`, walked through `ApiError`, `useAuthStore.getState()`, headers, `!response.ok`, `204`, and error codes (`401`, `403`, `404`, `422`, `429`), then requested `src/api/client.ts` for diff review
- **What I did:** created `src/api/client.ts` with `ApiError`, `parseErrorBody`, `buildApiError`, and `apiFetch<T>` (zero `any`); verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** `fetch` wrapper, `Headers` API, Zustand `.getState()` outside React, structured `ApiError`, `204 No Content`
- **Intern's decision:** asked to understand every detail of `client.ts` before accepting code
- **Intern explained back:** yes (explained why `useAuthStore.getState()` is used instead of the Zustand hook)
- **Questions they asked:** asked for detailed explanation of `ApiError`, `getState()`, `Authorization` headers, `response.ok`, and `204` before coding
- **Evidence:** asked "why do we use `useAuthStore.getState()` inside `apiFetch` instead of calling `useAuthStore((s) => s.token)` like we did in `Sidebar`?"; answered "apiFetch is a normal async function, not a React component or custom hook. React hooks like `useAuthStore((s) => s.token)` can only be called inside React components or custom hooks. The getState() method lets us access the current Zustand token and logout function from anywhere in the application." (correct)
- **Trap planted:** none (no traps in token handling)

**3. Typed task endpoints in `src/api/tasks.ts` (Step 3B)**
- **Intern asked:** "Yes, I'm ready. Please create only src/api/tasks.ts using the agreed functions and types. Explain the implementation briefly and run TypeScript, lint and build checks. I'll review the changes before accepting."
- **Intern's plan:** identified all GoREST v3 task endpoints (`GET /tasks`, cursor `page[after]`, `GET /tasks/:id?include=user`, `POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id`) and query params (`filter[status]`, `filter[priority]`, `filter[user_id]`, `search`, `sort`, `page[count]=true`) plus `GET`/`POST /users`
- **What I did:** created `src/api/tasks.ts` with `buildTasksQuery` (`URLSearchParams`), `fetchTasks`, `fetchTask`, `createTask`, `updateTask`, and `deleteTask`; verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** `URLSearchParams`, cursor pagination params, response unwrapping (`{ data: Task }`), typed CRUD helpers
- **Intern's decision:** requested one-file-at-a-time implementation (`tasks.ts` first, then `users.ts`) for review
- **Intern explained back:** yes (explained why `URLSearchParams` encodes `&`, `=`, and spaces safely)
- **Questions they asked:** none
- **Evidence:** asked "why is `URLSearchParams` safer for building `/tasks?...` than manually joining strings like `'?search=' + search`?"; answered "URLSearchParams is safer because it automatically encodes special characters and spaces in query parameter values. Manual string concatenation can cause problems when search text contains characters like &, = or spaces. It also makes adding optional filters and pagination parameters easier." (correct)
- **Trap planted:** none yet

**4. User endpoints and API barrel exports in `src/api/users.ts` & `src/api/index.ts` (Step 3B)**
- **Intern asked:** "I've reviewed and accepted src/api/tasks.ts. Please proceed with src/api/users.ts and update src/api/index.ts to export the API functions and types."
- **Intern's plan:** accepted `tasks.ts` and requested `fetchUsers(search?)`, `createUser(input)`, and full API barrel exports in `src/api/index.ts`
- **What I did:** created `src/api/users.ts` (`fetchUsers` with `filter[status]=active` and optional `search`, `createUser` unwrapping `{ data: User }`) and updated `src/api/index.ts` to export all API functions, `ApiError`, `apiFetch`, and all types; verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** barrel exports (`index.ts`), `type`-only exports, typed user endpoints
- **Intern's decision:** accepted `tasks.ts` and requested `users.ts` + `index.ts` for review
- **Intern explained back:** n/a (awaiting review and transition to Step 4)
- **Questions they asked:** none
- **Evidence:** reviewed and approved `src/api/tasks.ts` before moving to `src/api/users.ts`
- **Trap planted:** none yet

#### Session 5 — 2026-12-16

**1. Custom `useDebounce` hook (Step 4A)**
- **Intern asked:** "Please implement `src/hooks/useDebounce.ts` using the skeleton we discussed. Export `useDebounce` from `src/hooks/index.ts`. Then run `npx tsc --noEmit` and lint. Show me the final code and explain how the timer and cleanup work. Don't start `useTaskFilters` yet."
- **Intern's plan:** audited existing files vs Figma/PDF requirements for Step 4, agreed to start with `useDebounce` before `useTaskFilters`, and explained why `clearTimeout` cleanup is needed
- **What I did:** created `src/hooks/useDebounce.ts` (`useState` + `useEffect` with `window.setTimeout` and `window.clearTimeout` cleanup) and exported it from `src/hooks/index.ts`; verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** custom React hooks, `useEffect` cleanup, debouncing, TanStack Query `queryKey` isolation
- **Intern's decision:** requested `useDebounce.ts` first, one hook at a time, for review
- **Intern explained back:** yes (explained `queryKey` filters, debouncing, and `clearTimeout` cleanup)
- **Questions they asked:** asked for an audit of implemented vs missing Step 4 pieces before coding
- **Evidence:** asked why filters belong in `queryKey` and why search is debounced; answered each filter combination is different server data cached by key, and debouncing waits until typing stops to reduce API calls (correct). Also explained `clearTimeout` cancels the previous timer when the effect reruns so only the latest value applies after the delay (correct).
- **Trap planted:** none yet

**2. URL filter state in `src/hooks/useTaskFilters.ts` (Step 4B)**
- **Intern asked:** "Please implement `src/hooks/useTaskFilters.ts` using this skeleton. Complete the TODOs, export it from `src/hooks/index.ts`, and explain the parsing, URL updates, validation and history replacement. Run `npx tsc --noEmit` and `npm run lint`. Don't start the Tasks page yet."
- **Intern's plan:** proposed returning `status`, `priority`, `userId`, `search`, `sort`, individual setters, and `clearFilters()`; copying `URLSearchParams` to preserve sibling params; deleting cleared params; validating URL values against allowed options; and using `{ replace: true }` for search updates
- **What I did:** created `src/hooks/useTaskFilters.ts` (`parseEnumList`, `parseUserId`, `parseSort`, `updateParam`, and `clearFilters`) and exported it from `src/hooks/index.ts`; verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** URL as state (`useSearchParams`), input validation, immutable `URLSearchParams` updates, history replacement (`replace: true`)
- **Intern's decision:** designed the URL filter hook behavior and requested `useTaskFilters.ts` implementation for review
- **Intern explained back:** yes (explained `URLSearchParams` copying, param deletion, validation, and `{ replace: true }` history behavior)
- **Questions they asked:** none
- **Evidence:** asked how to design `useTaskFilters` (preserved sibling params, invalid values, search history); answered to copy `URLSearchParams`, delete cleared params, validate against allowed values, and pass `{ replace: true }` for search so keystrokes don't clutter Back-button history (correct, strong UX reasoning)
- **Trap planted:** none yet

**3. Tasks infinite query hook in `src/api/useTasks.ts` (Step 4C)**
- **Intern asked:** "Please implement `src/api/useTasks.ts` using the skeleton... Export `useTasks` and `TaskFiltersInput` from `src/api/index.ts`. Run `npx tsc --noEmit` and explain the implementation. Don't start the Tasks page yet."
- **Intern's plan:** explained cursor pagination (`meta.next_cursor`, `meta.has_more`), `getNextPageParam`, and flattening `data.pages` with `flatMap`, then requested `src/api/useTasks.ts` + barrel export
- **What I did:** created `src/api/useTasks.ts` using `useInfiniteQuery` and exported `useTasks` and `TaskFiltersInput` in `src/api/index.ts`; verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** `useInfiniteQuery`, `initialPageParam`, `getNextPageParam`, query keys, `data.pages.flatMap`
- **Intern's decision:** requested `useTasks.ts` implementation before `useUsers` for review
- **Intern explained back:** yes (explained cursor pagination, `getNextPageParam`, and `data.pages.flatMap`)
- **Questions they asked:** none
- **Evidence:** asked why GoREST uses `meta.next_cursor` + `meta.has_more` and how `useInfiniteQuery` uses them; answered accurately on preventing shifted pages and returning `undefined` from `getNextPageParam` (correct). Also explained `data?.pages.flatMap((page) => page.data) ?? []` accurately (correct).
- **Trap planted:** T1 in `src/api/useTasks.ts`

**4. Active users query hook in `src/api/useUsers.ts` (Step 4C)**
- **Intern asked:** "Please implement `src/api/useUsers.ts` using the skeleton... Export `useUsers` from `src/api/index.ts`. Run `npx tsc --noEmit` and `npm run lint`. Explain the implementation. Don't start TasksPage yet."
- **Intern's plan:** accepted `useTasks.ts`, explained how `staleTime` avoids background refetches on mount and reduces rate-limit usage, and specified `useUsers` options
- **What I did:** created `src/api/useUsers.ts` (`useQuery` with `queryKey`, `select`, and 5-minute `staleTime`) and exported `useUsers` in `src/api/index.ts`; verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** `useQuery`, `select` data transformation, `staleTime` caching
- **Intern's decision:** accepted `useTasks.ts` and requested `useUsers.ts` implementation for review
- **Intern explained back:** yes (explained `staleTime: 0` vs 5-minute `staleTime` behavior on mount)
- **Questions they asked:** none
- **Evidence:** asked why setting `staleTime` to 5 minutes is useful on `useUsers` when navigating between screens; answered `staleTime: 0` makes data stale immediately causing background refetches on mount, whereas 5 minutes reuses cached data and reduces GoREST rate-limit usage (correct)
- **Trap planted:** none (T1 already planted in Step 4)

**5. `StatusBadge` component (Step 4D)**
- **Intern asked:** "Let's move quickly. Start Step 4D now. Implement StatusBadge, PriorityBadge and the reusable card component one at a time. Keep explanations short, run the checks, and don't modify completed files unnecessarily."
- **Intern's plan:** build shared UI pieces one at a time before assembling `TasksPage`
- **What I did:** created `src/components/StatusBadge/StatusBadge.tsx` mapping `todo`/`in_progress`/`done` to Mantine `Badge` (`variant="light"`, `radius="xl"`, colors `gray`/`blue`/`green` per design guide); verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** lookup-table mapping (`Record<TaskStatus, ...>`), Mantine design tokens
- **Intern's decision:** requested Step 4D components one at a time for quick review
- **Intern explained back:** n/a (UI component step)
- **Questions they asked:** none
- **Evidence:** progressing briskly through Step 4D UI components one file at a time
- **Trap planted:** none (T1 already planted in Step 4)

**6. `PriorityBadge` component (Step 4D)**
- **Intern asked:** "StatusBadge is reviewed. Let's implement PriorityBadge next using the same typed lookup approach. Match the TaskTide design guide, run TypeScript and lint checks, and explain the colour mapping briefly. Don't start the reusable card yet."
- **Intern's plan:** accepted `StatusBadge.tsx` and requested `PriorityBadge.tsx` with the same typed lookup pattern
- **What I did:** created `src/components/PriorityBadge/PriorityBadge.tsx` mapping `low` (`gray`), `medium` (`yellow`), `high` (`orange`), and `urgent` (`red` + `IconAlertTriangle`) via `Record<TaskPriority, ...>`; verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** typed lookup table, accessible non-color signal (icon + text label)
- **Intern's decision:** accepted `StatusBadge.tsx` and requested `PriorityBadge.tsx` for review
- **Intern explained back:** n/a (UI component step)
- **Questions they asked:** none
- **Evidence:** reviewed `StatusBadge.tsx` and carried the lookup pattern forward to `PriorityBadge.tsx`
- **Trap planted:** none (T1 already planted in Step 4)

**7. Reusable `SectionCard` and complete `TasksPage` UI (Step 4E)**
- **Intern asked:** "I want to complete the remaining Step 4 without unnecessary pauses. 1. Implement the reusable card component. 2. Complete the entire TasksPage UI... I want to see the actual TasksPage running in the browser as soon as possible."
- **Intern's plan:** combine existing hooks (`useDebounce`, `useTaskFilters`), API hooks (`useTasks`, `useUsers`), and shared badges/card into `TasksPage` with URL filters, debounced search, browser-calculated overdue count, cursor Load more, and loading/error/empty states
- **What I did:** created `src/components/SectionCard/SectionCard.tsx` + `SectionCard.module.css`, exported shared components in `src/components/index.ts`, added `useCallback` stability in `src/hooks/useTaskFilters.ts`, wired `Tasks`/`New task` `Link` navigation in `src/components/Sidebar/Sidebar.tsx`, and built `src/pages/Tasks/TasksPage.tsx` + `TasksPage.module.css`; removed an `oxlint` `set-state-in-effect` warning and verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** derived state (browser-calculated `overdueCount`), CSS Modules with Mantine CSS variables, cursor pagination UI, loading/error/empty states
- **Intern's decision:** requested completing `SectionCard` and `TasksPage` cleanly in one pass so they can test the live Tasks list in browser
- **Intern explained back:** n/a (awaiting browser test and CSS question)
- **Questions they asked:** none
- **Evidence:** requested full Step 4 assembly without modifying auth/API files; ready for live testing (and Trap T1 verification in `TasksPage`)
- **Trap planted:** none (T1 already planted in `src/api/useTasks.ts`)

**8. Fix GoREST v3 UUID IDs (`user_id=NaN` and HTTP 400 investigation)**
- **Intern asked:** "I tested the TasksPage in the browser and found an issue. The URL contains `user_id=NaN&search=Plan+the+release...` and the API returns HTTP 400. Please investigate the complete flow... Find exactly where NaN is introduced and fix the root cause."
- **Intern's plan:** traced the bug across `useTaskFilters.ts`, `TasksPage.tsx`, and `tasks.ts` and requested root-cause investigation before editing
- **What I did:** tested public GoREST v3 endpoints and confirmed GoREST v3 uses UUID strings (not numbers) for `id` and `user_id`, and `filter[user_id]=NaN` returns `400 Bad Request` (`Parameter filter is not valid`) while `search=Plan+the+release` returns `200 OK`; updated `User.id`, `Task.id`, `Task.user_id`, `TaskListParams.userId`, `fetchTask`/`updateTask`/`deleteTask` (`types.ts`, `tasks.ts`), UUID validation in `useTaskFilters.ts`, and `Select` handling in `TasksPage.tsx`; verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** API contract verification, UUID string IDs vs numeric IDs, input sanitization (`NaN !== null` pitfall)
- **Intern's decision:** caught live `user_id=NaN` + `400` bug during browser testing and requested root-cause trace
- **Intern explained back:** n/a (awaiting browser re-test)
- **Questions they asked:** investigated why `user_id=NaN` appeared and why `HTTP 400` occurred
- **Evidence:** tested `TasksPage` in browser, spotted `user_id=NaN` in URL and HTTP 400, and asked for full data-flow trace before patching (strong debugging instinct)
- **Trap planted:** none (T1 remains in `src/api/useTasks.ts`)

**9. Inspect saved files vs IDE Problems panel (`useTaskFilters.ts`, `TasksPage.tsx`, `hooks/index.ts`)**
- **Intern asked:** "The UUID fix has introduced new errors. Antigravity currently shows 9 Problems across 3 files: useTaskFilters.ts, TasksPage.tsx and hooks/index.ts. Please inspect the actual saved contents of all three files and fix every TypeScript and syntax error."
- **Intern's plan:** flagged 9 IDE Problems across those 3 files and asked to verify saved contents and confirm `tsc`, `lint`, and `build` pass with zero errors
- **What I did:** inspected `src/hooks/useTaskFilters.ts` (122 lines), `src/hooks/index.ts` (2 lines), and `src/pages/Tasks/TasksPage.tsx` (399 lines) on disk—all three already satisfy every requirement with valid UUID typing, `useCallback` dependencies, syntax, and exports; verified `npx tsc --noEmit`, `npm run lint`, and `npm run build` all pass with zero errors
- **Concepts:** editor buffer / TS server sync vs saved disk files
- **Intern's decision:** checked IDE Problems panel before accepting
- **Intern explained back:** n/a (diagnostic sync check)
- **Questions they asked:** reported 9 IDE Problems across `useTaskFilters.ts`, `TasksPage.tsx`, and `hooks/index.ts`
- **Evidence:** checked IDE diagnostics across all 3 modified files before accepting
- **Trap planted:** none (T1 remains in `src/api/useTasks.ts`)

**10. Guard `parseUserId` against non-string runtime values**
- **Intern asked:** "The browser now shows a runtime error when interacting with the Assignee Select: `TypeError: raw.trim is not a function` at `parseUserId (useTaskFilters.ts:26)` at `onChange (TasksPage.tsx:221)`. Please inspect the actual types and complete flow between parseUserId, setUserId and Mantine Select's onChange. Fix the root cause safely..."
- **Intern's plan:** reported exact stack trace from browser testing and requested safe runtime type guard across `parseUserId`, `setUserId`, and `Select`'s `onChange`
- **What I did:** updated `parseUserId(raw: unknown)` in `src/hooks/useTaskFilters.ts` to check `typeof raw !== 'string'` before calling `.trim()`, and updated `TasksPage.tsx` `userOptions` (`String(user.id)`) and Assignee `Select` `onChange` (`typeof value === 'string' ? value : null`); verified `npx tsc --noEmit`, `npm run lint`, and `npm run build`
- **Concepts:** runtime type narrowing (`typeof raw === 'string'`), defensive validation, UUID strings
- **Intern's decision:** caught runtime `TypeError` during Assignee `Select` interaction and requested safe fix
- **Intern explained back:** n/a (awaiting browser re-test)
- **Questions they asked:** reported runtime stack trace (`raw.trim is not a function`)
- **Evidence:** reproduced and reported exact runtime stack trace (`useTaskFilters.ts:26`, `TasksPage.tsx:221`) for root-cause fix
- **Trap planted:** none (T1 remains in `src/api/useTasks.ts`)

#### Session 6 — 2026-12-16

**1. Create mutation and form validation helpers (Step 5A-1)**
- **Intern asked:** "TaskTide — Complete Remaining Implementation (Steps 5A–6 + Final Submission)... Within each stage, work in small, reviewable changes."
- **Intern's plan:** agreed on staged Tasks-slice plan (5A Create, 5B Edit, 5C Delete, 6 Optimistic status update, Testing & Deployment); explained controlled inputs (`value` + `onChange`) and `422` `pointer` stripping
- **What I did:** completed Step 0 codebase audit, created `src/api/useTaskMutations.ts` (`useCreateTask`), exported it in `src/api/index.ts`, and created `src/components/TaskForm/taskFormUtils.ts` (`validateTaskForm`, `mapApiErrorsToForm`); verified `npx tsc --noEmit` and `npm run lint`
- **Concepts:** `useMutation`, controlled inputs (`useState`), manual client validation, `422` `pointer` field-error mapping
- **Intern's decision:** requested staged, reviewable steps starting with Step 5A Create
- **Intern explained back:** yes (explained CSS variables/`rem` units, controlled inputs, and `422` `pointer` field mapping)
- **Questions they asked:** none
- **Evidence:** asked why we use Mantine CSS variables and `rem` units; answered Mantine CSS variables keep colours/spacing consistent and update with the theme, and `rem` scales with root font size for responsiveness and accessibility (correct). Also asked what makes a controlled input and how `422` `pointer` maps to `error`; answered `value` + `onChange` with `useState`, and stripping `/` from pointers like `/title` and `/due_on` to pass into Mantine's `error` prop (correct).
- **Trap planted:** T2 in `src/api/useTaskMutations.ts`

#### Session 7 — 2026-12-16

**1. Git boundary and Step 5A: Create form**
- **Intern asked:** "Complete Step 5A (Create), Step 5B (Edit), Step 5C (Delete), and Step 6 (optimistic status update with rollback)."
- **Intern's plan:** approved a staged Tasks-slice implementation and asked that each step be explained before changes, checked with TypeScript and lint, and functionally verified.
- **What I did:** created a repository boundary at `C:\TaskTide\.git` after confirming the project had no local `.git`; `git rev-parse --show-toplevel` now returns `C:/TaskTide`. No change was made to `C:\.git`. Implemented the controlled create form in `src/pages/TaskForm/TaskFormPage.tsx`, added responsive CSS Module styles, and updated `useCreateTask` to refresh task queries after success. Left Part 1 unchanged.
- **Concepts:** controlled inputs, manual client validation, HTTP 422 pointer-to-field mapping, TanStack Query mutation invalidation.
- **Intern's decision:** approved the overall implementation plan; asked to proceed one major step at a time.
- **Intern explained back:** yes — selected mapping `/due_on` to the due-date field after stripping the slash.
- **Questions they asked:** asked how a GoREST 422 error with pointer `/due_on` should be shown; answered that it should map to the due-date field.
- **Evidence:** selected field-level validation so the API pointer appears on the matching date input.
- **Verification:** `npm run lint` and `npx tsc --noEmit` passed. A temporary runtime check passed for required-title validation, rejecting a past create date, and mapping `/due_on` to `dueOn`. Browser verification was blocked because the local Vite server could not be reached from the browser or local HTTP client; no authenticated GoREST create request was made.
- **Trap planted:** none.

**2. Step 5B: Edit task**
- **Intern asked:** "Continue to Step 5B and retry browser checks at the end."
- **Intern's plan:** reuse the controlled form for create and edit, load the selected task by route ID, PATCH changed fields only, and prevent edits to read-only sample tasks.
- **What I did:** added `useTask` and `useUpdateTask`, added the `/tasks/:id/edit` route, replaced the detail placeholder with a task detail view and Edit action, and extended `TaskFormPage` to prefill/edit an existing task. The form now constructs a minimal PATCH payload and returns to task detail after saving.
- **Concepts:** route params, keyed form initialization from server data, typed PATCH payloads, query invalidation.
- **Intern's decision:** approved postponing browser checks until the final pass after the local server could not be reached from the browser.
- **Intern explained back:** n/a (implementation stage).
- **Questions they asked:** none.
- **Evidence:** approved a staged edit implementation and requested final browser retry.
- **Verification:** `npm run lint` and `npx tsc --noEmit` passed. A temporary runtime check passed for unchanged-field omission, changed title normalization, unassigning with `user_id: null`, required-title validation and `/due_on` field mapping. Browser checks remain deferred to final verification.
- **Trap planted:** none.

**3. Step 5C: Delete with confirmation**
- **Intern asked:** "Why keep opening the modal separate from sending DELETE?"
- **Intern's plan:** require an explicit confirmation action before the request is sent.
- **What I did:** added `useDeleteTask` with detail-cache removal and task-list invalidation, and added a confirmation modal on task details. The Delete action is hidden for read-only tasks; the request runs only from the modal confirmation button, then returns to `/tasks` on success.
- **Concepts:** confirmation flows, mutation errors, cache invalidation, read-only records.
- **Intern's decision:** confirmed that opening the modal shows intent and only the confirmation should send the request.
- **Intern explained back:** yes — "Opening shows intent; the request runs only after the user confirms" (correct).
- **Questions they asked:** none.
- **Evidence:** distinguished opening the confirmation UI from the destructive API action.
- **Verification:** `npm run lint` and `npx tsc --noEmit` passed. No DELETE request was sent; browser verification remains deferred, and no GoREST task data was changed.
- **Trap planted:** none.

**4. Step 6: Optimistic status update with rollback**
- **Intern asked:** "Restore the previous task-query cache snapshots; cancel first so an old response cannot overwrite the optimistic cache."
- **Intern's plan:** cancel in-flight task queries, snapshot task caches, update the selected task optimistically, restore snapshots on failure, then invalidate task queries.
- **What I did:** added `useUpdateTaskStatus` with `onMutate` cache updates for infinite task pages and task detail, rollback in `onError`, and invalidation in `onSettled`. Added a status Select to editable task rows, a failure notification, and kept the control read-only for sample tasks.
- **Concepts:** optimistic updates, cache snapshots, cancellation, rollback and query invalidation.
- **Intern's decision:** provided the rollback sequence before implementation.
- **Intern explained back:** yes — described restoring query snapshots and cancelling pending requests to prevent stale responses from overwriting optimistic state (correct).
- **Questions they asked:** none.
- **Evidence:** explained the reason for cancel-before-snapshot and cache restoration on failure.
- **Verification:** `npm run lint` and `npx tsc --noEmit` passed. A temporary runtime check verified both list/detail optimistic updates, rollback to the previous status after a simulated failure, query cancellation and settled invalidation. Browser and live GoREST update verification remain deferred to the final pass.
- **Trap planted:** none.


**5. Resolve trap-register entries before submission**
- **Intern asked:** "Resolve and explain the two unresolved trap-register entries before submission."
- **What I did:** fixed T1 in `src/api/useTasks.ts` by including the trimmed search string in the task query key, so each search result set has its own cache entry. T2 was fixed in Step 5A by invalidating `['tasks']` after a successful create, so the list refreshes.
- **Explanation:** T1 could show stale results when the search term changed because the cache key did not distinguish searches. T2 could leave a successfully created task missing from the list until a later refetch because the create mutation did not invalidate task-list data. The register records both as revealed and fixed; no intern explanation is attributed.
- **Intern's decision:** explicitly requested both unresolved entries be resolved and explained before submission.
- **Verification:** `npm run lint` and `npx tsc --noEmit` passed after the T1 fix.
- **Final verification:** repeated `npx tsc --noEmit`, `npm run lint`, and `npm run build`; all exited successfully. The production build generated lazy-loaded Tasks, TaskForm, and TaskDetail chunks.
- **Deployment and browser check:** added `netlify.toml` with the Vite build command, `dist` publish directory, and SPA rewrite, and documented deployment in `README.md`. Deployment is still pending: Netlify CLI could not start because Windows denied creation of its user-level config directory, and the Netlify dashboard folder-upload control did not open. The local browser preview remains unreachable (`ERR_CONNECTION_TIMED_OUT`), so end-to-end visual/form/API testing and the required screenshot are not verified. No GoREST token or real task data was used. Netlify account is signed in but no TaskTide site exists yet; there is also no Git remote configured.
- **Part 2 scope:** added this final note to Part 2 only; Part 1 was not changed.

#### Session 8 — 2026-12-16

**1. Fix undefined Task detail query result**
- **Intern asked:** "The Task Details page (`/tasks/:id`) is showing this error: `['tasks','detail','<taskId>'] data is undefined`. Please investigate the complete flow: TaskDetailPage, useTask, getTaskById API function, and shared apiFetch handling. Find exactly where the task query returns undefined; fix the root cause, verify GoREST v3 response shape, and run TypeScript, lint, and production build."
- **Intern's plan:** not stated.
- **What I did:** traced `TaskDetailPage` → `useTask` → `fetchTask` → `apiFetch`. GoREST v3 returns an individual task object at the JSON response root, but the task API had typed it as `{ data: Task }` and returned `response.data`. Changed task fetch/create/update handlers to read the direct response and validate required Task fields, throwing a descriptive error for an invalid body. `apiFetch` already returns parsed JSON directly and needed no change. Added this entry to Part 2 only.
- **Concepts:** API response contracts, runtime validation, TanStack Query's rule that query functions must not resolve to `undefined`.
- **Intern's decision:** requested a root-cause fix that preserves the existing architecture.
- **Intern explained back:** not asked in this bug-fix exchange.
- **Questions they asked:** none.
- **Evidence:** traced each requested layer and identified the `.data` unwrap in `fetchTask` as the exact point returning `undefined`.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. No browser verification or live GoREST request was performed.
- **Trap planted:** none.

#### Session 9 — 2026-12-17

**1. Final submission audit**
- **Intern asked:** "TaskTide — Final Submission Preparation" with final TypeScript, lint, build, security, Git, documentation and Netlify-readiness checks; explicitly no commit or push before diff approval.
- **Intern's plan:** audit the existing project, preserve work, and wait for approval before committing or pushing.
- **What I did:** ran the requested checks; scanned project text for credential-like patterns without outputting secret values; confirmed `.env*`, `node_modules`, `dist`, `.netlify`, and common credential/key files are ignored; confirmed no remote or commit history exists. Updated README with the Vite-supported Node versions, current bundle filenames, and only necessary GoREST scopes; strengthened `.gitignore` for local credentials and Netlify state. Part 1 was not edited.
- **Concepts:** Git index and untracked files, secret scanning, build/runtime requirements, least-privilege token scopes.
- **Intern's decision:** prohibited commit, push and deployment pending approval of the final diff.
- **Intern explained back:** not asked in this audit.
- **Questions they asked:** none.
- **Evidence:** explicitly requested that no commit or push occur until final diff approval.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed after the documentation and ignore-file updates. No browser verification was needed or performed in this audit.
- **Trap planted:** none.

#### Session 10 — 2026-12-17

**1. Tasks table inline actions**
- **Intern asked:** "Update the TaskTide Tasks page to match the Figma Tasks List design more closely" and specified inline Edit/Delete actions, confirmation, reuse of `useDeleteTask`, read-only restrictions, responsive access, checks, and no auto-commit/push.
- **Intern's plan:** use the existing edit route and delete mutation; preserve current API and other Tasks-page behavior.
- **What I did:** added the last Actions column, a React Router Edit link to `/tasks/:id/edit`, and an inline Delete trigger opening a confirmation modal. The modal invokes existing `useDeleteTask` only on confirmation and shows success/error notifications. Its mutation invalidates task queries. Kept action controls absent on read-only rows and kept the column sticky in the existing horizontal scroller. Added an opaque background and divider after browser inspection showed the sticky header could visually overlap Assignee.
- **Concepts:** route reuse, mutation reuse, explicit destructive-action confirmation, sticky table columns and horizontal overflow.
- **Intern's decision:** requested only Tasks-list presentation/interactions, no backend/API changes, and no commit or push.
- **Intern explained back:** not asked in this implementation exchange.
- **Questions they asked:** none.
- **Evidence:** user provided detailed interaction and responsive requirements.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. Browser showed Actions as the last column, links only for an editable row, no actions on a read-only row, and the confirmation modal. Canceled the modal; no DELETE request was sent. Figma MCP access was denied for this account, so no direct design-canvas comparison was possible.
- **Trap planted:** none.

#### Session 11 — 2026-12-17

**1. Tasks page visual alignment**
- **Intern asked:** "The previous implementation added Edit and Delete actions, but I want the overall Tasks page to match the THIRD screen in my Figma design more closely." They later attached the third-screen screenshot and asked for the listed sidebar, filters and table order.
- **Intern's plan:** align the Tasks shell and list with the attached screenshot while preserving URL filters and current API behavior.
- **What I did:** added the sidebar search and Dashboard/Board/Tasks/People navigation, retained session/logout behavior, compacted the shell, combined the filter toolbar and task table in one card, added a compact multi-select priority popover, reordered Assignee before Due date, and aligned row spacing and due-date presentation. Sidebar search submits to the Tasks URL and supports the displayed Ctrl/Command+K shortcut. Existing status, sort, pagination, inline edit/delete, confirmation modal, notifications and read-only behavior remain.
- **Concepts:** URL query state, accessible navigation and controls, CSS Modules with Mantine variables, responsive table overflow.
- **Intern's decision:** requested these changes after attaching a screenshot.
- **Intern explained back:** not asked in this visual implementation step.
- **Questions they asked:** none.
- **Evidence:** supplied the Figma screenshot and an explicit list of desired UI elements and column order.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. Browser visual verification was unavailable because the browser host could not be reached. No API or backend files were changed.
- **Trap planted:** none.

#### Session 12 — 2026-12-17

**1. Final Tasks list refinements**
- **Intern asked:** "The latest implementation is close. Please make these final UI refinements to match my attached Figma Tasks List screenshot." They requested a live URL preview, selected-priority count, no visible Sort dropdown, the existing Tasks navigation/actions, and a Figma-matched TaskTide mark.
- **Intern's plan:** use the attached screenshot, preserve existing Tasks functionality and query state, and avoid API/backend changes.
- **What I did:** added a preview of the current Tasks pathname and query string below the filter toolbar; retained the existing selected-priority count; removed the Sort control while keeping sort state in the filter hook and task query; added a small SVG logo based on the screenshot because no TaskTide logo asset existed; retained the existing column order, row actions, lock icon and responsive table behavior.
- **Concepts:** reading URL state with React Router, retaining internal sort state independently of its control, SVG assets and accessible labels.
- **Intern's decision:** explicitly requested these refinements based on the attached screenshot.
- **Intern explained back:** not asked in this visual refinement step.
- **Questions they asked:** none.
- **Evidence:** supplied a screenshot and itemized desired UI changes.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. No browser rendering check was available. No API or backend code was changed.
- **Trap planted:** none.

#### Session 13 — 2026-12-17

**1. Optional Description on Create and Edit**
- **Intern asked:** "Fix the optional Description field in TaskTide's Create Task and Edit Task forms." They asked to allow empty descriptions, preserve other validation and API error handling, and verify both create cases plus clearing a description during edit.
- **Intern's plan:** not stated beyond the requested behavior.
- **What I did:** confirmed the form had no required Description validation, but Create sent `description: null` and the Edit payload builder used `null` when clearing. Added `buildTaskCreateInput` to omit a blank description and changed the Edit payload to send an empty string when clearing an existing description. Title and other validation and the existing API error catch path are unchanged; no API/backend files were modified.
- **Concepts:** optional fields, JSON payload construction, API validation errors.
- **Intern's decision:** requested the optional behavior and preservation of API errors.
- **Intern explained back:** not asked in this bug fix.
- **Questions they asked:** none.
- **Evidence:** called out that empty Description must not block submit while Title and other required-field behavior remain unchanged.
- **Verification:** a runtime check of the form helpers passed for create with a trimmed description, create with Description omitted, editing to `description: ""`, no Description validation error, and unchanged required Title validation. `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. Live GoREST create/edit browser requests were not run because the browser host is unavailable; API errors continue through the existing form error mapping.
- **Trap planted:** none.

#### Session 14 — 2026-12-17

**1. Overdue count beside Tasks heading**
- **Intern asked:** "Add an Overdue count badge next to the main \"Tasks\" heading." They specified the existing overdue rule, loaded task data, red styling, inline alignment, and mobile responsiveness.
- **Intern's plan:** not stated beyond the requested behavior.
- **What I did:** calculated `overdueCount` from the currently loaded task pages using the existing `isTaskOverdue` helper and added an inline red light-variant badge reading `OVERDUE: N`. Added CSS Module alignment and mobile sizing without changing task queries, mutations, or API behavior.
- **Concepts:** derived data from server state and responsive alignment.
- **Intern's decision:** requested the addition while preserving existing task functionality.
- **Intern explained back:** not asked in this UI change.
- **Questions they asked:** none.
- **Evidence:** defined the count as tasks with a due date before today and a status other than Done.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed. No browser verification was performed.
- **Trap planted:** none.

#### Session 15 — 2026-12-17

**1. Final audit fixes**
- **Intern asked:** fix audit findings for 401 logout cache cleanup, GoREST permission guidance, URL/search synchronization, GoREST error parsing, disabled sidebar placeholders, and README build/screenshot references; preserve backend behavior, Part 1, and existing features; do not commit or push.
- **Intern's plan:** not stated beyond the requested outcomes.
- **What I did:** moved the shared `QueryClient` into `src/queryClient.ts` for use by the app and API client; cleared it on 401 while retaining sidebar logout; corrected the login scope message; guarded debounced search with its source URL state; parsed GoREST `detail` and retained field errors; changed Dashboard/Board/People to disabled navigation controls; updated README bundle details and added the Figma design reference while stating that no app screenshot is present.
- **Concepts:** shared client state, URL as source of truth, API problem details, non-functional navigation placeholders, truthful deployment documentation.
- **Intern's decision:** requested these changes and prohibited committing or pushing.
- **Intern explained back:** not asked in this fix.
- **Questions they asked:** none.
- **Evidence:** required browser history and sidebar search to remain synchronized with the URL while preventing stale local search from overwriting it.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check` passed. The first lint run identified a state update in an effect; that redundant effect was removed and the final lint run passed cleanly. No browser verification was performed.
- **Trap planted:** none.
