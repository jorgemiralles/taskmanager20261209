# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project

- **Name:** Task manager
- **Description:** A simple Task Management (CRUD) application for keeping track of work. Each task has a title, date, description and status. Users can create, view and delete tasks (update is not yet specified).
- **Specs:** Behaviour is defined in Gherkin `.feature` files under `specs/`. Start with `specs/start/taskadmin.feature` (user story plus scenarios for creating, viewing and deleting tasks). Treat these as the source of truth for expected behaviour.

## Technical overview

Full details in `specs/start/spec.md`.

- **Stack:** Static web app with vanilla JS (ES2020+), HTML5 and CSS3. No frameworks, libraries, build step or backend.
- **Persistence:** browser `localStorage` only, key `taskmanager.tasks`, holding a JSON array of tasks. Corrupt or missing data must be treated as an empty list.
- **Task model:** `id` (`crypto.randomUUID()`), `title` (required, trimmed), `date` (optional, `YYYY-MM-DD`), `description` (optional), `status` (`Pending` | `In progress` | `Done`, default `Pending`).
- **Accessibility:** semantic HTML, labelled controls, `role="alert"` for errors and `role="status"` for confirmations.
- **Run:** open `index.html` or serve the folder with any static file server.

## Repository

- Default branch: `main`
- Working branch for specs: `feature/task-admin-spec`

