# TaskTide — Revision Guide

A study guide for everything built in Phase 1 and Steps 1–4. Read it with the code open beside it.
Each section says **what a file does, how it works, why it was built this way, and what a reviewer may ask**.

> Trap mode is on for this project. This guide explains what the code *does*. It does not point out the
> planted mistakes. Finding them is your job (see the trap register in `REPORT.md`, Part 2).

---

## Contents

1. [The big picture](#1-the-big-picture)
2. [Phase 1 — setup](#2-phase-1--setup)
3. [Step 1 — routes, guards, 404](#3-step-1--routes-guards-404)
4. [Step 2 — login and logout](#4-step-2--login-and-logout)
5. [Step 3 — the API layer and types](#5-step-3--the-api-layer-and-types)
6. [Step 4 — the Tasks list](#6-step-4--the-tasks-list)
7. [One request from start to finish](#7-one-request-from-start-to-finish)
8. [What can go wrong, and what happens](#8-what-can-go-wrong-and-what-happens)
9. [Concepts glossary](#9-concepts-glossary)
10. [Questions a reviewer may ask (with answers)](#10-questions-a-reviewer-may-ask-with-answers)
11. [Browser test checklist](#11-browser-test-checklist)
12. [Not done yet / known limitations](#12-not-done-yet--known-limitations)
13. [Security checklist](#13-security-checklist)

---

## 1. The big picture

### What the app is

TaskTide is a task manager on top of the **GoREST v3** API (`https://gorest.co.in/public/v3`). You log in with
your own GoREST token, then browse tasks with filters that live in the URL.

### The folders and their jobs

```text
src/
  main.tsx        Entry point: finds <div id="root"> and wraps the app in providers
  App.tsx         The route tree: which URL shows which page
  routes.ts       HOME_PATH, the default page for logged-in users
  theme.ts        Mantine theme: the "tide" colours, Inter font, radius
  api/            Everything that talks to GoREST
    types.ts        Task, User, Page<T> … (the shape of the server's data)
    client.ts       apiFetch: the ONE function that calls fetch
    auth.ts         verifyToken: checks a token at login
    tasks.ts        getTasks + useTasks: the Tasks list request and its TanStack Query hook
    queryClient.ts  The TanStack Query cache and its global settings
  store/
    authStore.ts    Zustand store for the token (client state)
  hooks/
    useTaskFilters.ts  Reads/writes the filters in the URL
    useDebounce.ts     Delays a fast-changing value (the search box)
  utils/
    tasks.ts        Small pure helpers: isOverdue, formatDue, initials
  components/     Pieces used by more than one page, or that aren't pages
    AppLayout/      The AppShell frame (sidebar + main area)
    Sidebar/        Logo, nav links, account box with Log out
    Logo/           The TaskTide mark + name
    ProtectedRoute/ Guard: no token → /login
    GuestRoute/     Guard: token → into the app (used on /login)
    TaskBadges/     StatusBadge and PriorityBadge
  pages/          One folder per route
    Login/ Tasks/ Board/ Dashboard/ People/ NotFound/
```

### Two kinds of state (the most important idea in the project)

| | Server state | Client state |
| --- | --- | --- |
| What | Data that lives on GoREST: tasks, users | Data only this browser knows: the token |
| Who can change it | Anyone, from anywhere, at any time | Only this tab |
| Can it go out of date? | Yes | No |
| Managed by | **TanStack Query** (`api/`) | **Zustand** (`store/`) |
| Where filters go | The **URL** (`?status=todo&q=login`) | — |

Rule of thumb: never copy server data into `useState` or Zustand. Ask TanStack Query for it.

### Which way the imports point

```text
pages  ──uses──▶  components, hooks, api, utils
hooks  ──uses──▶  api (types)
api    ──uses──▶  store (to read the token)
store  ──uses──▶  nothing of ours
```

Arrows only go one way. `api/` never imports a page. That's what keeps the code untangled.

---

## 2. Phase 1 — setup

| File | What it does |
| --- | --- |
| `package.json` | The project's ID card: scripts (`dev`, `build`, `lint`) and dependencies |
| `package-lock.json` | Exact versions of every library; the PR check runs `npm ci`, which needs it |
| `vite.config.ts` | Vite = the dev server and the bundler for `npm run build` |
| `postcss.config.cjs` | Lets CSS Modules use Mantine helpers: `rem()`, `@mixin hover`, `$mantine-breakpoint-sm` |
| `index.html` | The one HTML page; loads the Inter font; React fills `<div id="root">` |
| `src/theme.ts` | `createTheme`: primary colour `tide` (10 shades), shade 6 = `#0B7A6B`, Inter, `md` radius |
| `src/main.tsx` | Wraps `<App />` in `QueryClientProvider` → `MantineProvider` → `Notifications` → `BrowserRouter`, plus `ReactQueryDevtools` |
| `.gitignore` | Never commit `node_modules`, `dist`, `.env*`, `.claude/` |

**Provider** = a component that wraps others and gives them something shared. Hooks like `useQuery`,
`useNavigate` and Mantine components only work *inside* their provider.

---

## 3. Step 1 — routes, guards, 404

### `src/App.tsx` — the route tree

```tsx
<Routes>
  <Route element={<GuestRoute />}>            {/* only for logged-out users */}
    <Route path="/login" element={<LoginPage />} />
  </Route>

  <Route element={<ProtectedRoute />}>        {/* only for logged-in users */}
    <Route element={<AppLayout />}>           {/* the frame with the sidebar */}
      <Route path="/board" … /> <Route path="/dashboard" … />
      <Route path="/tasks" … /> <Route path="/people" … />
    </Route>
  </Route>

  <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

- **`<Routes>`** looks at the URL and renders the **one branch** that matches best.
- **`<Route path element>`**: "if the URL is `path`, render `element`".
- **Pathless routes** (`<Route element={…}>` with no `path`) are **layout routes**. They never match a URL on
  their own; they wrap their children. The child renders where the layout puts `<Outlet />`.
- **Nesting** means: for `/tasks` the router renders `ProtectedRoute` → `AppLayout` → `TasksPage`, each inside
  the previous one's `<Outlet />`.
- **`*`** matches anything. React Router ranks by how specific a route is, so `*` only wins when nothing else matches.
- **`<Navigate replace />`** redirects while rendering. `replace` swaps the current history entry instead of
  adding one, so the Back button doesn't land on a page that immediately sends you forward again.

**The router matches first, then renders.** It finds the whole matching branch, then renders it from the top.

### `src/components/AppLayout/AppLayout.tsx` — the shared frame

- Mantine `AppShell` with a header (phones only), a 240px navbar (sidebar) and the main area.
- `useDisclosure()` gives `[opened, { toggle, close }]` for the phone drawer.
- `navbar.collapsed.mobile: !opened` hides the drawer on phones until the burger is tapped.
- `<AppShell.Main><Outlet /></AppShell.Main>`: the matched page appears here.
- When you click between pages, **AppLayout stays mounted**; only the Outlet's child changes.

### `src/components/Sidebar/Sidebar.tsx`

- `links` array → `.map()` → one Mantine `NavLink` per page, `key={link.to}` (stable and unique).
- `component={RouterNavLink}` is Mantine's **polymorphic** prop: Mantine's look, React Router's behaviour.
  The router link renders a real `<a href>`, but intercepts the click (`preventDefault`) and changes the URL
  with the History API, so the page doesn't reload.
- `active={pathname.startsWith(link.to)}`: `useLocation()` gives the current URL; the link is highlighted
  for its page **and its sub-pages** (later `/tasks/123` keeps "Tasks" highlighted). `===` would not.
- `.link[data-active]` in the CSS Module styles the active item as the Figma's grey pill.
- **Log out** button: see Step 2.

### `src/components/ProtectedRoute/ProtectedRoute.tsx`

```tsx
const token = useAuthStore((state) => state.token);
const location = useLocation();
if (!token) {
  return <Navigate to="/login" replace state={{ from: location }} />;
}
return <Outlet />;
```

- **Decides during render.** With no token it returns `<Navigate>` instead of the Outlet, so no protected
  component ever renders, mounts, or fires a request.
- `state={{ from: location }}` invisibly carries "where you were going" to `/login`.
- **History:** this file was trap **T1**. It first redirected inside `useEffect`, which runs *after* the
  page has rendered and painted, so the protected page flashed. You found it by reasoning.

### `src/components/GuestRoute/GuestRoute.tsx` — the mirror guard

- With a token, it sends the user into the app: to `location.state.from` (the remembered page, including
  `?search`) or to `HOME_PATH`.
- With no token, it renders `<Outlet />` (the login page).
- `isRedirectState(state: unknown): state is RedirectState` is a **type guard**: `location.state` could be
  anything, so we check its shape before trusting it.
- **Why it exists:** you found that pressing Back after logging in showed the login form to a logged-in user.
- **Why the redirect lives only here (not also in LoginPage):** two redirects would **race**, and the last one
  would win, sometimes `/board` instead of the remembered page. One decision-maker means no race.

### `src/routes.ts`

`export const HOME_PATH = '/board';` — written once, used by `App.tsx`, `GuestRoute` and the 404 page.

### `src/pages/NotFound/NotFoundPage.tsx`

Outside the layout, so no sidebar. Has its own `<main>` landmark and a button (`component={Link}`) back home.

---

## 4. Step 2 — login and logout

### `src/store/authStore.ts` — the token (Zustand)

```ts
const TOKEN_KEY = 'tasktide.token';

export const useAuthStore = create<AuthState>()((set) => ({
  token: sessionStorage.getItem(TOKEN_KEY),
  login: (token) => { sessionStorage.setItem(TOKEN_KEY, token); set({ token }); },
  logout: () => { sessionStorage.removeItem(TOKEN_KEY); set({ token: null }); },
}));
```

- **Starting value** runs once when the file loads, before React renders. After F5, the token comes back
  from `sessionStorage`. That's why the guard knows the answer on the first render.
- **`sessionStorage`** survives a refresh but is deleted when the tab closes. The brief asks for exactly
  that ("kept only for the session"). `localStorage` would keep the token forever.
- **`login` and `logout` each change two places:** the sticky note (`sessionStorage`) and the store (`set`).
  `set` makes every subscribed component re-render. Skip `removeItem` in `logout` and the token would come
  back after the next refresh.
- **Selectors:** `useAuthStore((state) => state.token)` subscribes to just that field.
- **Outside React:** `useAuthStore.getState().token` reads the store without a hook (used in `api/client.ts`).

### `src/api/auth.ts` — `verifyToken(token)`

- Trims the token. If it's empty, it throws **before** any request. GoREST answers **200 to a request with no
  token** (public sample data), so an empty token would otherwise look valid. You found this.
- Calls `apiFetch('/tasks', { token: trimmed, query: { 'page[size]': 1 } })`. The `token` option makes the
  client send *this* token, not the empty stored one.
- A 401 becomes "GoREST did not accept that token"; a 403 becomes "isn't allowed to read tasks". Network
  errors keep their own message. `{ cause: error }` keeps the original error attached for debugging.
- It returns `Promise<void>`: **resolving** means "valid", **throwing** means "not valid, here's why".

### `src/pages/Login/LoginPage.tsx`

- **Local state** (`useState`): `token` (what's typed), `error` (message or `null`), `isSubmitting`.
- **Controlled input:** `value={token}` + `onChange` → `setToken`. React owns the value.
- **`<form onSubmit>`** + `<Button type="submit">`: Enter in the field also submits.
- **`handleSubmit`:**
  1. `event.preventDefault()` stops the browser's default "reload the page" submit.
  2. Trims, then runs the empty check (shows the error with no request).
  3. `setIsSubmitting(true)` shows a spinner and disables the button (no double submit).
  4. `await verifyToken(trimmed)`. If it throws, JavaScript jumps to `catch` and **skips `login()`**.
  5. `login(trimmed)` saves the token. `GuestRoute` sees it and redirects.
  6. `catch (err)`: `err` is `unknown`; `err instanceof Error ? err.message : '…'` shows a readable message.
  7. `finally` always stops the spinner.
- `PasswordInput` hides the token on screen; `error={error}` shows the message **under the field**.
- `label` gives the input an accessible name. A placeholder alone disappears when you type.

### Logout — `Sidebar.tsx`

```ts
const logout = useAuthStore((state) => state.logout);
const queryClient = useQueryClient();
function handleLogout() { logout(); queryClient.clear(); }
```

- `logout()` clears the token, so `ProtectedRoute` redirects to `/login` (no `navigate()` needed).
- `queryClient.clear()` empties every cached GoREST answer, so the next person on this tab never sees
  the previous user's tasks.
- `useQueryClient()` returns the same client `main.tsx` provides.

---

## 5. Step 3 — the API layer and types

### Why an API layer at all?

Without it, every page would build URLs, attach the token, and handle errors itself. Change the base URL
or the error handling, and you'd edit ten files. With it, pages just call `getTasks(filters)`.

### `src/api/types.ts`

Written from GoREST's OpenAPI spec (`/public/v3/openapi.json`) and checked against a live response.

```ts
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type Task = { id: string; title: string; status: TaskStatus; priority: TaskPriority;
                     due_on: string | null; user_id: string | null; user?: User | null; read_only: boolean; … };
export type Page<T> = { data: T[]; meta: PageMeta };
export type PageMeta = { has_more: boolean; next_cursor: string | null; total: number | null };
```

- **Union of string literals** (`'todo' | 'in_progress' | 'done'`): TypeScript rejects any other string.
- **`string | null`**: GoREST sends `null` for "no due date" or "unassigned". The type forces us to handle it.
- **`user?:`** the `?` means the field may be missing. It's only there when we ask for `include=user`.
- **Generic `Page<T>`**: one type for every list. `Page<Task>` has `data: Task[]`; later `Page<User>` has
  `data: User[]`. `T` is a placeholder filled in where it's used.
- **Real response** (shortened):
  ```json
  { "data": [ { "id": "019e…", "title": "Review the API token page (4)", "status": "todo",
                "priority": "low", "due_on": null, "user_id": "019c…", "read_only": true,
                "user": { "id": "019c…", "name": "Ayaan Khan", … } } ],
    "meta": { "has_more": true, "next_cursor": "eyJ2…", "total": 835 } }
  ```

### `src/api/client.ts` — `apiFetch<T>` and `ApiError`

**`ApiError`**

```ts
export class ApiError extends Error {
  readonly status: number;      // HTTP status, or 0 for "no response at all"
  readonly code: string | undefined;  // GoREST's machine-readable code, e.g. "unauthorized"
  constructor(status, message, code?) { super(message); this.name = 'ApiError'; … }
}
```

- `extends Error` means it's still an `Error` (has `message`), so the login page and `catch` blocks work
  unchanged, but it also carries `status`. That lets other code say `error.status === 401`.
- `super(message)` calls `Error`'s constructor. Fields are assigned in the body rather than as
  `constructor(public status)` because our TypeScript setting `erasableSyntaxOnly` forbids that shortcut.

**`apiFetch<T>(path, options)`**, step by step:

1. **Token:** `options.token ?? useAuthStore.getState().token`. `??` means "use the left side unless it's
   `null`/`undefined`". Normally the stored token; at login, the one being checked.
2. **URL:** `new URL(BASE_URL + path)`, then each `query` entry is added with `url.searchParams.set`.
   Empty values (`undefined`, `null`, `''`) are skipped. So "All" sends no `filter[status]` at all, and
   an empty search sends no `search` (GoREST rejects an empty `search`). `URLSearchParams` encodes
   `[`/`]` as `%5B`/`%5D`, which GoREST accepts (checked with `curl`).
3. **Headers:** `Accept: application/json` always; `Authorization: Bearer <token>` only if there is a token;
   `Content-Type: application/json` only when sending a body (for later steps).
4. **`try { await fetch(…) } catch { throw new ApiError(0, "Couldn't reach GoREST…") }`.** `fetch` only
   throws when there is **no response at all** (offline, DNS, CORS).
5. **`if (!response.ok) throw await toApiError(response)`.** A 401/404/422/500 is a *response*, so `fetch`
   doesn't throw for it. We must check `response.ok` (true for 200–299) ourselves.
6. **`return (await response.json()) as T`.** `json()` returns untyped data; `as T` is the one place we
   tell TypeScript "trust this to be a `T`". It's the boundary between "any JSON" and our types.

**`toApiError(response)`** reads GoREST's error body. GoREST uses "Problem Details":
`{"code":"unauthorized","detail":"The token is unknown or revoked.","status":401,"title":"Unauthorized"}`.
It prefers `detail`, then `title`, then a generic message. If the body isn't JSON, the inner `try/catch`
falls back to the status alone.

**Why a generic `<T>`?** The same function returns `Page<Task>` for the list and could return `Task` for one
task later. The caller says which: `apiFetch<Page<Task>>('/tasks')`.

### `src/api/queryClient.ts` — the cache's global rules

```ts
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        useAuthStore.getState().logout();
        queryClient.clear();
      }
    },
  }),
  defaultOptions: { queries: { staleTime: 30_000, retry: (failureCount, error) => … } },
});
```

- **Global 401 handling:** if any query gets a 401 (the token expired or was revoked while you were using
  the app), we log out and clear the cache. `ProtectedRoute` then sends you to `/login` *with* `from`, and
  after logging in, `GuestRoute` brings you back to the same page.
- **`staleTime: 30_000`**: data is "fresh" for 30 seconds. Switching back to a filter you just viewed
  shows the cached answer instantly, without a request.
- **`retry`**: 4xx errors (bad token, bad filter) won't fix themselves, so they aren't retried. Network
  and 5xx errors are retried up to twice.
- It moved out of `main.tsx` into `api/` because it now contains API rules (it imports `ApiError`).

---

## 6. Step 4 — the Tasks list

### `src/api/tasks.ts`

```ts
export type TaskFilters = { status: TaskStatus | null; search: string };

export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters: TaskFilters) => ['tasks', 'list', filters] as const,
};

export function getTasks(filters: TaskFilters): Promise<Page<Task>> {
  return apiFetch<Page<Task>>('/tasks', { query: {
    'filter[status]': filters.status, search: filters.search,
    include: 'user', 'page[size]': PAGE_SIZE, 'page[count]': true } });
}

export function useTasks(filters: TaskFilters) {
  return useQuery({ queryKey: taskKeys.list(filters), queryFn: () => getTasks(filters),
                    placeholderData: keepPreviousData });
}
```

- **`getTasks`** is a plain async function: no React. It only knows how to ask GoREST.
- **Query parameters** (from GoREST's spec):
  - `filter[status]=todo` → only that status (omitted for "All")
  - `search=login` → case-insensitive text search (omitted when empty)
  - `include=user` → embeds the assignee in each task, so no second request for names
  - `page[size]=25` → 25 tasks per page
  - `page[count]=true` → adds `meta.total` (used for "Showing 25 of 835")
- **`useTasks`** wraps it in TanStack Query: caching, loading/error flags, retries, refetching.
- **The query key includes the filters.** TanStack Query caches one answer *per key*. `['tasks','list',{status:'todo',search:''}]`
  and `['tasks','list',{status:'done',search:''}]` are different keys, so changing a filter fetches new
  data, and going back shows the cached answer. If the key were just `['tasks']`, every filter would share
  one cache entry and you'd see the wrong (stale) list.
- Keys are compared by **value**, not by object identity, so a new `filters` object with the same values
  each render is the same key.
- **`taskKeys`** builds keys in one place. Later, after creating or deleting a task,
  `invalidateQueries({ queryKey: taskKeys.all })` will refresh every task list at once, because
  `['tasks']` is the start of all of them.
- **`as const`** makes the array type exact (`readonly ['tasks','list',TaskFilters]`) instead of `string[]`.
- **`placeholderData: keepPreviousData`**: when the filter changes, keep showing the old rows (with
  "updating…") until the new ones arrive, instead of flashing the skeleton.

### `src/hooks/useTaskFilters.ts` — filters in the URL

- `useSearchParams()` (React Router) gives the URL's query string as an object, plus a setter.
- **Reading:** `searchParams.get('status')` → validated with `isTaskStatus` (the URL could say
  `?status=banana`; anything unknown counts as "All"). `searchParams.get('q') ?? ''` gives the search.
- **Writing:** `setParam(key, value)` copies the current params (`new URLSearchParams(previous)`), sets or
  deletes **one** key, and keeps the others. `{ replace: true }` stops every filter change piling up in
  history.
- **`useCallback`** keeps `setStatus`/`setSearch` the **same function** between renders. The page uses
  `setSearch` inside a `useEffect` dependency list; a new function every render would make that effect run
  every render.
- **Why the URL and not `useState`?** Refresh keeps the filters, you can share the link, and Back/Forward
  work. This is "URL as state".

### `src/hooks/useDebounce.ts`

```ts
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    setTimeout(() => setDebounced(value), delay);
  }, [value, delay]);
  return debounced;
}
```

- **The idea of debouncing:** wait until the user *pauses* typing before acting, so typing "login" doesn't
  send five requests (`l`, `lo`, `log`, …).
- **How this code works:** whenever `value` changes, the effect runs and starts a timer; when the timer
  fires (after `delay` ms), it copies `value` into `debounced`. The component re-renders with the new
  `debounced` value.
- **Generic `<T>`:** works for strings, numbers, anything.
- The trap register lists this file, so read it with a critical eye.

### `src/utils/tasks.ts` — pure helpers

- `todayString()` → `"2026-12-18"` in the user's time zone (dayjs).
- `isOverdue(task, today)` → `status !== 'done' && due_on !== null && due_on < today`. Comparing
  `"YYYY-MM-DD"` strings with `<` works because that format sorts like dates.
- `formatDue("2026-12-15")` → `"Dec 15"`. `initials("Ravi Varma")` → `"RV"`.
- **Pure functions** (same input → same output, no side effects) are the easiest code to reason about and test.

### `src/components/TaskBadges/TaskBadges.tsx`

`StatusBadge` and `PriorityBadge`. `Record<TaskStatus, string>` maps each status to its label and colour.
`Record<K, V>` forces an entry for **every** key: add a new status to the type and this file fails to build
until you add its label. That's TypeScript catching a bug for you.

### `src/pages/Tasks/TasksPage.tsx` — the page

**Data flow inside the page:**

```text
URL ?status=todo&q=login
   │  useTaskFilters()
   ▼
filters = { status: 'todo', search: 'login' }
   │  useTasks(filters)
   ▼
{ data, isPending, isError, error, isFetching, refetch }
   │
   ▼
tasks = data?.data ?? []           ← the rows
total = data?.meta.total           ← "of 835"
overdueCount = tasks.filter(isOverdue).length   ← derived, never stored
```

**Search box:**

```tsx
const [searchText, setSearchText] = useState(filters.search);   // what's typed, every keystroke
const debouncedSearch = useDebounce(searchText, 300);            // what's typed, after a pause
useEffect(() => {
  if (debouncedSearch.trim() !== filters.search) setSearch(debouncedSearch);
}, [debouncedSearch, filters.search, setSearch]);
```

- The input is **controlled** by `searchText` so typing feels instant.
- Only the **debounced** value goes into the URL, and only if it's **different** from what's already
  there. Without that `if`, writing the URL would change `filters.search`, re-run the effect, write
  again… a loop.
- `useEffect` is right here because we're syncing React state *to something outside the component*:
  the URL.

**Status tabs:** `SegmentedControl` with `value={filters.status ?? 'all'}`. `handleStatusChange` finds the
matching tab (no `as` cast) and calls `setStatus(null)` for "All".

**The URL row:** `location.pathname + location.search`, as in the Figma. It makes "filters live in the URL"
visible.

**The four states of the list:**

| State | How we know | What shows |
| --- | --- | --- |
| Loading (first time) | `isPending` | 6 skeleton rows |
| Error | `isError` | Red alert with `error.message` and **Try again** (`refetch()`) |
| Empty | loaded and `tasks.length === 0` | "No tasks match these filters" + **Clear filters** |
| Data | loaded with rows | Table + footer "Showing X of Y matching tasks" + overdue badge |
| Refreshing | `isFetching` (with old rows kept) | "· updating…" in the footer |

**Rows:** `tasks.map((task) => <TaskRow key={task.id} … />)`. The key is the task's **id**: stable and
unique. An index would be wrong, because when a filter changes, row 0 becomes a different task, and React
would reuse the wrong row's DOM. The skeleton rows use an index on purpose: they never reorder.

**Overdue count = derived data.** It's computed from `tasks` on every render. If it were stored in
`useState`, it would need a `useEffect` to keep in sync, and the two could disagree for a render. "Calculate,
don't store."

**Phone width:** `Table.ScrollContainer minWidth={720}` lets the table scroll sideways; the toolbar wraps.

---

## 7. One request from start to finish

You click **Done** on `/tasks`:

1. `SegmentedControl` calls `handleStatusChange('done')` → `setStatus('done')`.
2. `useTaskFilters` writes the URL: `/tasks?status=done` (`replace`).
3. React Router re-renders `TasksPage`; `filters` is now `{ status: 'done', search: '' }`.
4. `useTasks(filters)` → new query key `['tasks','list',{status:'done',search:''}]`.
5. Not in the cache (or stale) → TanStack Query calls `getTasks(filters)`. Meanwhile `keepPreviousData`
   keeps the old rows on screen and `isFetching` shows "updating…".
6. `getTasks` → `apiFetch('/tasks', { query: … })`.
7. `apiFetch` reads the token from Zustand, builds
   `https://gorest.co.in/public/v3/tasks?filter%5Bstatus%5D=done&include=user&page%5Bsize%5D=25&page%5Bcount%5D=true`,
   adds `Authorization: Bearer …`, calls `fetch`.
8. GoREST answers 200 with `{ data: [...], meta: {..., total} }` → `apiFetch` returns it as `Page<Task>`.
9. TanStack Query stores it under that key and re-renders `TasksPage` with `data`.
10. The table maps `data.data` to rows, the footer shows the total, the overdue count is recalculated.

Refresh the page now: the URL still says `?status=done`, so steps 3–10 run again with the same filter.

---

## 8. What can go wrong, and what happens

| Situation | Where it's caught | What the user sees |
| --- | --- | --- |
| Empty or spaces-only token | `LoginPage` (and `verifyToken`) | "Please enter your GoREST token." No request sent |
| Wrong token at login | `verifyToken` (401) | "GoREST did not accept that token…" under the field |
| Token without task permission | `verifyToken` (403) | "That token isn't allowed to read tasks…" |
| Offline / GoREST unreachable | `apiFetch` `catch` → `ApiError(0)` | Login: "Couldn't reach GoREST…"; Tasks: red alert + Try again (after 2 retries) |
| Token revoked while using the app | `queryClient` `onError` (401) | Logged out, sent to `/login`, returned to the same page after logging in |
| Bad filter value sent to GoREST (400) | `apiFetch` → `ApiError(400)` | Red alert with GoREST's message (no retries). The URL is validated first, so this shouldn't happen |
| Too many requests (429) | `apiFetch` → `ApiError(429)` | Red alert with GoREST's message |
| GoREST server error (5xx) | `apiFetch` → `ApiError(5xx)` | Retried twice, then the red alert |
| `?status=banana` in the URL | `isTaskStatus` | Treated as "All" |
| No tasks match | `TasksPage` | Empty state + Clear filters |

---

## 9. Concepts glossary

- **Component:** a function that returns JSX.
- **Props:** a component's inputs.
- **State:** a component's memory (`useState`); changing it re-renders.
- **Hook:** a `use…` function that lets a component use React features. Only call hooks at the top level
  of a component or another hook.
- **Controlled input:** React holds the value (`value` + `onChange`).
- **`useEffect`:** run code *after* render, to sync with something outside React (timers, the URL,
  subscriptions). It re-runs when a value in its dependency array changes. Its optional return value is a
  **cleanup function** that React runs before the next run and on unmount.
- **`useCallback`:** keep the same function between renders.
- **Derived data:** a value calculated from existing state/props during render, never stored.
- **Server state vs client state:** see section 1.
- **Query key:** TanStack Query's cache address for one piece of server data. It must contain everything
  the request depends on.
- **`staleTime`:** how long cached data counts as fresh (no refetch).
- **`keepPreviousData`:** show the previous key's data while the new key loads.
- **Invalidation:** marking cached data stale so it refetches (used after mutations, later steps).
- **Layout route / `<Outlet />`:** a parent route that renders a frame; the child renders in the Outlet.
- **`replace` navigation:** overwrite the current history entry.
- **URL as state:** keeping UI state (filters) in the query string.
- **Debounce:** wait until a value stops changing before acting on it.
- **async/await:** `async` functions return Promises; `await` pauses until one settles.
- **try/catch/finally:** catch thrown errors; `finally` always runs.
- **Promise resolve/reject:** a normal return resolves; a `throw` rejects.
- **Generic (`<T>`):** a type placeholder filled in where the function or type is used.
- **Union type:** `'a' | 'b'`. **Type guard:** a function returning `value is X`. **`unknown`:** "could be
  anything, prove it first" (the safe opposite of `any`).
- **`??` (nullish coalescing):** use the right side only if the left is `null`/`undefined`.
- **`?.` (optional chaining):** `task.user?.name` gives `undefined` instead of crashing when `user` is missing.
- **CSS Modules:** `.module.css` class names are made unique per file, so styles can't leak.
- **Mantine CSS variables:** `var(--mantine-spacing-md)`, `var(--mantine-color-gray-2)` instead of hard-coded values.

---

## 10. Questions a reviewer may ask (with answers)

**Routing**

- *Why is `ProtectedRoute` a layout route instead of wrapping each page?*
  One guard protects every child route; adding a page means adding one `<Route>` inside it.
- *Why `<Navigate>` and not `useEffect` + `navigate()` in the guard?*
  `useEffect` runs after render and paint, so the protected page would flash and mount (and fetch) first.
  Returning `<Navigate>` decides during render. (This was trap T1.)
- *What does `replace` do and why use it on redirects?*
  It overwrites the current history entry, so Back doesn't land on a page that bounces you forward again.
- *What happens if a logged-in user opens `/login`?*
  `GuestRoute` redirects them to the remembered page or `HOME_PATH`.
- *How does login send you back to the page you wanted?*
  `ProtectedRoute` passes `state={{ from: location }}`; `GuestRoute` reads it (checked with a type guard)
  after the token is saved.

**Auth / client state**

- *Where is the token stored and why there?*
  In Zustand (for React) and `sessionStorage` (to survive a refresh). Session-only by the brief; never in
  `.env`, code, or `localStorage`.
- *How do you validate the token?*
  `GET /tasks?page[size]=1` with the token. 2xx means valid; 401 invalid; 403 no permission. Empty tokens are
  refused before the request, because GoREST returns 200 to anonymous requests.
- *What does logout do?*
  Clears the token from the store and `sessionStorage`, clears the TanStack Query cache, and
  `ProtectedRoute` redirects to `/login`.
- *Why clear the query cache on logout?*
  So the next user on that tab never sees the previous user's cached data.

**API layer**

- *Why one `apiFetch` function?*
  One place for the base URL, the token header and error handling. Pages never call `fetch`.
- *Does `fetch` throw on a 404 or 401?*
  No. It only throws when there's no response. We check `response.ok` and throw `ApiError` ourselves.
- *Why a custom `ApiError` class?*
  It's still an `Error` (has `message`) but also carries `status`, so code can react to 401 specifically.
- *Where's the 401-expired-token handling?*
  `queryClient`'s `QueryCache.onError`: logout + clear cache.
- *Why not retry 4xx errors?*
  A wrong token or bad filter won't succeed on a second try; retrying just delays the error message.
- *Why `as T` after `response.json()`?*
  `json()` is untyped; this is the single boundary where we declare the shape. Everything after it is typed.

**TanStack Query**

- *What is the query key for the tasks list and why does it include the filters?*
  `['tasks','list', filters]`. Each filter combination is its own cache entry; without the filters in the
  key, changing a filter would show the old list.
- *What's the difference between `isPending` and `isFetching`?*
  `isPending`: no data yet (first load). `isFetching`: a request is in flight, even if old data is showing.
- *What does `keepPreviousData` do?*
  Keeps the previous filter's rows visible while the new ones load, instead of flashing a skeleton.
- *What does `staleTime` do?*
  Data younger than 30 s is served from the cache without refetching.

**URL state / filters**

- *Why are filters in the URL and not in `useState`?*
  Refresh keeps them, links can be shared, Back/Forward work.
- *What if someone types `?status=banana`?*
  `isTaskStatus` rejects it, and the page shows "All".
- *Why debounce the search?*
  To avoid one request per keystroke; only search after the user pauses.
- *Why does the search effect compare before writing?*
  Writing the URL changes `filters.search`, which re-runs the effect; without the comparison it would loop.

**Derived data / lists**

- *How is the overdue count calculated?*
  `tasks.filter((t) => isOverdue(t, today)).length` on every render. Not stored in state, so it can't go
  out of sync.
- *What counts as overdue?*
  Not done, has a due date, and the due date is before today (user's time zone).
- *Why `key={task.id}` and not the index?*
  Ids are stable when the list is filtered or reordered; indexes aren't, so React would reuse the wrong rows.

**HTML / CSS**

- *Why is Log out a `<button>` but the nav items `<a>`?*
  Links go somewhere (a URL); buttons do something (an action).
- *Why `<form onSubmit>` on login?*
  Enter submits, and it's the semantic way to submit; `preventDefault` stops the page reload.
- *Why a `label` when there's a placeholder?*
  Accessible name for screen readers, clickable, always visible.
- *Why CSS Modules + Mantine variables?*
  Scoped class names, no leaking styles; the theme controls colours and spacing everywhere.
- *How does the account row push Log out to the right?*
  The text block has `flex: 1`, so it takes all free space.

**Edge cases you thought of (worth mentioning!)**

- Empty/whitespace token would "log in" via GoREST's public 200 → refused before the request.
- Leading spaces in a pasted token would break the header → trimmed once, used everywhere.
- `useEffect` redirect would flash the protected page → found T1.
- Back after login showed the login form → added `GuestRoute`.

---

## 11. Browser test checklist

Use **Chrome**, with DevTools open (F12). Clear the Network tab (🚫) before each test. **Never** screenshot or
share your token.

### Step 1 — routes

| # | Do this | Expected |
| --- | --- | --- |
| 1 | Logged in, open `localhost:5173/` | Lands on `/board` |
| 2 | Click Dashboard, Board, Tasks, People | Only the main area changes; the active item is a grey pill |
| 3 | On `/tasks`, press F5 | Still on `/tasks` |
| 4 | Open `/banana` | "Page not found", no sidebar; button goes home |
| 5 | Phone width (Ctrl+Shift+M), tap the burger, tap a link | Drawer opens, navigates, closes |

### Step 2 — login / logout

| # | Do this | Expected |
| --- | --- | --- |
| 6 | Logged out, open `/tasks` | Login page |
| 7 | Submit empty, then only spaces | "Please enter your GoREST token." under the field; **no** request in Network |
| 8 | Submit `abc123` | Spinner, then "GoREST did not accept that token…"; typing clears the error |
| 9 | Logged out, open `/tasks?status=todo`, log in with your real token | Lands on `/tasks?status=todo` |
| 10 | Press Back | Doesn't show the login form |
| 11 | Logged in, open `/login` | Redirected into the app |
| 12 | Click Log out | `/login`; Application → Session Storage has no `tasktide.token`; the TanStack devtools (palm-tree button) list is empty |

### Step 3 — API layer

| # | Do this | Expected |
| --- | --- | --- |
| 13 | On `/tasks`, Network → click the `tasks?…` request → Headers | Request URL contains `filter%5Bstatus%5D` (when a status is picked), `include=user`, `page%5Bsize%5D=25`, `page%5Bcount%5D=true`; Request Headers contain `Authorization: Bearer …` (**don't share this**) |
| 14 | DevTools → Network → set throttling to **Offline**, then click a different status tab | After a few seconds: red "Couldn't load tasks" alert with "Couldn't reach GoREST…" and **Try again**. Set back to "No throttling", click Try again → the list loads |
| 15 | Logged in, in Application → Session Storage, edit `tasktide.token` to `wrong`, refresh `/tasks` | Sent to `/login` (the 401 logs you out). Log in again → back on `/tasks` |

### Step 4 — Tasks list

| # | Do this | Expected |
| --- | --- | --- |
| 16 | Open `/tasks` | Skeleton rows, then a table: title (+ "Sample" badge for GoREST's sample data), status, priority, assignee with initials, due date |
| 17 | Look at the footer | "Showing 25 of N matching tasks (first page)" and an "N overdue" badge |
| 18 | Click **To do**, **In progress**, **Done**, **All** | URL changes to `?status=todo` etc.; the URL row under the filters shows it; the list changes; "updating…" while loading |
| 19 | Pick **Done**, press F5 | Still filtered to Done after refresh |
| 20 | Click **To do**, then **Done**, then **To do** again (within 30 s) | The second "To do" shows instantly: no new request in Network (cached) |
| 21 | Type `review` in search slowly, then stop | URL gains `&q=review`; list filters |
| 22 | Clear the search, then type `login` quickly and watch the Network tab | Note how many `tasks?…` requests appear |
| 23 | Refresh with a search in the URL | The search box is pre-filled and the list is filtered |
| 24 | Search `zzzzzz` | "No tasks match these filters" + Clear filters → resets URL and list |
| 25 | Open `/tasks?status=banana` | Shows "All" |
| 26 | Open React Query devtools (palm tree) | One `["tasks","list",{…}]` entry per filter combination you've visited |
| 27 | Find an overdue task (red "Overdue · date") | It's not Done and its date is before today; the footer count equals the number of red rows |
| 28 | Phone width on `/tasks` | Tabs and search wrap; the table scrolls sideways |

---

## 12. Not done yet / known limitations

- **Load more** (cursor paging with `meta.next_cursor`) — deliberately out of scope today. Only the first
  25 tasks show; the footer says "(first page)".
- **Overdue count covers the loaded rows only** (the first 25), because it's derived from what's on screen.
  With Load more it will grow as more pages load. A count of *all* overdue tasks would need its own request.
- **Priority and Assignee filters**, the **New task** button, edit/delete, task detail, Board, Dashboard,
  People — later steps.
- **Icons** (`@tabler/icons-react`) — waiting for your decision; Log out is text for now; no search icon.
- **Sidebar search box** from the Figma — not built.
- If you press Back to a different `?q=`, the search box keeps what you typed (the URL wins only on load).
- Not deployed yet (Step 10), so the PR's "Deployed link" is empty.

---

## 13. Security checklist

- The token is only typed into the login form, stored in `sessionStorage` + Zustand, and sent in the
  `Authorization` header. It's never logged, never in code, `.env`, `REPORT.md`, this file, or commits.
- `git grep -i bearer` should only show the header code (`Bearer ${token}`) and documentation text,
  never a real token value.
- `.gitignore` excludes `.env*` and `.claude/`.
