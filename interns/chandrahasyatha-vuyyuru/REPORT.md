3.# TaskTide — Report (Track B)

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

### Hiccups and breakages
<!-- What broke, how I found it, how I fixed it. -->

#### Session 1 — 2026-12-16
- I did not face any major errors during the initial setup.
- I needed guidance understanding the purpose of the installed libraries and project folder structure.
- I verified the application in the browser and checked the console. No errors were found.

### What I learned

#### Session 1 — 2026-12-16
- Learned how Vite creates a React + TypeScript project.
- Understood the basic purpose of Mantine and PostCSS.
- Learned how CSS Modules help organize component styles.
- Understood the role of MantineProvider and QueryClientProvider.
- Got an introduction to the AppShell layout and sidebar.
- Learned how to run the application using npm run dev.
- Understood why build and lint checks are important.  

### What I learned

## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/api/useTasks.ts | Session 13 | Yes, session 15 | "The queryKey `['tasks']` does not include the filters... It should be changed to `queryKey: ['tasks', filters]`." |
| T2 | src/api/useTaskMutations.ts | Session 17 | Fixed during agent review (intern identification not recorded) | Edit mutation now invalidates task-list queries. |
| T3 | src/api/useUpdateTaskStatus.ts | Session 18 | Fixed during agent review (intern identification not recorded) | Error handler restores cached task-list snapshots and notifies. |

### Sessions

#### Session 1 — 2026-12-16

**Setup (Phase 1 — Base Setup)**
- **Intern asked:** "I've added both PDFs to the docs folder. Please read them completely along with AGENTS.md and confirm once done. The Tasks-only plan looks good. You can start Phase 1 (Base Setup)."
- **Intern's plan:** agreed on the Tasks-only plan (Board, Dashboard, and People deferred as bonus) and asked to explain each setup step simply.
- **What I did:** read both PDFs and `AGENTS.md`; scaffolded Vite React + TypeScript at repo root; installed Mantine (`@mantine/core`, `@mantine/hooks`, `@mantine/dates`, `@mantine/notifications`, `dayjs`), `@tabler/icons-react`, `react-router`, `@tanstack/react-query`, `zustand`, PostCSS plugins, and `@tanstack/react-query-devtools`; added `postcss.config.cjs`, `src/theme.ts`, Inter font in `index.html`, `QueryClientProvider` + `MantineProvider` + `Notifications` + `ReactQueryDevtools` in `src/main.tsx`, folder stubs (`api`, `components`, `pages/Login`, `pages/Tasks`, `pages/TaskForm`, `store`, `hooks`), Mantine `AppShell` + `Sidebar` with CSS Modules, `.gitignore` with `.env*`, and `README.md` stub ("Track B"). Verified `npm run build` and `npm run lint` pass with 0 errors.
- **Concepts:** Vite scaffolding, Mantine theme & CSS variables, CSS Modules, Provider wrapping (`QueryClientProvider`, `MantineProvider`), `AppShell` layout.
- **Intern's decision:** pending intern browser verification of `npm run dev` and approval to start Phase 2.
- **Intern explained back:** n/a (Phase 1 setup — no quizzing per `AGENTS.md`)
- **Questions they asked:** none yet (requested beginner-friendly explanations from the basics for Phase 2).
- **Evidence:** comfort levels self-reported: React 2/5, React Router 1/5, TanStack Query 0/5.
- **Trap planted:** none (traps are never planted during Phase 1 setup).

#### Session 2 — 2026-12-16

**1. Routing, ProtectedRoute, and Step 1 planning**
- **Intern asked:** "Please start with the first step: Routes, protected routes and the 404 page. Explain the concepts in simple terms and guide me one step at a time. Since I'm a beginner, let me try implementing things before giving me the complete code." ... "Please guide me through implementing `ProtectedRoute.tsx` first." ... "I've created and saved `src/components/ProtectedRoute.tsx` using the implementation you provided. Please review my code and confirm whether it is correct."
- **Intern's plan:** keep `/login` and `*` (404) public without the sidebar, and place `/tasks`, `/tasks/new`, `/tasks/:id` inside `ProtectedRoute` + `AppLayout` (`/` redirect to `/tasks` added after review).
- **What I did:** explained React Router (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Navigate` with `replace`, `*`) with a standalone example; gave a skeleton for Step 1; reviewed `src/components/ProtectedRoute.tsx` and guided `src/components/AppLayout.tsx` next.
- **Concepts:** client-side routing, layout routes (`Outlet`), protected routes and redirects (`Navigate` + `replace`).
- **Intern's decision:** accepted the routing split and wrote `src/components/ProtectedRoute.tsx` with `isAuthenticated = false`, `<Navigate to="/login" replace />`, and `<Outlet />`.
- **Intern explained back:** yes ("Link navigates between React pages without reloading the entire browser page. The `<a>` tag normally causes a full page reload."; "`<Navigate>` is used to redirect users from one route to another.")
- **Questions they asked:** asked how `Navigate`, `replace`, and `Outlet` work in `ProtectedRoute.tsx`, and how to test both authenticated and unauthenticated cases.
- **Evidence:** asked why React Router `<Link>` and `<Navigate>` are used instead of `<a href>`, and which routes are public vs. protected; answered that `<Link>` avoids a full browser page reload unlike `<a>`, `<Navigate>` redirects (e.g. to `/login`), and `/login` and `*` stay public without the sidebar while `/tasks`, `/tasks/new`, `/tasks/:id` are protected (correct; root `/` redirect to `/tasks` was noted to add).
- **Trap planted:** none.

#### Session 3 — 2026-12-16

**2. AppLayout layout route**
- **Intern asked:** "Please create `src/components/AppLayout.tsx` and `src/components/AppLayout.module.css` directly in my project... After completing this step, review it with me before proceeding to placeholder pages."
- **Intern's plan:** move the `AppShell` layout and CSS out of `App.tsx` / `App.module.css` into `AppLayout.tsx` / `AppLayout.module.css` with `<Outlet />` inside `<AppShell.Main>`, and re-export `AppLayout` and `ProtectedRoute` from `src/components/index.ts`.
- **What I did:** inspected `App.tsx`, `App.module.css`, and `Sidebar.tsx`; created `src/components/AppLayout.tsx` and `src/components/AppLayout.module.css` reusing `AppShell` and `Sidebar` with `<Outlet />` inside `<AppShell.Main>`; removed `src/App.module.css`; updated `src/App.tsx` to render `<AppLayout />` until routes are wired; updated `src/components/index.ts` exports; verified `npm run build` and `npm run lint` pass.
- **Concepts:** layout route (`Outlet`), component extraction without duplication, CSS Modules, semantic HTML (`<nav>`, `<main>`).
- **Intern's decision:** pending intern review before moving to placeholder pages.
- **Intern explained back:** yes (explained `<nav>` and `<main>` semantic roles).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why `Sidebar` renders `<nav>` and `AppShell.Main` renders `<main>` instead of `<div>`; answered "`<nav>` identifies the navigation section of a webpage, such as sidebar links. `<main>` identifies the primary content of the page. Semantic HTML improves accessibility and helps screen readers understand the page structure." (correct).
- **Trap planted:** none.

#### Session 4 — 2026-12-16

**3. Placeholder pages and route configuration (Step 1 complete)**
- **Intern asked:** "Please continue with the placeholder pages and route configuration. Generate and save the files directly in my project, explain the important code, and run build and lint checks afterwards. Keep authentication hardcoded as false for now. Do not start Zustand authentication yet."
- **Intern's plan:** wrap `<App />` in `BrowserRouter`, render placeholder pages for `/login`, `/tasks`, `/tasks/new`, `/tasks/:id`, and `*` (404), and redirect `/` to `/tasks` inside `ProtectedRoute` + `AppLayout`.
- **What I did:** created `LoginPage`, `TasksPage`, `TaskFormPage` (using `useParams`), and `NotFoundPage` with barrel `index.ts` exports; wrapped `<App />` in `<BrowserRouter>` in `src/main.tsx`; configured the nested `<Routes>` tree in `src/App.tsx`; updated `Sidebar` `NavLink` to use `Link` and `useLocation` for active state; verified `npm run build` and `npm run lint` pass.
- **Concepts:** `BrowserRouter`, nested routes (`ProtectedRoute` -> `AppLayout`), route parameters (`useParams`), index redirect (`/` -> `/tasks`), catch-all 404 (`*`), client-side `Link` navigation.
- **Intern's decision:** pending intern browser test of the routes.
- **Intern explained back:** yes (explained why `<Outlet />` lives inside `<AppShell.Main>`: "displays the currently matched child route... The AppShell and Sidebar should remain around the page content, so we don't need to recreate them for every route.")
- **Questions they asked:** none in this turn.
- **Evidence:** explained `<Outlet />` inside `<AppShell.Main>` in own words accurately (correct).
- **Trap planted:** none.

#### Session 5 — 2026-12-16

**4. Zustand auth store and ProtectedRoute wiring (Step 2, part 1)**
- **Intern asked:** "I'm ready to move to Step 2: Token Login and Logout using Zustand. Please explain the authentication flow first, then guide me through the implementation. Generate and save code directly in my project. Follow AGENTS.md and do not start Step 3 until I approve."
- **Intern's plan:** verified Step 1 routes in browser (`false` and `true` cases), explained why Zustand + `sessionStorage` fit session-scoped auth rather than `.env` or `localStorage`, and moved to building the Zustand auth store first.
- **What I did:** explained Zustand client state, `sessionStorage`, query cache clearing, and the login/logout flow with a standalone example; created `src/store/authStore.ts` and exported `useAuthStore` from `src/store/index.ts`; updated `src/components/ProtectedRoute.tsx` to read `token` from `useAuthStore`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** client state (Zustand), `sessionStorage`, selector subscription (`useAuthStore((state) => state.token)`).
- **Intern's decision:** pending intern review before building the `/login` form and token verification request.
- **Intern explained back:** yes (explained Zustand, `sessionStorage`, `VITE_` exposure, and `localStorage` persistence accurately).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why the GoREST token lives in `sessionStorage` + Zustand instead of `.env` (`VITE_`) or `localStorage`; answered that Zustand shares state across components without prop drilling, `sessionStorage` survives refresh in the tab and clears on tab close, `VITE_` is exposed in the browser bundle, and `localStorage` persists after closing the browser (correct).
- **Trap planted:** none (never plant traps in token handling).

#### Session 6 — 2026-12-16

**5. Token verification API helper and LoginPage (Step 2, part 2)**
- **Intern asked:** answered why `LoginPage` should call `src/api/` instead of `fetch()` directly and how `401` vs. valid token responses should behave.
- **Intern's plan:** keep HTTP request/header/status logic in `src/api/` and UI/input/loading/error state in `LoginPage`; on `401`, show an error and do not save the token; on success, save to Zustand + `sessionStorage` and navigate to `/tasks`.
- **What I did:** created `src/api/auth.ts` (`verifyToken` hitting `GET /tasks?page[size]=1` with `Authorization: Bearer <token>`, handling `401`, `403`, `429`, and network errors); exported `verifyToken` from `src/api/index.ts`; implemented controlled form state, validation, loading state, and redirect in `src/pages/Login/LoginPage.tsx`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** separation of concerns (`src/api/` layer), controlled inputs, async/await error handling, authenticated redirect away from `/login`.
- **Intern's decision:** pending intern browser test of invalid and valid tokens.
- **Intern explained back:** yes (explained separation of concerns, reusability, maintainability, and 401 handling).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why `LoginPage` should call `src/api/` instead of `fetch()` directly and what happens on `401`; answered "separation of concerns", "Reusability", "Maintainability", and on `401` show a clear error, do not save the token, keep user on `/login`, and allow retry (correct).
- **Trap planted:** none (never plant traps in token handling).

#### Session 7 — 2026-12-16

**6. Sidebar session status and logout with cache clearing (Step 2, part 3)**
- **Intern asked:** "Please implement the final part of Step 2 now. In `src/components/Sidebar.tsx`: Connect the GoREST Session status to the token in `useAuthStore`. Display 'Signed in' when a token exists and 'Not signed in' otherwise. Add a Logout button. On logout, call `clearToken()` and `queryClient.clear()`. Navigate to `/login` after logout."
- **Intern's plan:** wire `Sidebar` to `useAuthStore` for status display and logout, clear TanStack Query cache via `queryClient.clear()`, and redirect to `/login`.
- **What I did:** updated `src/components/Sidebar.tsx` to read `token` and `clearToken` from `useAuthStore`, obtain `queryClient` via `useQueryClient()`, show `"Signed in"` / `"Not signed in"`, and add a `Log out` button that runs `clearToken()`, `queryClient.clear()`, and `navigate('/login', { replace: true })`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** Zustand state subscription, `useQueryClient()`, query cache clearing (`queryClient.clear()`), programmatic navigation (`useNavigate`).
- **Intern's decision:** pending intern browser verification of login + logout flow.
- **Intern explained back:** pending (asked intern to explain why `queryClient.clear()` is needed on logout before Step 3).
- **Questions they asked:** none in this turn.
- **Evidence:** none recorded yet for logout cache clearing (question asked).
- **Trap planted:** none (never plant traps in token handling).

#### Session 8 — 2026-12-16

**7. Step 2 verification and API layer types (`src/api/types.ts`) (Step 3, part 1)**
- **Intern asked:** confirmed Step 2 browser login/logout tests passed, answered why `queryClient.clear()` is called on logout, and requested Step 3 one part at a time: "I'm ready to start Step 3: API layer and types. Please explain the concepts first, then implement one part at a time."
- **Intern's plan:** explain Step 3 concepts first, then build `src/api/types.ts`, `src/api/client.ts`, and typed endpoint modules one piece at a time.
- **What I did:** explained typed models (`Task`, `User`, `Page<T>`), central `fetch` wrapper, and structured HTTP errors; verified GoREST v3 schema (UUIDv7 string IDs, cursor `meta`, `errors` `pointer`/`detail`); created `src/api/types.ts` with zero `any` and re-exported types in `src/api/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** TypeScript interfaces and union types, generic `Page<T>`, `Partial<T>`, `fetch()` error semantics, `204 No Content` empty body handling.
- **Intern's decision:** pending intern review before writing `src/api/client.ts`.
- **Intern explained back:** yes (explained `queryClient.clear()` preventing stale session data leakage, and explained `fetch` + `204` behavior).
- **Questions they asked:** none in this turn.
- **Evidence:** (1) asked why `queryClient.clear()` is called on logout; answered "TanStack Query stores previously fetched server data in its cache. Clearing only the token would leave that cached data in memory. Clearing both prevents data from the previous session from appearing after another user logs in." (correct). (2) asked why `fetch()` requires manual `response.ok` checks for 401/422 and why `response.json()` fails on `204`; answered "`fetch()` does not automatically throw an error for HTTP responses like 401, 404, or 422. It only rejects for network failures... A `204 No Content` response has an empty response body. Calling `response.json()` tries to parse that empty body as JSON, which causes a parsing error." (correct).
- **Trap planted:** none.

#### Session 9 — 2026-12-16

**8. Central `apiFetch` client and `ApiError` (Step 3, part 2)**
- **Intern asked:** answered how `apiFetch` should handle a `401 Unauthorized` response mid-session.
- **Intern's plan:** call `useAuthStore.getState().clearToken()` (since `apiFetch` is not a React component or hook), let `ProtectedRoute` redirect to `/login`, and also clear the TanStack Query cache on `401`.
- **What I did:** created `src/api/queryClient.ts` for a shared `queryClient` instance and updated `src/main.tsx` to use it; created `src/api/client.ts` (`apiFetch<T>`, `ApiError`, `Authorization` header, `204` guard, and `401` token + cache clearing); refactored `src/api/auth.ts` (`verifyToken`) to reuse `apiFetch` via `tokenOverride`; updated `src/api/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** central `fetch` wrapper, `Authorization` header, `useAuthStore.getState()`, shared `QueryClient`, custom `Error` subclass (`ApiError`).
- **Intern's decision:** pending intern review before writing `src/api/tasks.ts` and `src/api/users.ts`.
- **Intern explained back:** yes (explained why `.getState()` is used outside React components/hooks).
- **Questions they asked:** none in this turn.
- **Evidence:** asked what `apiFetch` should do on `401` with `useAuthStore`; answered `useAuthStore.getState().clearToken()` because `apiFetch` is a normal TypeScript function rather than a component/hook (correct). Out-of-the-box thinking: unprompted, noted that `apiFetch` should also clear the TanStack Query cache on `401` so expired session data cannot remain visible.
- **Trap planted:** none.

#### Session 10 — 2026-12-16

**9. Tasks and Users endpoint wrappers (`src/api/tasks.ts`, `src/api/users.ts`) (Step 3, complete)**
- **Intern asked:** answered why `URLSearchParams` is safer than string concatenation for query parameters.
- **Intern's plan:** build typed request helpers for tasks and active users using `URLSearchParams` and `apiFetch`.
- **What I did:** created `src/api/tasks.ts` (`listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask` with `URLSearchParams` query builder and `encodeURIComponent` for path IDs); created `src/api/users.ts` (`listUsers` filtering active users by default); re-exported all functions from `src/api/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** `URLSearchParams`, REST CRUD functions (`GET`, `POST`, `PATCH`, `DELETE`), typed API layer (`src/api/`).
- **Intern's decision:** pending intern review of Step 3 and readiness for Step 4.
- **Intern explained back:** yes (explained `URLSearchParams` encoding for `&`, spaces, and optional parameters).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why `URLSearchParams` is safer than string concatenation like `'/tasks?search=' + search`; answered that it automatically encodes special characters, spaces, and symbols (e.g., `design & development` won't treat `&` as a parameter separator) and simplifies optional filters/sorting/pagination (correct).
- **Trap planted:** none.

#### Session 11 — 2026-12-16

**10. TanStack Query walkthrough and `useDebounce` hook (Step 4, part 1)**
- **Intern asked:** "Step 3 looks good, and I'm ready to begin Step 4. Please explain TanStack Query from the basics first... After the explanation, implement one small part at a time directly in my project."
- **Intern's plan:** build `useDebounce`, `useTaskFilters`, TanStack Query hooks, badge components, and `TasksPage` incrementally.
- **What I did:** explained `useQuery`, `useInfiniteQuery`, query keys, caching/refetching, and URL/debounced filter flow with standalone examples; created `src/hooks/useDebounce.ts` using `useState` + `useEffect` with `clearTimeout` cleanup (avoiding off-limits Mantine `useDebouncedValue`); exported it from `src/hooks/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** custom hooks, debouncing, `useEffect` timer cleanup, URL state vs `useState`, TanStack Query keys.
- **Intern's decision:** pending intern review before writing `useTaskFilters.ts`.
- **Intern explained back:** yes (explained why filters live in the URL and what breaks if `filters` are omitted from `queryKey`).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why filters are stored in the URL (`useSearchParams`) and what happens if `filters` are omitted from `queryKey`; answered with shareable URLs, refresh persistence, back/forward navigation, single source of truth, and explained that omitting `filters` from `['tasks']` causes different filter combinations to share stale cached results (correct).
- **Trap planted:** none.

#### Session 12 — 2026-12-16

**11. `useTaskFilters` URL state hook (Step 4, part 2)**
- **Intern asked:** answered why `useEffect` timer cleanup is needed in `useDebounce` and asked to implement Piece 2 (`src/hooks/useTaskFilters.ts`).
- **Intern's plan:** manage task filter state (`status`, `priority`, `user_id`, `search`, `sort`) in URL search params with `useSearchParams`.
- **What I did:** created `src/hooks/useTaskFilters.ts` with runtime enum validation (`parseEnumList`, `parseSort`), a shared `updateParam` helper, `{ replace: true }` for search input history hygiene, and `clearFilters`; re-exported from `src/hooks/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** URL as client state (`useSearchParams`), input validation/sanitization of URL params, `useMemo`/`useCallback`, history `replace`.
- **Intern's decision:** pending intern review before writing TanStack Query hooks (`useTasks`, `useUsers`).
- **Intern explained back:** yes (explained `clearTimeout` cleanup preventing multiple keystroke timers from firing).
- **Questions they asked:** none in this turn.
- **Evidence:** asked what bug happens if `return () => window.clearTimeout(timerId)` is removed from `useDebounce`; answered that previous timers wouldn't cancel on new keystrokes (e.g. typing "Task" fires timers for "T", "Ta", "Tas", "Task"), causing extra API requests and potentially outdated results (correct).
- **Trap planted:** none.

#### Session 13 — 2026-12-16

**12. TanStack Query hooks (`useTasks`, `useUsers`) (Step 4, part 3)**
- **Intern asked:** answered `getNextPageParam` (`undefined` when `has_more` is `false`), `hasNextPage`, and `isFetchingNextPage`, and requested Piece 3 (`src/api/useTasks.ts`, `src/api/useUsers.ts`) concisely.
- **Intern's plan:** build `useTasks` (`useInfiniteQuery`) and `useUsers` (`useQuery`) in `src/api/`.
- **What I did:** created `src/api/useTasks.ts` and `src/api/useUsers.ts`; exported both from `src/api/index.ts`; verified `npm run build` and `npm run lint` pass.
- **Concepts:** `useInfiniteQuery`, cursor pagination (`initialPageParam`, `getNextPageParam`), `useQuery`.
- **Intern's decision:** pending intern review before building `StatusBadge`, `PriorityBadge`, and `TasksPage`.
- **Intern explained back:** yes (explained `getNextPageParam`, `hasNextPage`, and `isFetchingNextPage`).
- **Questions they asked:** none in this turn.
- **Evidence:** asked what `getNextPageParam` returns when `has_more` is `false` and which boolean controls "Load more"; answered `undefined` and `hasNextPage` (plus `isFetchingNextPage` for loading state) (correct).
- **Trap planted:** T1 in `src/api/useTasks.ts`.

#### Session 14 — 2026-12-16

**13. Badges, reusable AppCard, and TasksPage (Step 4, part 4)**
- **Intern asked:** answered why the Overdue count is derived instead of stored in `useState` and requested Piece 4 for the mandatory Tasks functionality.
- **Intern's plan:** derive Overdue count directly from fetched tasks and implement the Tasks list screen with filters, search, cursor paging, and Overdue badge.
- **What I did:** created `src/components/AppCard.tsx`, `src/components/StatusBadge.tsx`, and `src/components/PriorityBadge.tsx` (with urgent alert icon) matching the design guide; exported them in `src/components/index.ts`; implemented `src/pages/Tasks/TasksPage.tsx` and `TasksPage.module.css` with URL filter controls, debounced search, `Table.ScrollContainer`, `read_only` lock icon, derived Overdue count, loading/error/empty states, and "Load more" button; verified `npm run build` and `npm run lint` pass with 0 warnings/errors.
- **Concepts:** derived state (calculate, don't store), reusable wrapper component (`children`), accessible badges (label + icon + text), responsive `Table.ScrollContainer`, `useMemo` flattening of `data.pages`.
- **Intern's decision:** pending intern browser verification of Tasks list, filters, search, and Overdue count.
- **Intern explained back:** yes (explained why derived data should not be duplicated in `useState`).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why the Overdue count should be calculated from fetched tasks rather than stored in `useState`; answered "because it is derived data. Storing it separately in `useState` could cause duplicate state and synchronization issues when tasks change." (correct).
- **Trap planted:** none (T1 already planted in Step 4 in `src/api/useTasks.ts`).

#### Session 15 — 2026-12-16

**14. Trap T1 found & fixed, Figma UI polish, and Step 5 planning (Create Task Modal)**
- **Intern asked:** "I found a possible bug while testing the Status filter..." -> "I found a trap! The queryKey `['tasks']` does not include the filters... It should be changed to `queryKey: ['tasks', filters]`." Also requested: "1. Create Task using a modal... 2. Follow the Figma design... Also check whether the existing `/tasks/new` route and TaskFormPage need updating or can be removed safely. Do not break the existing edit-task functionality."
- **Intern's plan:** move task creation into a Mantine Modal on `/tasks`, match the Figma visual styling (Tasks slice only), and decide how `/tasks/new` vs `/tasks/:id` should behave.
- **What I did:** confirmed and fixed Trap T1 in `src/api/useTasks.ts` (`queryKey: ['tasks', filters]`); updated `Sidebar.tsx`, `Sidebar.module.css`, `TasksPage.tsx`, and `TasksPage.module.css` to match the Figma screenshot's layout, typography (`24/32`), subtitle (`X tasks · Y overdue`), and account footer; verified `npm run build` and `npm run lint` pass; outlined Step 5 (`useMutation`, controlled form, validation, 422 field errors) before writing the modal.
- **Concepts:** TanStack Query key granularity, Figma visual alignment (Mantine + CSS Modules), Step 5 (`useMutation`, `invalidateQueries`, `422` `pointer` mapping).
- **Intern's decision:** accepted Figma styling approach; pending Step 5 question answer before creating `CreateTaskModal`.
- **Intern explained back:** yes (caught and explained Trap T1 in `src/api/useTasks.ts` accurately).
- **Questions they asked:** asked whether `/tasks/new` and `TaskFormPage` need updating or can be removed without breaking edit-task functionality.
- **Evidence:** caught Trap T1 by testing filters in the browser and reasoning about `queryKey: ['tasks']` causing stale cache across filter combinations (correct; out-of-the-box thinking: proposed switching New Task to a Mantine Modal UX while checking impact on `/tasks/new` and `/tasks/:id` edit routing).
- **Trap planted:** none.

#### Session 16 — 2026-12-16

**15. CreateTaskModal and `useCreateTask` mutation (Step 5, part 1)**
- **Intern asked:** answered why `onSuccess` invalidates `['tasks']` and how `422` pointers map to field errors, and asked to implement the Create Task modal (`Modal`, `useState` validation, `useMutation`, field-level `422` errors) while keeping edit functionality intact.
- **Intern's plan:** invalidate `['tasks']` prefix on create success, strip leading `/` from `422` `pointer` into `fieldErrors`, and open a Mantine Modal from `+ New task` without breaking `/tasks/:id`.
- **What I did:** created `src/api/useTaskMutations.ts` (`useCreateTask` invalidating `['tasks']` on success) and exported it from `src/api/index.ts`; created `src/pages/Tasks/CreateTaskModal.tsx` with controlled `useState` inputs, blur + submit validation, field-level `422` mapping, and `notifications.show` confirmation; wired `CreateTaskModal` into `TasksPage.tsx` (using `useDisclosure` + `?new=1`); redirected `/tasks/new` to `/tasks?new=1` in `src/App.tsx` while keeping `/tasks/:id` on `TaskFormPage`; verified `npm run build` and `npm run lint` pass with 0 warnings/errors.
- **Concepts:** `useMutation`, query invalidation (`invalidateQueries`), controlled inputs, client validation vs. `422` JSON pointer mapping, Mantine `Modal` + `useDisclosure`.
- **Intern's decision:** pending intern browser test of Create Task modal.
- **Intern explained back:** yes (explained prefix invalidation on `['tasks']` and `/title` pointer mapping).
- **Questions they asked:** none in this turn.
- **Evidence:** asked why `onSuccess` calls `invalidateQueries({ queryKey: ['tasks'] })` and how `'/title'` maps to the `Title` input; answered that `['tasks']` invalidates all filter combinations so the new task appears, and stripping the leading `/` maps `detail` into `fieldErrors.title` (correct).
- **Trap planted:** none.

#### Session 17 — 2026-12-16

**16. Task detail, edit, and delete with confirm modal (Step 5/6)**
- **Intern asked:** answered how `read_only: true` sample tasks should behave on `TaskFormPage` and asked to implement `TaskFormPage`.
- **Intern's plan:** disable form fields, hide Update/Delete buttons, and show a clear Read-only badge/message when `read_only: true`.
- **What I did:** added `useTask` to `src/api/useTasks.ts`; added `useUpdateTask` and `useDeleteTask` to `src/api/useTaskMutations.ts` and exported them in `src/api/index.ts`; implemented `src/pages/TaskForm/TaskFormPage.tsx` with `AppCard` reuse, changed-field `PATCH` diffing, client validation + field-level `422` errors, `read_only` lock guard, delete confirmation `Modal`, and loading/error retry states; verified `npm run build` and `npm run lint` pass with 0 warnings/errors.
- **Concepts:** `useQuery` (`enabled` option), `useMutation` (`PATCH` diffing & `DELETE`), confirmation `Modal` (`useDisclosure`), `read_only` UI guard, key-based form reset.
- **Intern's decision:** pending intern browser test of creating, editing, deleting, and viewing read-only tasks.
- **Intern explained back:** yes (explained `read_only: true` handling and permission rationale).
- **Questions they asked:** none in this turn.
- **Evidence:** asked what `TaskFormPage` should hide or disable for `read_only: true` tasks and why; answered "Disable the form fields and hide the Update and Delete buttons. Show a clear Read-only badge or message so the user understands why editing is unavailable. This prevents users from modifying or deleting tasks they don't have permission to change." (correct).
- **Trap planted:** T2 in `src/api/useTaskMutations.ts`.

#### Session 18 — 2026-12-16

**17. Optimistic status dropdown on TasksPage (Step 6)**
- **Intern asked:** answered what an optimistic update should do if `PATCH` fails and requested the optimistic status dropdown implementation.
- **Intern's plan:** update the status optimistically in cache, and on failure restore previous cached data and show an error notification.
- **What I did:** created `src/api/useUpdateTaskStatus.ts` (`useMutation` with `onMutate` cache update across `['tasks']` infinite pages, `onError` notification, and `onSuccess` cache sync); exported it from `src/api/index.ts`; updated `TasksPage.tsx` and `TasksPage.module.css` to render an inline status `Select` for editable tasks and keep `StatusBadge` for `read_only` rows; verified `npm run build` and `npm run lint` pass with 0 warnings/errors.
- **Concepts:** optimistic updates (`onMutate`, `cancelQueries`, `setQueriesData`), immutable nested cache updates, CSS Modules (`rem` sizing).
- **Intern's decision:** pending intern browser verification of create/edit/read-only/delete and optimistic status updates (success + offline failure).
- **Intern explained back:** yes (explained optimistic rollback and error notification on `PATCH` failure).
- **Questions they asked:** none in this turn.
- **Evidence:** asked what an optimistic update should do if `PATCH` fails; answered "roll back the task to its previous status using the previous cached data and display an error notification. This ensures the UI stays consistent with the server." (correct).
- **Trap planted:** T3 in `src/api/useUpdateTaskStatus.ts`.

#### Session 19 — 2026-12-16

**18. Test results & clickable StatusBadge progression with manual menu**
- **Intern asked:** reported browser test results (Create, Edit, Read-only, Delete, Online status update passed; Offline rollback unverified due to `"The requested item was not found"` error) and requested clickable `StatusBadge` progression (`To do` -> `In progress` -> `Done`, `Done` final unless reopened manually) reusing `useUpdateTaskStatus`.
- **Intern's plan:** click `StatusBadge` to progress forward (`todo -> in_progress -> done`), keep `done` final unless manually changed, keep colours, keep `read_only` non-interactive, and stay on `/tasks`.
- **What I did:** updated `src/pages/Tasks/TasksPage.tsx` and `TasksPage.module.css` to wrap `StatusBadge` in an accessible `<button type="button">` for `todo`/`in_progress` tasks (`getNextStatus`) and added a manual `Menu` selector next to it so `done` tasks can be reopened explicitly; kept `read_only` rows non-interactive; reused `useUpdateTaskStatus`; verified `npm run build` and `npm run lint` pass with 0 warnings/errors. Recorded Offline rollback test as **unverified / not passed**.
- **Concepts:** semantic `<button>` wrapping badge, state transition helper (`getNextStatus`), Mantine `Menu` for explicit manual override, `:focus-visible` accessibility.
- **Intern's decision:** pending intern browser verification of clickable status badge + offline rollback test.
- **Intern explained back:** yes (explained CSS `rem` scalability and CSS Modules separation in previous answer).
- **Questions they asked:** asked what mandatory requirements come next.
- **Evidence:** (1) CSS question: asked why `TasksPage.module.css` used `width: 8.5rem` instead of `px` or inline styles; answered "`rem` is relative to the root font size, making the width more scalable and accessible than a fixed pixel value. It also keeps styling inside the CSS Module instead of using inline styles." (correct). (2) Out-of-the-box thinking: accurately flagged the offline rollback test as unverified rather than claiming it passed, and designed a safer `todo -> in_progress -> done` progression with explicit manual reopen.
- **Trap planted:** none (T2 in `src/api/useTaskMutations.ts` and T3 in `src/api/useUpdateTaskStatus.ts` remain unfound).

#### Session 20 — 2026-12-16

**19. Lazy-loaded routes, 375 px polish, loading/error states, README setup, and trap status check**
- **Intern asked:** "Implement the remaining requirements directly, explain important changes briefly, and give me clear browser testing instructions. Do not mark anything complete unless it has actually been implemented and verified. Final goal: Complete the mandatory TaskTide project, testing and documentation. No deployment, no bonus features."
- **Intern's plan:** complete `React.lazy`, 375 px responsive polish, loading/error/empty checks, README documentation, trap status review, and optimistic rollback verification without building bonus features or deploying.
- **What I did:** added `React.lazy` + `Suspense` route code splitting (`LoginPage`, `TasksPage`, `TaskFormPage`, `NotFoundPage`) in `src/App.tsx`; updated `AppLayout.tsx` and `Sidebar.tsx` to close the mobile drawer on navigation/logout; added `overflow-wrap: anywhere` for long titles in `TasksPage.module.css` and `TaskFormPage.module.css` + `TaskFormPage.tsx`; added Assignee `usersQuery` loading/error indicators in `TasksPage.tsx`, `CreateTaskModal.tsx`, and `TaskFormPage.tsx`; updated `README.md` with project overview, build/run commands, `dist/` chunk reference, and placeholders for the intern's own-words README answers and screenshot; verified `npm run build` (separate chunks emitted in `dist/`) and `npm run lint` (0 warnings, 0 errors). Did NOT modify `useTaskMutations.ts` (T2) or `useUpdateTaskStatus.ts` (T3) — both remain unfound and optimistic rollback remains unverified pending intern review/testing.
- **Concepts:** `React.lazy` + `Suspense` code splitting, mobile drawer UX (`375px`), CSS `overflow-wrap: anywhere`, `dist/` chunk analysis.
- **Intern's decision:** pending intern browser verification (375 px, lazy loading, clickable badge, offline rollback) and trap review/resolution (`T2`, `T3`), plus completing `README.md` answers/screenshot and `REPORT.md` Part 1.
- **Intern explained back:** pending.
- **Questions they asked:** none in this turn.
- **Evidence:** none new recorded in this turn.
- **Trap planted:** none (`T2` in `src/api/useTaskMutations.ts` and `T3` in `src/api/useUpdateTaskStatus.ts` remain `Not yet` in Trap register).

#### Session 21 — 2026-12-16

**20. Remove status dropdown menu, keep clickable StatusBadge only, and Figma typography alignment**
- **Intern asked:** "I want the status badge itself to be clickable instead of displaying a dropdown... Remove: The small chevron arrow. The Mantine Menu. The popup and its manual status options... Follow AGENTS.md trap rules. Do not reveal the traps or their solutions. Let me identify them."
- **Intern's plan:** remove the chevron `Menu`, make only `StatusBadge` clickable for `To do -> In progress -> Done` (`Done` non-clickable final state, `read_only` non-clickable), align Figma typography/table header styling, and keep T2/T3 unrevealed for intern identification.
- **What I did:** removed `Menu`, `ActionIcon`, and `IconChevronDown` from `src/pages/Tasks/TasksPage.tsx` so only `StatusBadge` progresses `todo -> in_progress -> done` (`done` and `read_only` non-clickable); aligned `.tableHeader th` (`TasksPage.module.css`) and `LoginPage` / `NotFoundPage` heading typography (`1.5rem / 2rem`, `fw={600}`) with the Figma design guide; updated `README.md` chunk reference; verified `npm run build` and `npm run lint` pass with 0 warnings/errors. Left `T2` (`src/api/useTaskMutations.ts`) and `T3` (`src/api/useUpdateTaskStatus.ts`) untouched for intern identification.
- **Concepts:** clickable badge button without secondary menu, Figma typography & table header alignment.
- **Intern's decision:** pending intern identification of T2 and T3 and browser verification of clickable badge, offline rollback, and 375 px mobile layout.
- **Intern explained back:** pending.
- **Questions they asked:** none in this turn.
- **Evidence:** none new recorded in this turn.
- **Trap planted:** none (`T2` in `src/api/useTaskMutations.ts` and `T3` in `src/api/useUpdateTaskStatus.ts` remain `Not yet` in Trap register).

#### Session 22 — 2026-12-17

**21. Tasks toolbar, row actions, and final column alignment**
- **Intern asked:** "Make these final adjustments to my TaskTide project." Requested moving Edit/Delete into the final table column, preserving segmented status filters, and updating Part 2 only.
- **Intern's plan:** keep the URL-backed status filters and existing table, correct the action cell order/alignment, and record the completed toolbar and verification results.
- **What I did:** corrected the Tasks table row cell order to Task, Status, Priority, Assignee, Due date, Actions; aligned actions right; kept read-only rows action-free and preserved the existing edit link and delete confirmation. Status segments and URL filtering were not changed. Added this session entry under Part 2 only.
- **Concepts:** table header/body column alignment, semantic action controls, URL-backed filters.
- **Intern's decision:** requested final alignment and accepted the focused change.
- **Intern explained back:** not asked in this adjustment.
- **Questions they asked:** none.
- **Evidence:** none collected in this adjustment; browser testing was not performed.
- **Verification:** `npm run build` and `npm run lint` passed after the final alignment. Source inspection confirmed header and body cells use Task, Status, Priority, Assignee, Due date, Actions order; the status cell contains only the badge; editable rows have actions only in the final cell; read-only rows have none. Browser testing was not performed.
- **Trap planted:** none.

#### Session 23 — 2026-12-17

**22. Submission review and record reconciliation**
- **Intern asked:** "Complete the remaining TaskTide submission cleanup." Requested accurate T2/T3 status, current README build information, table/read-only verification, mandatory requirement review, and fresh build/lint checks.
- **Intern's plan:** check source and historical records, correct the register without attributing trap discovery to the intern, replace stale chunk sizes, then run the requested checks.
- **What I did:** recorded T2 and T3 as corrected during agent review while stating intern identification is not recorded; verified T1's filtered query key in source; verified the six table headers and row cells are in matching order, Status contains only the badge, and the conditional actions cell renders only when `!task.read_only`; replaced old generated chunk filenames/sizes in README with latest build output and noted the >500 kB advisory; reviewed remaining requirements and reported browser checks as pending.
- **Concepts:** query cache invalidation and rollback, factual reporting, table column semantics.
- **Intern's decision:** requested targeted cleanup; changes applied within scope.
- **Intern explained back:** not asked during this review.
- **Questions they asked:** none.
- **Evidence:** none collected; no browser session was performed.
- **Verification:** final `npm run build` and `npm run lint` results recorded after execution below.
- **Trap planted:** none.

#### Session 24 — 2026-12-17

**23. Tasks row dimensions and typography alignment**
- **Intern asked:** "Please compare my current TaskTide `/tasks` page with the attached Figma Tasks list screenshot and make the typography and row styling match the design as closely as possible." The request specified 57px rows, 16px vertical / 20px horizontal cell padding, `#E9EAEB` borders, typography sizes and weights, and no behavior changes.
- **Intern's plan:** preserve the page structure and functionality; adjust table dimensions and type styles in the Tasks page CSS.
- **What I did:** updated `src/pages/Tasks/TasksPage.tsx` to set table vertical spacing to zero and apply its styling class. In `src/pages/Tasks/TasksPage.module.css`, set 57px row height, 16px/20px cell padding, 1px `#E9EAEB` row borders, body typography to 14px/20px, table labels to 12px/18px, task titles to 14px/20px weight 600, badge labels to 12px, and small buttons/actions to 13px weight 600. Kept Actions aligned right and made no API or filter changes.
- **Concepts:** CSS box sizing, table cell padding, typography hierarchy, CSS Modules.
- **Intern's decision:** requested exact dimensions and preserved layout; applied.
- **Intern explained back:** not asked during this adjustment.
- **Questions they asked:** none.
- **Evidence:** none collected in this adjustment.
- **Verification:** `npm run build` passed; `npm run lint` passed. Build emitted the existing >500 kB bundle advisory. Browser/Figma visual comparison was not performed by the agent.
- **Trap planted:** none.

#### Session 25 — 2026-12-17

**24. Mandatory Tasks slice review and final validation**
- **Intern asked:** "Continue my existing Growfin Mini Project 3 — TaskTide in E:\TaskTide. I want to finish and verify all mandatory Tasks slice requirements." Requested inspection, rubric conflict review, README update, Part 2-only logging, token exposure scan, build and lint.
- **Intern's plan:** inspect current implementation against requirements, fix only relevant issues, preserve the badge behavior pending explicit resolution of the rubric conflict, and run final checks.
- **What I did:** reviewed the source for auth/session storage, query cache clearing, URL filters, cursor pagination, derived overdue count, create/edit/delete validation, rollback cache handling, protected routes/404, lazy routes, loading/error states, mobile shell and Actions/read-only guards. Corrected merged task sorting in `src/api/useTasks.ts` so combined assignee query results respect all four supported sort modes. Updated `README.md` with supported multi-assignee request behavior, the status interaction conflict, and latest build output. Scanned source and README for token literals and console logging; no literal credential or logging call was found. Did not exercise live auth or API requests in a browser.
- **Status rubric conflict:** Growfin written requirement says per-row status dropdown; current implementation follows earlier requested clickable badge progression with no dropdown. This remains unresolved; changing to dropdown is necessary to match the written rubric, but was not applied in this session.
- **Concepts:** URL query state, GoREST-supported filters, per-assignee cursor streams, merged sorting, optimistic rollback.
- **Intern's decision:** asked to identify the conflict and report the needed change; no interaction change requested.
- **Intern explained back:** not asked during this review.
- **Questions they asked:** none.
- **Evidence:** none collected; no browser tests performed in this session.
- **Verification:** `npm run build` passed (`vite 8.4.4`; main JS 503.42 kB, Vite bundle advisory); `npm run lint` passed. Token scan found no literal token or `console.log`/`console.debug` calls in source/README. `README.md` chunk sizes updated to this build.
- **Trap register:** T1 identified by intern and fixed (prior entry); T2/T3 fixed during agent review, but intern identification is not recorded.
- **Trap planted:** none.

#### Session 26 — 2026-12-17

**25. Forward-only status dropdown control**
- **Intern asked:** "Update the status UI in the Tasks table." Requested a visible chevron beside the colored badge, a menu opened by either part, use of the existing optimistic mutation and rollback, and requested build/lint plus a Part 2 entry.
- **Intern's plan:** keep the current badge and mutation flow; render one menu item for the only valid next transition, preserving Done as final.
- **What I did:** in `src/pages/Tasks/TasksPage.tsx`, replaced the plain clickable badge with a Mantine `Menu` target containing the existing colored badge and always-visible chevron. To Do offers In Progress; In Progress offers Done; Done displays a disabled badge/chevron control with no menu option. Read-only tasks remain a plain noninteractive badge. Kept `useUpdateTaskStatus` for optimistic update, rollback and error notification. Added small control spacing and disabled styling in `src/pages/Tasks/TasksPage.module.css`.
- **Concepts:** constrained state transitions, menu target composition, optimistic mutation reuse.
- **Intern's decision:** answered the pre-edit question: "Use forward-only status progression" and specified the allowed transitions and Done as final.
- **Intern explained back:** not separately asked.
- **Questions they asked:** none.
- **Evidence:** clarified exact transition rules before implementation (correctly specified To Do → In Progress → Done, with Done terminal).
- **Verification:** an initial build/lint run flagged the now-unused `Tooltip` import; removed it. Final `npm run build` passed and `npm run lint` passed. Vite retained its >500 kB main bundle advisory. No browser tests were performed.
- **Trap planted:** none.
