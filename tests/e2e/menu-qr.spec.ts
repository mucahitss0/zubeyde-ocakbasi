import { test, expect } from "@playwright/test";

test.describe("QR ve PDF menü", () => {
  test("/q/menu -> /menu yönlendirmesi çalışır", async ({ page }) => {
    await page.goto("/q/menu");
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.getByRole("heading", { name: "Menü", level: 1 })).toBeVisible();

    const hasPages = (await page.locator("img[alt*='Sayfa']").count()) > 0;
    if (!hasPages) {
      await expect(page.getByText("Menü yakında")).toBeVisible();
    }
  });

  test("/q/m01 -> /menu?masa=m01 ve Masa 1 bandı", async ({ page }) => {
    await page.goto("/q/m01");
    await expect(page).toHaveURL(/\/menu\?masa=m01/);
    await expect(page.getByTestId("table-banner")).toContainText("Masa 1");
  });
});
