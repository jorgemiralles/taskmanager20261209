const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { expect } = require("@playwright/test");
const { randomUUID } = require("node:crypto");
const { createBdd } = require("playwright-bdd");

const { Before, Given, When, Then } = createBdd();

const APP_URL = pathToFileURL(path.resolve(__dirname, "../../index.html")).href;
const STORAGE_KEY = "taskmanager.tasks";

// Tasks seeded by the current scenario (Given steps), used by later Then steps.
let seeded = [];

Before(() => {
  seeded = [];
});

const taskList = (page) => page.getByRole("region", { name: "Tasks", exact: true });
const taskDetails = (page) => page.getByRole("region", { name: "Task details", exact: true });
// Match the row whose title is exactly `title`, so "Buy" does not match "Buy supplies".
const taskRow = (page, title) =>
  taskList(page).getByRole("listitem").filter({ has: page.getByText(title, { exact: true }) });
const detailValue = (page, label) =>
  taskDetails(page).locator("dt", { hasText: label }).locator("xpath=following-sibling::dd[1]");

async function readStoredTasks(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "[]"), STORAGE_KEY);
}

async function writeStoredTasks(page, tasks) {
  await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [STORAGE_KEY, tasks]);
  await page.reload();
}

function newTask({ title, date = "", description = "", status = "Pending" }) {
  return { id: randomUUID(), title, date, description, status };
}

Given("the task manager is open", async ({ page }) => {
  await page.goto(APP_URL);
  await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
  await page.reload();
});

Given("the following tasks exist:", async ({ page }, dataTable) => {
  seeded = dataTable.hashes().map(newTask);
  await writeStoredTasks(page, seeded);
});

Given(
  "a task {string} exists with date {string}, description {string} and status {string}",
  async ({ page }, title, date, description, status) => {
    const task = newTask({ title, date, description, status });
    seeded.push(task);
    await writeStoredTasks(page, [...(await readStoredTasks(page)), task]);
  },
);

Given("a task {string} exists", async ({ page }, title) => {
  const task = newTask({ title });
  seeded.push(task);
  await writeStoredTasks(page, [...(await readStoredTasks(page)), task]);
});

When("I create a task with the following details:", async ({ page }, dataTable) => {
  const details = dataTable.rowsHash();
  await page.getByLabel("Title", { exact: true }).fill(details.title);
  await page.getByLabel("Date", { exact: true }).fill(details.date);
  await page.getByLabel("Description", { exact: true }).fill(details.description);
  await page.getByLabel("Status", { exact: true }).selectOption(details.status);
  await page.getByRole("button", { name: "Add task" }).click();
});

When("I create a task with an empty title", async ({ page }) => {
  await page.getByLabel("Title", { exact: true }).fill("");
  await page.getByRole("button", { name: "Add task" }).click();
});

When("I open the task list", async ({ page }) => {
  await page.reload();
});

When("I open the task {string}", async ({ page }, title) => {
  await taskList(page).getByRole("button", { name: `View task ${title}`, exact: true }).click();
});

When("I delete the task {string}", async ({ page }, title) => {
  await taskList(page).getByRole("button", { name: `Delete task ${title}`, exact: true }).click();
});

Then("the task {string} is saved", async ({ page }, title) => {
  expect(await readStoredTasks(page)).toEqual(
    expect.arrayContaining([expect.objectContaining({ title })]),
  );
  await expect(taskRow(page, title)).toBeVisible();
});

Then("the task is not saved", async ({ page }) => {
  expect(await readStoredTasks(page)).toHaveLength(0);
});

Then("I see a confirmation message", async ({ page }) => {
  await expect(page.getByRole("status")).toHaveText("Task created");
});

Then("I see the error {string}", async ({ page }, message) => {
  await expect(page.getByRole("alert")).toHaveText(message);
});

Then("I see both tasks with their title, date and status", async ({ page }) => {
  expect(seeded.length).toBeGreaterThan(0);
  for (const task of seeded) {
    const row = taskRow(page, task.title);
    await expect(row).toContainText(task.date);
    await expect(row).toContainText(task.status);
  }
});

Then("I see the title {string}", async ({ page }, value) => {
  await expect(detailValue(page, "Title")).toHaveText(value);
});

Then("I see the date {string}", async ({ page }, value) => {
  await expect(detailValue(page, "Date")).toHaveText(value);
});

Then("I see the description {string}", async ({ page }, value) => {
  await expect(detailValue(page, "Description")).toHaveText(value);
});

Then("I see the status {string}", async ({ page }, value) => {
  await expect(detailValue(page, "Status")).toHaveText(value);
});

Then("the task {string} no longer appears in the task list", async ({ page }, title) => {
  await expect(taskRow(page, title)).toHaveCount(0);
});
