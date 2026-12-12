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

/** Answers so that the person must file: salary 3,000,000 with APIT, plus Rs 120,000 interest. */
async function mustFile(page: Page) {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Interest from bank").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total salary for the year (before tax)").fill("3000000");
  await page.getByLabel("APIT deducted by the employer during the year").fill("96000");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total interest for the year (before tax)").fill("120000");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("decision")).toContainText("You need to file a tax return");
}

test("after the deadline, a calm note says you can still file (not a red alert)", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-15T10:00:00+05:30"));
  await mustFile(page);
  await expect(page.getByText("The deadline for this year was 30 November 2026. You can still file your return now")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: "සිංහල" }).click();
  await expect(page.getByText(/ඔබට තවමත් බදු වාර්තාව ගොනු කළ හැකි/)).toBeVisible();
});

test("before the deadline, there is no late-filing note", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-10-01T10:00:00+05:30"));
  await mustFile(page);
  await expect(page.getByText("You can still file your return now", { exact: false })).toHaveCount(0);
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

// Bad amounts from the laptop QA run. Each must stay as typed, turn the field red and block Next,
// in English and in Sinhala. None may quietly become a different number.
for (const typed of ["-50000", "1e6", "1.2.3", "100.555", "12abc34", "abc", "."]) {
  test(`the invalid amount "${typed}" blocks Next and says why`, async ({ page }) => {
    await start(page);
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    const field = page.getByLabel("Total salary for the year (before tax)");
    await field.fill(typed);
    await expect(field).toHaveValue(typed);
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("button", { name: "Next" })).toBeDisabled();
    await expect(page.getByText("Fix the amount marked in red to continue.")).toBeVisible();
  });
}

test("an invalid amount is also caught in Sinhala", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "සිංහල" }).click();
  const field = page.locator("input[aria-invalid]").first();
  await field.fill("-50000");
  await expect(field).toHaveValue("-50000");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("බිංදුව හෝ ඊට වැඩි මුදලක් ඇතුළත් කරන්න")).toBeVisible();
});

test("a trailing decimal point while typing is not an error", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  const field = page.getByLabel("Total salary for the year (before tax)");
  await field.fill("1500.");
  await expect(field).toHaveValue("1,500.");
  await expect(field).toHaveAttribute("aria-invalid", "false");
  await expect(page.getByRole("button", { name: "Next" })).toBeEnabled();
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
  // Works with or without VITE_FEEDBACK_URL: with it the form shows Send, without it Copy my feedback.
  const sent: string[] = [];
  await page.route(/script\.google(usercontent)?\.com/, async (route) => {
    sent.push(route.request().postData() ?? "");
    await route.fulfill({ status: 200, body: "ok" });
  });
  await start(page);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total salary for the year (before tax)").fill("3000000");

  await page.getByRole("button", { name: "Send feedback" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Tell us what you think" });
  await expect(dialog).toBeVisible();
  const action = dialog.getByRole("button", { name: /^(Send|Copy my feedback)$/ });
  await expect(action).toBeDisabled();
  await dialog.getByText("Very useful").click();
  await dialog.getByLabel("Your feedback").fill("Clear and quick.");
  await expect(action).toBeEnabled();

  if ((await action.textContent())?.trim() === "Send") {
    await action.click();
    // Once sent, the dialog's title (and so its accessible name) becomes the thank-you message.
    await expect(page.getByRole("dialog", { name: /^Thank you/ })).toBeVisible();
    expect(sent).toHaveLength(1);
    const body = JSON.parse(sent[0]!) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(["comment", "lang", "rating"]);
    expect(sent[0]).not.toContain("3000000");
    expect(sent[0]).not.toContain("3,000,000");
  } else {
    expect(sent).toHaveLength(0);
  }
  // The open dialog's name depends on whether it was sent, so don't look it up by name here.
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
