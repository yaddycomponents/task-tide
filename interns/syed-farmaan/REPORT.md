# TaskTide — Report (Track B)

## Part 1 — Written by me (the intern)

### My plan
<!-- How I planned the project with AI before writing code: the breakdown, the order, the structure. -->

### Step by step
<!-- Each main step, the prompts I used, what I kept or changed, and why. -->

### Hiccups and breakages
<!-- What broke, how I found it, how I fixed it. -->

### What I learned

## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/components/ProtectedRoute/ProtectedRoute.tsx | Session 1 | Yes, session 2 | "ProtectedRoute uses useEffect and returns Outlet immediately. Since useEffect runs after rendering, could the protected page briefly appear before the redirect?" |

### Sessions

#### Session 1 — 2026-12-17

**1. Setup (Phase 1)**
- **Intern asked:** "Please read the AGENTS.md instructions in this project and introduce yourself. Ask me your initial setup questions before making any code changes. Don't modify any files yet." Then answered the setup questions: comfort React 3, React Router 3, TanStack Query 1 (out of 5).
- **Intern's plan:** none needed (setup is not graded)
- **What I did:** used the existing Vite react-ts scaffold in the repo root; installed Mantine (core, hooks, dates, notifications), dayjs, react-router, @tanstack/react-query (+ devtools), zustand, postcss-preset-mantine, postcss-simple-vars; added `postcss.config.cjs`, `src/theme.ts`, Inter font in `index.html`; wrapped the app in `QueryClientProvider`, `MantineProvider` and `Notifications` in `src/main.tsx`; created `src/api`, `components`, `pages`, `store`, `hooks` with one-line `index.ts` notes; built the `AppShell` with `src/components/Sidebar/` (logo, nav links, account box; burger on phones); removed Vite demo files; added `.env*` to `.gitignore`, README stub (Track B), this report
- **Concepts:** none graded (setup)
- **Intern's decision:** n/a
- **Intern explained back:** n/a
- **Questions they asked:** none
- **Evidence:** none collected (setup)
- **Trap planted:** none (no traps in setup)

**2. Routes, layout route and 404 (Phase 2, Step 1, part 1)**
- **Intern asked:** "Like I am kind of not that deep in concepts, so teach me what I am wrong in."
- **Intern's plan:** "I'll use the our group Godot dashboard and ask people routes and have the login page and the follow page separately and group them separately. And I will use the sidebar component in the sidebar group … I will not render the login page and the sidebar in the login page and the for page. … I'll route it in a way that it gets routed using the which or button which user touches … I'll take the what parameter from the URL" (voice-typed; I read it as: group board, dashboard, tasks, people with the sidebar; keep login and 404 outside)
- **What I did:** confirmed the grouping idea (a layout route); corrected that the URL, not the button, decides the page, and that URL params are for data like a task id. Wrote `src/components/AppLayout/AppLayout.tsx` (AppShell + `<Outlet />`), switched `Sidebar.tsx` to router links with an active state, added placeholder pages in `src/pages/`, `NotFoundPage`, the route tree in `App.tsx`, `BrowserRouter` in `main.tsx`
- **Concepts:** layout routes, `<Outlet />`, catch-all `*` route, redirect with `<Navigate replace />`
- **Intern's decision:** accepted
- **Intern explained back:** partly. Asked to walk through what happens on `/tasks`: "The React router first sees the /tasks and routes it to the main parent component, and after the parent component is rendered, it checks whether there are any child in that, and if there is any child, both of them gets rendered". Got parent and child rendering together; had the order as render-then-look-for-children (router matches the full branch first) and called `/tasks` the parent
- **Questions they asked:** asked to be told what was wrong in their plan
- **Evidence:** routing plan: grouping pages with the sidebar and keeping login and 404 outside (correct); "routed using the button which user touches" (wrong: the URL decides)
- **Trap planted:** none

**3. Step 1 walkthrough (no code changed)**
- **Intern asked:** reported test results ("if I open the localhost 5173, I end up at /board route … only the main area changes … I am still on task if I refresh … I'm seeing a page called page not found and there is no sidebar there"), then pasted a request: "Walk me through the code file by file … Do not modify any files … ask me a few questions to check whether I understood"
- **What I did:** line-by-line walkthrough of `main.tsx`, `App.tsx`, `AppLayout.tsx`, `Sidebar.tsx`, the placeholder pages; asked three check questions (does Sidebar remount between pages; `startsWith` vs `===`; why `<a>` not `<button>`)
- **Intern explained back:** not yet: the three check questions are unanswered; intern replied "I have understood the Step 1 routing implementation"
- **Evidence:** ran all four route checks and reported each result accurately

**4. Protected routes and token store (Phase 2, Step 1, part 2)**
- **Intern asked:** (pasted) "Before we move on, I want to verify the ProtectedRoute requirement from the project plan. Please inspect the current code and tell me: 1. Is there a ProtectedRoute component implemented? …" Later (pasted): "Complete the Zustand authentication store … Implement ProtectedRoute using the authentication store. Wrap AppLayout and its four child routes inside ProtectedRoute, keeping /login, / and * outside … Do not implement the actual login API flow or tasks list yet."
- **Intern's plan:** guard placement: "I'd wrap the app layout using the protected route … the / login page will be outside of the protected route, so that like it doesn't needed to log in". Token store, first attempt: "I guess we should write a login function and check whether the token is similar or not … I'm not sure. I haven't worked with it."
- **What I did:** confirmed no guard existed; explained the store (GoREST validates the token, not the app; React state is lost on refresh; `sessionStorage` survives a refresh but not closing the tab); gave a Zustand skeleton with three TODOs. Intern wrote TODO 1 and TODO 2; I wrote `logout`. Added `src/store/authStore.ts`, `src/components/ProtectedRoute/ProtectedRoute.tsx`, and wrapped `AppLayout` in `ProtectedRoute` in `App.tsx`
- **Concepts:** client state (Zustand), `sessionStorage`, protected routes, nested layout routes
- **Intern's decision:** accepted
- **Intern explained back:** partly: wrote the code for TODO 1 and 2 after the explanation; `logout` not yet explained back
- **Questions they asked:** "what do you mean by how does the store get the token back? So kindly elaborate."
- **Evidence:** guard placement, `/login` outside the guard (correct). Store design: first idea was to compare tokens (wrong: GoREST validates). Wrote `token: sessionStorage.getItem('token')` (correct). Wrote `sessionStorage.setItem(TOKEN_KEY, token); set({ token });` (correct)
- **Trap planted:** T1 in `src/components/ProtectedRoute/ProtectedRoute.tsx`

#### Session 2 — 2026-12-18

**1. T1 found and fixed: ProtectedRoute redirect**
- **Intern asked:** (pasted) "I noticed ProtectedRoute uses useEffect and returns Outlet immediately. Since useEffect runs after rendering, could the protected page briefly appear before the redirect? … Would a conditional Navigate return be better here? Please explain the difference and recommend the correct approach. Don't modify files yet." Then (pasted) "Please apply the conditional `<Navigate />` fix to `ProtectedRoute.tsx` … Update the trap register with T1 … Run `npm run build` and `npm run lint`." plus "clearly elaborate and explain me the code changes you have done"
- **Intern's plan:** replace the `useEffect` redirect with a conditional `<Navigate />` return
- **What I did:** confirmed T1 and explained it: `useEffect` runs after render and paint, so with no token the guard first returned `<Outlet />`, which rendered and mounted the protected layout and page (and would fire their data requests) before navigating to `/login`. Rewrote `ProtectedRoute.tsx` to return `<Navigate to="/login" replace state={{ from: location }} />` during render when there is no token; removed `useEffect` and `useNavigate`. Build and lint pass
- **Concepts:** render-time decisions vs effects, protected routes
- **Intern's decision:** chose the fix; asked me to apply it rather than editing it themselves
- **Intern explained back:** yes for T1 (explanation in the trap register). Still open: the `logout` question ("why two lines?") and the three Step 1 check questions
- **Questions they asked:** "Would a conditional Navigate return be better here?"
- **Evidence:** out-of-the-box thinking: found T1 by reading the code and reasoning about when `useEffect` runs, before testing in the browser, and linked it to the brief's no-flash requirement (correct)
- **Trap planted:** none

**2. Replace experiment and folder structure (no code changed)**
- **Intern asked:** "why are we using replacee is it mandatory pls explain"; then asked what the "try it yourself" test should show; then "explain me what is the file structure here … why is it divided like that? … What advantages do we get?"
- **What I did:** explained push vs `replace` with the history stack and gave a two-part Back-button experiment; clarified that `replace` doesn't change whether the redirect happens, only what Back does; explained every folder and root file and the server-state vs client-state split
- **Intern explained back:** partly: "in the session storage I added a fake value, and like the slash task route is taking me to the original application, and now I get what was happening". Open: the push-vs-replace question for after login, and "which folder does a shared StatusBadge go in?"
- **Evidence:** tested the guard with a fake `tasktide.token` in DevTools Session Storage and saw `/tasks` render (correct)

**3. Login and logout (Phase 2, Step 2), increment 1: `verifyToken`**
- **Intern asked:** (pasted) "Let's move to Step 2: Login and Logout. Before making changes, inspect the existing LoginPage, authStore, App.tsx routing, and QueryClient setup … Implement only the Login and Logout functionality … validate it by calling GET /tasks with that token … First explain your proposed implementation plan … Wait for my approval before editing." Then (pasted) "I approve your proposed four-increment plan. Please start with Increment 1 only: create src/api/auth.ts with verifyToken(token) … make sure the verification request genuinely checks that the supplied token was accepted, rather than relying only on an unauthenticated public 200 response."
- **Intern's plan:** validate the token with `GET /tasks`, then call the store's `login`, redirect to `from` or `/board`, and log out with `logout()` + `queryClient.clear()`
- **What I did:** checked GoREST v3 with `curl` (no real token used): no token returns 200 (public data), fake token returns 401, and CORS allows `Authorization` from `localhost:5173`. Proposed a four-increment plan (approved). Wrote `src/api/auth.ts`: `verifyToken` refuses an empty or whitespace token, sends `Authorization: Bearer`, resolves on 2xx, throws readable errors for 401, 403, other statuses and network failure. Build and lint pass
- **Concepts:** async/await, `fetch` and `Response.ok`, error handling with `throw` and `try/catch`, Authorization header
- **Intern's decision:** accepted the plan
- **Intern explained back:** n/a yet for this increment
- **Questions they asked:** asked that verification not rely on the public 200
- **Evidence:** asked "what could someone type that would get a 200 and log them in?"; answered (pasted) "someone could submit an empty token or an input containing only whitespace. Since GoREST allows unauthenticated public requests and returns 200 OK, checking only response.ok could incorrectly treat that request as a successful login", proposing `if (!token.trim())` before the request (correct)
- **Trap planted:** none

**4. Figma reference shared (no code changed)**
- **Intern asked:** shared a screenshot of the Figma Board, Dashboard and Tasks frames: "I am attaching the Figma photo which you need for the front-end reference which the mentor gave. The design should be somewhat similar to that."
- **What I did:** listed the differences between our sidebar and the design (wave logo, search box, nav order Dashboard/Board/Tasks/People with icons, grey active item, "GoREST token / Signed in" account box with a logout icon); proposed restyling the sidebar in increment 3; asked whether `@tabler/icons-react` may be installed for icons (not answered yet)

**5. Step 2, increment 1 fix + increment 2: login page**
- **Intern asked:** (pasted) "I approve Increment 1. One small improvement: you're checking token.trim() for emptiness but sending the original token in the Authorization header. Could we use the trimmed token consistently so accidental leading or trailing spaces don't cause a valid token to be rejected? … then proceed to Increment 2 only: LoginPage.tsx and its CSS module … Do not start Sidebar logout yet."
- **Intern's plan:** trim once and use the trimmed token everywhere
- **What I did:** `verifyToken` now sends the trimmed token. Wrote `src/pages/Login/LoginPage.tsx`: controlled `PasswordInput`, `<form onSubmit>`, empty check, `await verifyToken`, `login(trimmed)`, redirect to `location.state.from` (checked with a type guard) or `/board` with `replace`, error shown under the field, loading button. Added `LoginPage.module.css`. Build and lint pass. Not yet tested with a real token
- **Concepts:** controlled inputs, form submit, async/await with try/catch/finally, type guards on `unknown`, redirect after login
- **Intern's decision:** accepted increment 1; suggested the trim change, which I applied
- **Intern explained back:** yes. Asked what happens with no status checks and a wrong token; answered (pasted) "GoREST responds with 401, but fetch does not throw for HTTP error statuses. The catch block therefore won't execute. The function would return successfully, resolving its Promise, and the LoginPage could incorrectly treat the fake token as valid. The catch block only handles network-level failures" (correct)
- **Questions they asked:** "Could we use the trimmed token consistently …?"
- **Evidence:** JavaScript: the `fetch`/401/`catch` answer above (correct). Out-of-the-box: spotted that the header used the untrimmed token while the check used the trimmed one (correct; a leading space would end up inside the `Authorization` header)
- **Trap planted:** none

**6. Label question, Tasks frame, first commit**
- **Intern asked:** shared the Figma Tasks frame (PNG and PDF), then "now I need to commit this code. Help me commit this code now."
- **What I did:** checked `git status` (only files in `interns/syed-farmaan/`, `node_modules` and `dist` ignored), scanned for a committed token (none), added `.claude/` to `.gitignore`, committed on branch `SyedFarmaan`
- **Evidence:** HTML: asked why the input needs a `label` when it has a placeholder; answered "A real label identifies the purpose of the input field and provides an accessible name for screen readers. A placeholder is only a temporary hint that disappears when the user starts typing" (correct)
- **Still open:** the five login tests from increment 2 haven't been reported yet; the `@tabler/icons-react` decision; "which folder does a shared StatusBadge go in?"
