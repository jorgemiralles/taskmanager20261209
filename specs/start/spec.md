# Technical Specification: Task Manager (Static Web)

Source behaviour: [`taskadmin.feature`](./taskadmin.feature)

## 1. Overview

A simple, single-page static web app to create, view and delete tasks. It uses
only HTML, CSS and vanilla JavaScript. Data is persisted in the browser's
`localStorage`. There is no backend, no build step, no dependencies and no
automated tests.

## 2. Constraints

- Vanilla JS (ES2020+, ES modules optional), HTML5, CSS3. No frameworks or libraries.
- Runs by opening `index.html` in a browser, or from any static file server.
- Persistence: `localStorage` only.
- No automated testing.

## 3. File structure

```
/
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── app.js        # bootstrap, event wiring
    ├── storage.js    # localStorage access
    └── ui.js         # DOM rendering
```

If ES modules are used, load with `<script type="module" src="js/app.js">`.
Note that modules require a static server (not `file://`) in some browsers;
otherwise use a single `app.js`.

## 4. Data model

A task:

| Field         | Type   | Required | Notes                                              |
|---------------|--------|----------|----------------------------------------------------|
| `id`          | string | yes      | Generated with `crypto.randomUUID()`               |
| `title`       | string | yes      | Trimmed, non-empty                                 |
| `date`        | string | no       | ISO date `YYYY-MM-DD` (from `<input type="date">`) |
| `description` | string | no       | Free text                                          |
| `status`      | string | yes      | One of `Pending`, `In progress`, `Done`            |

Default status for a new task: `Pending`.

### Storage

- Key: `taskmanager.tasks`
- Value: JSON array of task objects.
- Missing or invalid JSON is treated as an empty list (the app must not crash).

## 5. Storage module (`storage.js`)

| Function              | Behaviour                                                       |
|-----------------------|-----------------------------------------------------------------|
| `getTasks()`          | Parse and return the array; `[]` if absent or corrupt.          |
| `saveTasks(tasks)`    | Serialise and write the full array.                             |
| `addTask(task)`       | Assign `id`, append, save, return the stored task.              |
| `getTask(id)`         | Return the task with that `id`, or `undefined`.                 |
| `deleteTask(id)`      | Remove the task with that `id` and save.                        |

## 6. UI

Single page, three regions:

1. **Create form** (`<form id="task-form">`)
   - `title`: `<input type="text" required>`
   - `date`: `<input type="date">`
   - `description`: `<textarea>`
   - `status`: `<select>` with the three allowed values
   - Submit button "Add task"
   - Error area (`role="alert"`) for validation messages
   - Confirmation area (`role="status"`) for success messages
2. **Task list** (`<ul id="task-list">`)
   - One item per task showing title, date and status.
   - Each item has a "View" control and a "Delete" control.
   - Empty state message when there are no tasks ("No tasks yet").
3. **Task details** (`<section id="task-details">`)
   - Shows title, date, description and status of the selected task.
   - Hidden until a task is opened; can be closed.

Use `textContent` (never `innerHTML`) when rendering user input, to avoid XSS.

## 7. Behaviour mapping

| Scenario (feature file)           | Implementation                                                                                                   |
|-----------------------------------|------------------------------------------------------------------------------------------------------------------|
| Create a task                     | On submit, `preventDefault`, validate, `addTask`, re-render list, reset form, show "Task created".               |
| Create a task without a title     | If `title.trim()` is empty, do not save; show error "Title is required"; keep other field values.                |
| View the list of tasks            | On load and after every change, render all stored tasks with title, date and status.                             |
| View the details of a task        | "View" click: look up by `id`, fill and show the details section with title, date, description and status.      |
| Delete a task                     | "Delete" click: `deleteTask(id)`, re-render list; if the deleted task was shown in details, hide details.        |

Background ("the task manager is open"): `app.js` renders the list from
`localStorage` on `DOMContentLoaded`.

## 8. Validation

- `title`: required after trimming. Error text: `Title is required`.
- `status`: must be one of the allowed values; fall back to `Pending` otherwise.
- `date`: optional; no further validation beyond the native date input.

## 9. Styling (`styles.css`)

- Simple, responsive, single-column layout (max width about 640px, centred).
- System font stack; sufficient colour contrast.
- Visible focus styles; form controls have associated `<label>`s.
- Distinct but subtle styling per status (for example a coloured badge).
- Error text in a clearly visible colour; success text in a different one.

## 10. Non-functional notes

- Accessibility: semantic HTML, labels, `role="alert"` / `role="status"` regions, keyboard-operable buttons.
- Browser support: current evergreen browsers.
- Privacy: all data stays in the user's browser; nothing is sent over the network.
- Limits: `localStorage` is about 5 MB per origin and is per-browser; clearing site data deletes tasks.

## 11. Out of scope

- Editing tasks (not in the feature file).
- Automated tests.
- Backend, accounts, sync across devices.
- Sorting, filtering, search.
