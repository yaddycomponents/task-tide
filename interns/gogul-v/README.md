# TaskTide - Gogul V

Personal submission folder for Growfin's Mini Project 3 frontend intern exercise.

## Current status

The repository currently contains the initial React/Vite application scaffold. The visible screen demonstrates the starter layout, a working counter interaction, responsive styling, and links to the React and Vite documentation. The TaskTide authentication, task-management, and API flows are not implemented yet.

The implementation status and next steps are recorded in [REPORT.md](./REPORT.md).

## Stack

- React 19
- TypeScript 6
- Vite 8
- ESLint 10

## Run locally

```bash
npm ci
npm run dev
```

The app is served by Vite at the local URL shown in the terminal.

## Available scripts

```bash
npm run build   # Type-check and create a production build
npm run lint    # Run ESLint
npm run preview # Preview the production build locally
```

## Project structure

```text
src/
  App.tsx       # Current application screen
  App.module.css # Component styles
  index.css     # Global styles and responsive theme
  main.tsx      # React entry point
```

No API token or `.env` file is committed. `package-lock.json` is included for reproducible CI installs.
