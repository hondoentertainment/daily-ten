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
    await expect(page.getByRole("tab")).toHaveText(["Today", "Make a list", "Archive", "Stats"]);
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

  test("a player makes a list and a friend plays it from the link", async ({ page, browser }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Make a list" }).click();
    await page.getByLabel("Question or title").fill("<b>Our pets</b>");
    await page.getByLabel(/Answers, one on each line/).fill("Miso / The cat\nRex");
    await page.getByRole("button", { name: "Make the link" }).click();
    await expect(page.getByRole("alert")).toHaveText("Add at least 3 answers, one on each line.");
    await page.getByLabel(/Answers, one on each line/).fill("Miso / The cat\nRex\nTom");
    await page.getByLabel("Your name (optional)").fill("Zoë");
    await page.getByRole("button", { name: "Make the link" }).click();
    await page.locator(".made").getByRole("button", { name: "Play" }).click();
    await expect(page.locator(".prompt")).toHaveText("<b>Our pets</b>");
    const link = page.url();
    await page.getByRole("tab", { name: "Make a list" }).click();
    await page.locator(".made").getByRole("button", { name: "Play" }).click();
    await expect(page.locator(".prompt")).toHaveText("<b>Our pets</b>");

    const friend = await (await browser.newContext()).newPage();
    await friend.goto(`${link}&beat=2`);
    await expect(friend.getByText("Made by Zoë, not by Daily Tens.")).toBeVisible();
    await expect(friend.getByText("Your friend found 2.")).toBeVisible();
    for (const name of ["cat", "rex", "tom"]) await guess(friend, name);
    await expect(friend.getByText("You win, 3 to 2.")).toBeVisible();
    await friend.reload();
    await expect(friend.getByText("You win, 3 to 2.")).toBeVisible();
    // A friend's list must not touch the daily game.
    await friend.getByRole("button", { name: "Go to today’s list" }).click();
    await expect(friend.locator(".slot.open")).toHaveCount(10);
    expect(new URL(friend.url()).hash).toBe("");
    await friend.getByRole("tab", { name: "Stats" }).click();
    await expect(friend.getByText("your stats will appear here")).toBeVisible();
  });

  test("a list can still be shared when the browser refuses storage", async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("full", "QuotaExceededError");
      };
    });
    await page.goto("/");
    await page.getByRole("tab", { name: "Make a list" }).click();
    await page.getByLabel("Question or title").fill("Pets");
    await page.getByLabel(/Answers, one on each line/).fill("Miso\nRex\nTom");
    await page.getByRole("button", { name: "Make the link" }).click();
    await expect(page.getByRole("button", { name: "Share link" })).toBeFocused();
  });

  test("finishing today's list shares a challenge that opens the same list", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const names = await answersOnPage(page);
    const prompt = await page.locator(".prompt").textContent();
    await guess(page, names[0]!);
    await page.getByRole("button", { name: "Show answers" }).click();
    await page.getByRole("button", { name: "Challenge a friend" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    const link = text.split("\n").pop()!;
    expect(link).toMatch(/#day=\d{4}-\d\d-\d\d&beat=1$/);

    await page.evaluate(() => localStorage.clear());
    await page.goto("about:blank");
    await page.goto(link);
    await expect(page.getByText("Your friend found 1.")).toBeVisible();
    await expect(page.locator(".prompt")).toHaveText(prompt!);
    await page.goto("about:blank");
    await page.goto("/#list=broken");
    await expect(page.getByText("This link is incomplete")).toBeVisible();
    await page.getByRole("tab", { name: "Today" }).click();
    await expect(page.locator(".slot")).toHaveCount(10);
  });

  test("Back leaves a linked game, and a challenge does not outlive its day", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-01-20T12:00:00"));
    await page.goto("/");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    expect(new URL(page.url()).hash).toBe("");
    await page.getByRole("tab", { name: "Make a list" }).click();
    await page.getByLabel("Question or title").fill("Pets");
    await page.getByLabel(/Answers, one on each line/).fill("Miso\nRex\nTom");
    await page.getByRole("button", { name: "Make the link" }).click();
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await expect(page.getByText("A list from a friend")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("button", { name: "Make the link" })).toBeVisible();
    await page.goForward();
    await expect(page.getByText("A list from a friend")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("button", { name: "Make the link" })).toBeVisible();
    await page.getByRole("tab", { name: "Today" }).click();
    await page.evaluate(() => { location.hash = "#day=2027-01-19&beat=2"; });
    await expect(page.getByText("Your friend found 2.")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("heading", { name: /January 20/ })).toBeVisible();

    await page.goto("about:blank");
    await page.goto("/#day=2027-01-20&beat=3");
    await expect(page.getByText("Your friend found 3.")).toBeVisible();
    await page.clock.setFixedTime(new Date("2027-01-21T12:00:00"));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByText("Your friend found 3.")).toBeHidden();
    await expect(page.locator(".slot.open")).toHaveCount(10);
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
