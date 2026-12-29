import { expect, test, type Page } from "@playwright/test";
import { PUZZLES } from "../web/src/lib/puzzle-bank";

async function answersOnPage(page: Page) {
  const prompt = await page.locator(".prompt").textContent();
  return PUZZLES.find((p) => p.prompt === prompt)!.answers.map((a) => a.name);
}

async function guess(page: Page, text: string) {
  await page.getByLabel("Your guess").fill(text);
  await page.getByLabel("Your guess").press("Enter");
}

test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

test.describe("Without a server", () => {
  test("today's list can be finished, is remembered, and counts in stats", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Daily Tens" })).toBeVisible();
    await expect(page.getByRole("tab")).toHaveText(["Today", "Archive", "Stats"]);
    const names = await answersOnPage(page);
    // Backwards, because order must not matter.
    for (const name of [...names].reverse()) await guess(page, name.toLowerCase());
    await expect(page.getByRole("heading", { name: "Every one. Perfect!" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Every one. Perfect!" })).toBeVisible();
    await page.getByRole("tab", { name: "Stats" }).click();
    await expect(page.locator(".figures dd")).toHaveText(["1", "10.0", "1", "1"]);
  });

  test("five misses end the game and show what was missed", async ({ page }) => {
    await page.goto("/");
    const [first] = await answersOnPage(page);
    await guess(page, first!);
    await expect(page.locator(".message")).toContainText("is number 1. 9 to go.");
    for (let i = 1; i <= 5; i++) await guess(page, `<i>wrong ${i}</i>`);
    await expect(page.getByRole("heading", { name: "You found 1 of 10" })).toBeVisible();
    await expect(page.locator(".slot.missed")).toHaveCount(9);
    await expect(page.locator("main i")).toHaveCount(0);
  });

  test("an unfinished game resumes after a reload", async ({ page }) => {
    await page.goto("/");
    const names = await answersOnPage(page);
    await guess(page, names[4]!);
    await guess(page, "nonsense");
    await page.reload();
    await expect(page.locator(".slot.found")).toHaveCount(1);
    await expect(page.getByRole("img", { name: "4 of 5 misses left" })).toBeVisible();
  });

  test("archive lists can be played without touching the streak", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Archive" }).click();
    await page.locator(".archive-row").first().click();
    await page.locator("#panel-archive").getByRole("button", { name: "Show answers" }).click();
    await expect(page.getByRole("heading", { name: "You found 0 of 10" })).toBeVisible();
    await page.getByRole("button", { name: "Back to archive" }).click();
    await expect(page.locator(".archive-row strong").first()).toHaveText("0 of 10");
    await page.getByRole("tab", { name: "Stats" }).click();
    await expect(page.getByText("your stats will appear here")).toBeVisible();
  });

  test("fits a phone and works offline after one visit", async ({ page, context }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra).toBeLessThanOrEqual(0);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator(".slot")).toHaveCount(10);
  });
});
