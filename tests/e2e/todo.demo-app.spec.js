import { test, expect } from "@playwright/test";

/**
 * Scope: TodoMVC (Playwright demo) — UI & state validation
 * Proves: create/edit/complete/filter/persist flows with localStorage checks
 * Tags: @e2e @smoke
 */
test.beforeEach(async ({ page }) => {
  await page.goto("https://demo.playwright.dev/todomvc");
});

const TODO_ITEMS = [
  "buy some cheese",
  "feed the cat",
  "book a doctors appointment",
];

test.describe("New Todo", () => {
  test("allows adding todo items", async ({ page }) => {
    const newTodo = page.getByPlaceholder("What needs to be done?");

    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press("Enter");
    await expect(page.getByTestId("todo-title")).toHaveText([TODO_ITEMS[0]]);

    await newTodo.fill(TODO_ITEMS[1]);
    await newTodo.press("Enter");
    await expect(page.getByTestId("todo-title")).toHaveText([
      TODO_ITEMS[0],
      TODO_ITEMS[1],
    ]);

    await checkNumberOfTodosInLocalStorage(page, 2);
  });

  test("clears input after adding", async ({ page }) => {
    const newTodo = page.getByPlaceholder("What needs to be done?");
    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press("Enter");
    await expect(newTodo).toBeEmpty();
    await checkNumberOfTodosInLocalStorage(page, 1);
  });

  test("appends new items to bottom of the list", async ({ page }) => {
    await createDefaultTodos(page);

    const todoCount = page.getByTestId("todo-count");
    await expect(page.getByText("3 items left")).toBeVisible();
    await expect(todoCount).toHaveText("3 items left");

    await expect(page.getByTestId("todo-title")).toHaveText(TODO_ITEMS);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });
});

test.describe("Mark all as completed", () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test.afterEach(async ({ page }) => {
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test("marks all items as completed", async ({ page }) => {
    await page.getByLabel("Mark all as complete").check();
    await expect(page.getByTestId("todo-item")).toHaveClass([
      "completed",
      "completed",
      "completed",
    ]);
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);
  });

  test("clears all completed state when toggled off", async ({ page }) => {
    const toggleAll = page.getByLabel("Mark all as complete");
    await toggleAll.check();
    await toggleAll.uncheck();
    await expect(page.getByTestId("todo-item")).toHaveClass(["", "", ""]);
  });

  test("toggle-all reflects per-item changes", async ({ page }) => {
    const toggleAll = page.getByLabel("Mark all as complete");
    await toggleAll.check();
    await expect(toggleAll).toBeChecked();
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);

    const first = page.getByTestId("todo-item").nth(0);
    await first.getByRole("checkbox").uncheck();
    await expect(toggleAll).not.toBeChecked();

    await first.getByRole("checkbox").check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);
    await expect(toggleAll).toBeChecked();
  });
});

test.describe("Item", () => {
  test("marks items complete / uncomplete", async ({ page }) => {
    const newTodo = page.getByPlaceholder("What needs to be done?");
    for (const item of TODO_ITEMS.slice(0, 2)) {
      await newTodo.fill(item);
      await newTodo.press("Enter");
    }

    const first = page.getByTestId("todo-item").nth(0);
    const second = page.getByTestId("todo-item").nth(1);

    await first.getByRole("checkbox").check();
    await expect(first).toHaveClass("completed");
    await expect(second).not.toHaveClass("completed");

    await second.getByRole("checkbox").check();
    await expect(first).toHaveClass("completed");
    await expect(second).toHaveClass("completed");
  });

  test("edits an item and persists new text", async ({ page }) => {
    await createDefaultTodos(page);
    const items = page.getByTestId("todo-item");
    const second = items.nth(1);

    await second.dblclick();
    const editor = second.getByRole("textbox", { name: "Edit" });
    await expect(editor).toHaveValue(TODO_ITEMS[1]);
    await editor.fill("buy some sausages");
    await editor.press("Enter");

    await expect(items).toHaveText([
      TODO_ITEMS[0],
      "buy some sausages",
      TODO_ITEMS[2],
    ]);
    await checkTodosInLocalStorage(page, "buy some sausages");
  });
});

test.describe("Editing", () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test("hides non-edit controls while editing", async ({ page }) => {
    const item = page.getByTestId("todo-item").nth(1);
    await item.dblclick();
    await expect(item.getByRole("checkbox")).not.toBeVisible();
    await expect(
      item.locator("label", { hasText: TODO_ITEMS[1] })
    ).not.toBeVisible();
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test("saves edits on blur", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).dblclick();
    const editor = items.nth(1).getByRole("textbox", { name: "Edit" });
    await editor.fill("buy some sausages");
    await editor.dispatchEvent("blur");

    await expect(items).toHaveText([
      TODO_ITEMS[0],
      "buy some sausages",
      TODO_ITEMS[2],
    ]);
    await checkTodosInLocalStorage(page, "buy some sausages");
  });

  test("trims entered text", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).dblclick();
    const editor = items.nth(1).getByRole("textbox", { name: "Edit" });
    await editor.fill("    buy some sausages    ");
    await editor.press("Enter");

    await expect(items).toHaveText([
      TODO_ITEMS[0],
      "buy some sausages",
      TODO_ITEMS[2],
    ]);
    await checkTodosInLocalStorage(page, "buy some sausages");
  });

  test("removes item on empty edit", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).dblclick();
    const editor = items.nth(1).getByRole("textbox", { name: "Edit" });
    await editor.fill("");
    await editor.press("Enter");

    await expect(items).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test("cancels edits on Escape", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).dblclick();
    const editor = items.nth(1).getByRole("textbox", { name: "Edit" });
    await editor.fill("buy some sausages");
    await editor.press("Escape");

    await expect(items).toHaveText(TODO_ITEMS);
  });
});

test.describe("Counter", () => {
  test("updates count as items are added", async ({ page }) => {
    const newTodo = page.getByPlaceholder("What needs to be done?");
    const todoCount = page.getByTestId("todo-count");

    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press("Enter");
    await expect(todoCount).toContainText("1");

    await newTodo.fill(TODO_ITEMS[1]);
    await newTodo.press("Enter");
    await expect(todoCount).toContainText("2");

    await checkNumberOfTodosInLocalStorage(page, 2);
  });
});

test.describe("Clear completed button", () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
  });

  test("shows when at least one item is completed", async ({ page }) => {
    await page.locator(".todo-list li .toggle").first().check();
    await expect(
      page.getByRole("button", { name: "Clear completed" })
    ).toBeVisible();
  });

  test("removes completed items when clicked", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Clear completed" }).click();
    await expect(items).toHaveCount(2);
    await expect(items).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test("hides when there are no completed items", async ({ page }) => {
    await page.locator(".todo-list li .toggle").first().check();
    await page.getByRole("button", { name: "Clear completed" }).click();
    await expect(
      page.getByRole("button", { name: "Clear completed" })
    ).toBeHidden();
  });
});

test.describe("Persistence", () => {
  test("persists data across reloads", async ({ page }) => {
    const newTodo = page.getByPlaceholder("What needs to be done?");

    for (const item of TODO_ITEMS.slice(0, 2)) {
      await newTodo.fill(item);
      await newTodo.press("Enter");
    }

    const items = page.getByTestId("todo-item");
    const firstCheck = items.nth(0).getByRole("checkbox");

    await firstCheck.check();
    await expect(items).toHaveText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstCheck).toBeChecked();
    await expect(items).toHaveClass(["completed", ""]);

    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    await page.reload();
    await expect(items).toHaveText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstCheck).toBeChecked();
    await expect(items).toHaveClass(["completed", ""]);
  });
});

test.describe("Routing", () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    await checkTodosInLocalStorage(page, TODO_ITEMS[0]);
  });

  test("filters to Active items", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).getByRole("checkbox").check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    await page.getByRole("link", { name: "Active" }).click();
    await expect(items).toHaveCount(2);
    await expect(items).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test("respects back/forward navigation across filters", async ({ page }) => {
    const items = page.getByTestId("todo-item");
    await items.nth(1).getByRole("checkbox").check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    await test.step("All", async () => {
      await page.getByRole("link", { name: "All" }).click();
      await expect(items).toHaveCount(3);
    });
    await test.step("Active", async () => {
      await page.getByRole("link", { name: "Active" }).click();
    });
    await test.step("Completed", async () => {
      await page.getByRole("link", { name: "Completed" }).click();
    });

    await expect(items).toHaveCount(1);
    await page.goBack();
    await expect(items).toHaveCount(2);
    await page.goBack();
    await expect(items).toHaveCount(3);
  });

  test("filters to Completed items", async ({ page }) => {
    await page.getByTestId("todo-item").nth(1).getByRole("checkbox").check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);
    await page.getByRole("link", { name: "Completed" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
  });

  test("highlights the active filter", async ({ page }) => {
    await expect(page.getByRole("link", { name: "All" })).toHaveClass(
      "selected"
    );

    const activeLink = page.getByRole("link", { name: "Active" });
    const completedLink = page.getByRole("link", { name: "Completed" });

    await activeLink.click();
    await expect(activeLink).toHaveClass("selected");

    await completedLink.click();
    await expect(completedLink).toHaveClass("selected");
  });
});

/* ---------- helpers ---------- */

async function createDefaultTodos(page) {
  const newTodo = page.getByPlaceholder("What needs to be done?");
  for (const item of TODO_ITEMS) {
    await newTodo.fill(item);
    await newTodo.press("Enter");
  }
}

async function checkNumberOfTodosInLocalStorage(page, expected) {
  await page.waitForFunction((e) => {
    const raw = localStorage["react-todos"];
    const arr = raw ? JSON.parse(raw) : [];
    return arr.length === e;
  }, expected);
}

async function checkNumberOfCompletedTodosInLocalStorage(page, expected) {
  await page.waitForFunction((e) => {
    const raw = localStorage["react-todos"];
    const arr = raw ? JSON.parse(raw) : [];
    return arr.filter((i) => i.completed).length === e;
  }, expected);
}

async function checkTodosInLocalStorage(page, title) {
  await page.waitForFunction((t) => {
    const raw = localStorage["react-todos"];
    const arr = raw ? JSON.parse(raw) : [];
    return arr.map((i) => i.title).includes(t);
  }, title);
}
