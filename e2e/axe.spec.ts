import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? "")
  );
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
}

for (const colorScheme of ["dark", "light"] as const) {
  test(`no serious axe violations in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await expect(page.locator(".slot")).toHaveCount(10);
    await expectAccessible(page);
    await page.getByRole("button", { name: "Show answers" }).click();
    await expectAccessible(page);
    await page.getByRole("tab", { name: "Make a list" }).click();
    await expectAccessible(page);
    await page.getByRole("tab", { name: "Archive" }).click();
    await expectAccessible(page);
    await page.getByRole("tab", { name: "Stats" }).click();
    await expectAccessible(page);
  });
}
