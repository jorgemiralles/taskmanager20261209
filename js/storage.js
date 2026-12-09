"use strict";

// localStorage access. Exposes a global `TaskStorage` object (classic script,
// so the app also works when opened via file://).
const TaskStorage = (() => {
  const KEY = "taskmanager.tasks";

  function getTasks() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveTasks(tasks) {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  }

  function addTask(task) {
    const stored = { ...task, id: crypto.randomUUID() };
    const tasks = getTasks();
    tasks.push(stored);
    saveTasks(tasks);
    return stored;
  }

  function getTask(id) {
    return getTasks().find((t) => t.id === id);
  }

  function deleteTask(id) {
    saveTasks(getTasks().filter((t) => t.id !== id));
  }

  return { getTasks, saveTasks, addTask, getTask, deleteTask };
})();
