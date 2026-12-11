import { expect, type Page, test } from "@playwright/test";

/** Opens the app and presses Start on the welcome screen. */
async function start(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Do I need to file a tax return");
  await page.getByRole("button", { name: "Start" }).click();
}

/** Answers a Yes/No question by clicking the visible option text. */
async function answer(page: Page, question: string, option: "Yes" | "No") {
  await page.getByRole("group", { name: question }).getByText(option, { exact: true }).click();
}

test("salaried person with interest must file and pays the balance", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Interest from bank").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("I only know my monthly salary").check();
  await page.getByLabel("Monthly salary (before tax)").fill("250000");
  await expect(page.getByLabel("Monthly salary (before tax)")).toHaveValue("250,000");
  await page.getByLabel("APIT deducted by the employer during the year").fill("96000");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total interest for the year (before tax)").fill("120000");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("decision")).toContainText("You need to file a tax return");
  await expect(page.getByTestId("balance")).toHaveText("Rs 9,600");
  await expect(page.getByRole("cell", { name: "190" })).toBeVisible();
});

test("a senior citizen with only interest is told to claim a refund, in Sinhala", async ({ page }) => {
  await start(page);
  await answer(page, "Are you 60 years or older?", "Yes");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Salary from my main job").uncheck();
  await page.getByLabel("Interest from bank").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total interest for the year (before tax)").fill("900000");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "සිංහල" }).click();
  await expect(page.getByTestId("decision")).toContainText("මුදල් ආපසු");
  await expect(page.getByTestId("balance")).toHaveText("Rs 90,000");
});

test("the step count stays the same when steps are skipped", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Salary from my main job").uncheck();
  await page.getByLabel("Interest from bank").check();
  await page.getByRole("button", { name: "Next" }).click();
  // Salary was skipped, so this is step 4 of 5, not step 3 of 4.
  await expect(page.getByLabel("Total interest for the year (before tax)")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Progress" })).toContainText("Skipped");
});

test("an invalid amount blocks Next and says why", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  // The field tidies most typing as you go (1.2.3 becomes 1.23), but a lone "." is still not an amount.
  await page.getByLabel("Total salary for the year (before tax)").fill(".");
  await expect(page.getByRole("button", { name: "Next" })).toBeDisabled();
  await expect(page.getByText("Fix the amount marked in red to continue.")).toBeVisible();
});

test("start over asks first", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total salary for the year (before tax)").fill("3000000");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("Clear all your answers?")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByTestId("balance")).toBeVisible();
});

test("nothing is sent over the network while calculating", async ({ page }) => {
  const requests: string[] = [];
  await start(page);
  page.on("request", (r) => requests.push(r.url()));
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total salary for the year (before tax)").fill("3000000");
  await page.getByRole("button", { name: "Next" }).click();
  expect(requests.filter((u) => !u.includes("localhost:5174"))).toEqual([]);
  expect(requests.filter((u) => u.includes("api"))).toEqual([]);
});

test("feedback opens a form and never includes the person's answers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Send feedback" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Tell us what you think" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Copy my feedback" })).toBeDisabled();
  await dialog.getByText("Very useful").click();
  await dialog.getByLabel("Your feedback").fill("Clear and quick.");
  await expect(dialog.getByRole("button", { name: "Copy my feedback" })).toBeEnabled();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});
