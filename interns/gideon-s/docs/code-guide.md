# TaskTide code guide

TaskTide has one feature: **Tasks**. Dashboard, Board and People are out of scope; their links open one shared "not included" page.

## Where things are

```
src/
  main.tsx            starts React; wraps the app in Mantine, the router and the query cache
  App.tsx             the routes: which URL shows which page
  theme.ts            colours, radii, shadows, button sizes (with theme.module.css)

  api/                every request to GoREST goes through here
    client.ts         apiRequest(): adds the token, sends fetch, turns errors into ApiError
    auth.ts           checks a token on the login screen
    types.ts          the Task, User and Page shapes
    tasks.ts          getTasks, getTask, createTask, updateTask, deleteTask
    useTasks.ts       list query (one page at a time, "Load more")
    useTask.ts        one task by id
    useTaskMutations.ts  create / update / delete, then refresh the lists
    users.ts, useUsers.ts, useCreateUser.ts   people for the Assignee field

  tasks/              everything you see on the Tasks pages, one folder per screen
    list/             /tasks
      Tasks.tsx         the page: header, status tabs, search, table, Load more
      TaskRow.tsx       one table row
      TaskFilters.tsx   the Priority and Assignee buttons
      useTaskFilters.ts reads and writes the filters in the URL
    form/             /tasks/new and /tasks/:id/edit
      TaskForm.tsx      loads the task (when editing), then shows the fields
      TaskFormFields.tsx the form itself: state, checks, 422 errors
      taskValidation.ts  due date must be a real date, today or later
      AddPersonDialog.tsx add an assignee without leaving the form
    detail/           /tasks/:id
      TaskDetail.tsx    one task with Edit and Delete
    shared/           used by more than one screen
      TaskBadges.tsx    status and priority pills
      TaskDue.tsx       "Dec 20", "Today", red "Overdue · Dec 15"
      DeleteTaskDialog.tsx "Delete this task?" (list and detail both use it)

  components/         the app shell
    Layout.tsx        sidebar + the current page (Outlet)
    Sidebar.tsx       logo, search (Ctrl+K), links, logout
    ProtectedRoute.tsx sends you to /login without a token
    Icons.tsx         SVG icons

  pages/
    Login.tsx         type and check the GoREST token
    NotIncluded.tsx   placeholder for Dashboard, Board and People

  hooks/useDebounce.ts  waits for typing to pause
  store/authStore.ts    the token (Zustand + sessionStorage)
```

Every `.module.css` file sits next to the component it styles.

## Where each kind of state lives

| State | Where | Why |
| --- | --- | --- |
| Token | `store/authStore.ts` + `sessionStorage` | Lasts for this browser tab only. |
| Tasks and people | TanStack Query cache | They come from GoREST. |
| Filters and search | The URL (`?status=todo&search=report`) | Refresh and shared links keep the view. |
| Form values | `useState` in `TaskFormFields.tsx` | An unsaved draft. |
| Task waiting for "Are you sure?" | `useState` in `Tasks.tsx` | Only controls the dialog. |

## Follow one action at a time

**Open /tasks.** `Tasks.tsx` reads the filters with `useTaskFilters`. The search waits 300 ms with `useDebounce`. `useTasks` loads a page; every filter is in the query key, so new filters mean a new request. `tasks.ts` builds the URL and calls `client.ts`. Read-only GoREST sample tasks are removed from each page.

**Change a filter.** `setFilter(name, value)` copies the URL params, changes one, and saves them. Search passes `replace = true` so typing doesn't add a history entry per key.

**Load more.** GoREST returns `meta.next_cursor`. `getNextPageParam` hands it back as the next `page[after]`. `Tasks.tsx` joins all pages with `flatMap`.

**Create or edit.** `TaskForm.tsx` waits for the task, then renders `TaskFormFields` with `key={id ?? 'new'}` so each task gets fresh state. Submit checks the title and the due date in the browser first (a past date like 2022 is blocked under the field). Then it calls `useCreateTask` or `useUpdateTask`. A 422 from GoREST is turned into `{ title: '...', due_on: '...' }` so each message shows under its field.

**Delete.** The row (or the detail page) opens `DeleteTaskDialog`. Success removes the task's own cache entry and refreshes every list (`['tasks']` is the shared prefix of all list keys).

**Log out.** `Sidebar.tsx` clears the token and the query cache, then goes to `/login`. A 401 from GoREST does the same in `client.ts`.
