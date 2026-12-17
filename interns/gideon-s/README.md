# TaskTide

A task manager built on the [GoREST v3](https://gorest.co.in/) API. Create, filter, edit and delete tasks, with filters saved in the URL so any view can be shared or bookmarked.

**Live:** https://task-tide-growfin-mini-project.vercel.app
**Mini Project 3 · Track B (AI-assisted)** · build log in [REPORT.md](REPORT.md)

## Features

- **Token login:** sign in with your own GoREST token. It is kept for the browser session only and is never stored in the code or the repo.
- **Tasks list:** status tabs, search, priority and assignee filters, and Load more (cursor paging).
- **Shareable views:** every filter lives in the URL, so refresh, Back and shared links keep the same view.
- **Create and edit:** a validated form. Title is required, due dates must be today or later, and GoREST's 422 errors appear under the matching field.
- **Assignees:** pick a person, or add one without leaving the form.
- **Task detail:** a page for each task, with Edit and Delete (Delete asks for confirmation).
- **Loading, empty and error states:** each one has a clear message and a Retry button.

Dashboard, Board and People are outside this project's scope and show a placeholder.

## Tech stack

| Area | Tool |
| --- | --- |
| UI | React 19, TypeScript, Mantine 9, CSS Modules |
| Routing | React Router |
| Server data | TanStack Query (caching, paging, mutations) |
| Client state | Zustand (session token) |
| Build and lint | Vite, oxlint |
| Hosting | Vercel |

## Getting started

You need Node.js 20 or later and a GoREST token ([get one here](https://gorest.co.in/consumer/login)).

```bash
npm install
npm run dev
```

Open http://localhost:5173 and paste your token on the login page.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

## Project structure

```
src/
  api/          every GoREST request: client, tasks, users and their query hooks
  tasks/
    list/       /tasks: table, filters, URL filter state
    form/       /tasks/new and /tasks/:id/edit: form, validation, add person
    detail/     /tasks/:id
    shared/     badges, due date, delete dialog
  components/   app shell: layout, sidebar, protected route, icons
  pages/        login and the out-of-scope placeholder
  store/        session token (Zustand)
  hooks/        useDebounce
```

[docs/code-guide.md](docs/code-guide.md) explains each file and follows each user action through the code.

## Where state lives

| State | Where |
| --- | --- |
| GoREST token | Zustand plus `sessionStorage` (this tab only) |
| Tasks and people | TanStack Query cache |
| Filters and search | URL search params |
| Form fields | Local `useState` |

## Notes

- GoREST's read-only sample tasks and people are hidden, so the app shows only your own records.
- Search waits 300 ms after typing stops before sending a request.
- No environment variables are needed. Do not add the token to `.env` or to the host's settings.

## Deployment

Hosted on Vercel: build command `npm run build`, output folder `dist`. React Router handles URLs in the browser, so the host must send every path to `index.html`. [vercel.json](vercel.json) does this on Vercel and [public/_redirects](public/_redirects) does it on Netlify. Without it, refreshing a page such as `/tasks/42` returns a 404.

## Documentation

- [REPORT.md](REPORT.md): my plan and learnings (Part 1) and the AI agent's log (Part 2)
- [docs/code-guide.md](docs/code-guide.md): how the code works
- [docs/figma-spec.md](docs/figma-spec.md): design measurements from Figma
