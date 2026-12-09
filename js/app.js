"use strict";

(() => {
  const STATUSES = ["Pending", "In progress", "Done"];
  let openTaskId = null;

  const form = document.getElementById("task-form");

  function refresh() {
    TaskUI.renderList(TaskStorage.getTasks(), { onView, onDelete });
  }

  function onView(id) {
    const task = TaskStorage.getTask(id);
    if (!task) return;
    openTaskId = id;
    TaskUI.showDetails(task);
  }

  function onDelete(id) {
    TaskStorage.deleteTask(id);
    if (openTaskId === id) {
      openTaskId = null;
      TaskUI.hideDetails();
    }
    refresh();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = form.elements.title.value.trim();
    if (!title) {
      TaskUI.showError("Title is required");
      return;
    }

    const status = STATUSES.includes(form.elements.status.value) ? form.elements.status.value : "Pending";

    TaskStorage.addTask({
      title,
      date: form.elements.date.value,
      description: form.elements.description.value.trim(),
      status,
    });

    form.reset();
    refresh();
    TaskUI.showSuccess("Task created");
  });

  document.getElementById("close-details").addEventListener("click", () => {
    openTaskId = null;
    TaskUI.hideDetails();
  });

  document.addEventListener("DOMContentLoaded", refresh);
  if (document.readyState !== "loading") refresh();
})();
