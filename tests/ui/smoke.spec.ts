import { test, expect } from "@playwright/test";

test("the catalog opens", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Catalog | BookNest");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Book catalog",
  );
});
