import { test, expect } from "@playwright/test";

test.describe("QR ve PDF menü", () => {
  test("/q/menu -> /qr iki seçenekli karşılama ekranı çalışır", async ({
    page,
  }) => {
    await page.goto("/q/menu");
    await expect(page).toHaveURL(/\/qr$/);

    await expect(page.getByTestId("qr-choice-menu")).toBeVisible();
    await expect(page.getByTestId("qr-choice-review")).toBeVisible();

    await page.getByTestId("qr-choice-menu").click();
    await expect(page.getByTestId("qr-view-menu")).toBeVisible();
    const hasPages = (await page.locator("img[alt*='Sayfa']").count()) > 0;
    if (!hasPages) {
      await expect(page.getByText("Menü yakında")).toBeVisible();
    }

    await page.getByTestId("qr-back-home").click();
    await expect(page.getByTestId("qr-landing")).toBeVisible();

    await page.getByTestId("qr-choice-review").click();
    await expect(page.getByTestId("qr-view-review")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Deneyiminizi Değerlendirin" }),
    ).toBeVisible();
  });

  test("/q/m01 -> /qr?masa=m01 ve Masa 1 bandı", async ({ page }) => {
    await page.goto("/q/m01");
    await expect(page).toHaveURL(/\/qr\?masa=m01/);
    await expect(page.getByTestId("table-banner")).toContainText("Masa 1");
  });

  test("/menu doğrudan menü sayfası açılır", async ({ page }) => {
    await page.goto("/menu");
    await expect(
      page.getByRole("heading", { name: "Menü", level: 1 }),
    ).toBeVisible();
  });
});
