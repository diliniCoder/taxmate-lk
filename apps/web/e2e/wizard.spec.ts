import { expect, test } from "@playwright/test";

test("salaried person with interest must file and pays the balance", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
  await page.getByLabel("I am 60 years or older").check();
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

test("nothing is sent over the network while calculating", async ({ page }) => {
  const requests: string[] = [];
  await page.goto("/");
  page.on("request", (r) => requests.push(r.url()));
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Total salary for the year (before tax)").fill("3000000");
  await page.getByRole("button", { name: "Next" }).click();
  expect(requests.filter((u) => !u.includes("localhost:5174"))).toEqual([]);
  expect(requests.filter((u) => u.includes("api"))).toEqual([]);
});
