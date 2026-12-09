"use strict";

// DOM rendering. Always uses textContent for user-provided values.
const TaskUI = (() => {
  const $ = (id) => document.getElementById(id);

  function statusClass(status) {
    return "status-" + String(status).toLowerCase().replace(/\s+/g, "-");
  }

  function renderList(tasks, handlers) {
    const list = $("task-list");
    list.replaceChildren();

    if (tasks.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No tasks yet";
      list.append(empty);
      return;
    }

    for (const task of tasks) {
      const li = document.createElement("li");

      const info = document.createElement("div");
      info.className = "task-info";

      const title = document.createElement("strong");
      title.textContent = task.title;

      const date = document.createElement("span");
      date.className = "task-date";
      date.textContent = task.date || "No date";

      const badge = document.createElement("span");
      badge.className = "badge " + statusClass(task.status);
      badge.textContent = task.status;

      info.append(title, date, badge);

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const view = document.createElement("button");
      view.type = "button";
      view.textContent = "View";
      view.setAttribute("aria-label", "View task " + task.title);
      view.addEventListener("click", () => handlers.onView(task.id));

      const del = document.createElement("button");
      del.type = "button";
      del.className = "danger";
      del.textContent = "Delete";
      del.setAttribute("aria-label", "Delete task " + task.title);
      del.addEventListener("click", () => handlers.onDelete(task.id));

      actions.append(view, del);
      li.append(info, actions);
      list.append(li);
    }
  }

  function showDetails(task) {
    $("detail-title").textContent = task.title;
    $("detail-date").textContent = task.date || "-";
    $("detail-description").textContent = task.description || "-";
    $("detail-status").textContent = task.status;
    $("task-details").hidden = false;
  }

  function hideDetails() {
    $("task-details").hidden = true;
  }

  function showError(message) {
    $("form-success").textContent = "";
    $("form-error").textContent = message;
  }

  function showSuccess(message) {
    $("form-error").textContent = "";
    $("form-success").textContent = message;
  }

  function clearMessages() {
    $("form-error").textContent = "";
    $("form-success").textContent = "";
  }

  return { renderList, showDetails, hideDetails, showError, showSuccess, clearMessages };
})();
