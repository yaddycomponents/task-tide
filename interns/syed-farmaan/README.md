# TaskTide — Track B (AI-assisted)

Mini Project 3: a task manager on the GoREST v3 API.

**Stack:** React + TypeScript (Vite), Mantine, CSS Modules, React Router, TanStack Query, Zustand.

## Run it

```bash
npm install
npm run dev
```

You log in with your own GoREST token. It is kept for the browser session only and never stored in the repo.

## What works so far

- Token login (checked against GoREST) and logout (clears the token and the query cache)
- Protected routes, guest-only `/login`, remembered page after login, 404
- Typed API layer (`src/api/`) with one fetch wrapper and error handling
- `/tasks`: status tabs and search kept in the URL, loading/error/empty states, overdue count

Not yet: Load more, task form, edit/delete, Board, Dashboard, People, deploy.
See `REVISION_GUIDE.md` for how everything works.

## Screenshot

_Coming at deploy._

## Live demo

_Coming at deploy._
