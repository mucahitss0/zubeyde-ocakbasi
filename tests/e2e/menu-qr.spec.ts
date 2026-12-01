import { test, expect } from "@playwright/test";

test.describe("Tek QR ve PDF menü", () => {
  test("/q/menu -> /qr Menüyü Gör indirmeden yeni sekmede tam ekran açar", async ({
    page,
  }) => {
    await page.goto("/q/menu");
    await expect(page).toHaveURL(/\/qr$/);

    const menuChoice = page.getByTestId("qr-choice-menu");
    await expect(menuChoice).toBeVisible();
    await expect(menuChoice).toHaveAttribute("target", "_blank");
    await expect(menuChoice).toHaveAttribute("href", "/menu/gor");
    await expect(page.getByTestId("qr-choice-review")).toBeVisible();

    let downloaded = false;
    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      menuChoice.click(),
    ]);
    popup.on("download", () => {
      downloaded = true;
    });
    await popup.waitForLoadState("networkidle");
    await expect(popup).toHaveURL(/\/menu\/gor$/);
    expect(downloaded).toBe(false);

    const hasFullscreen =
      (await popup.getByTestId("fullscreen-menu-viewer").count()) > 0;
    if (hasFullscreen) {
      await expect(popup.getByTestId("fullscreen-menu-viewer")).toBeVisible();
    } else {
      await expect(popup.getByText("Menü yakında")).toBeVisible();
    }
    await popup.close();

    await page.getByTestId("qr-choice-review").click();
    await expect(page.getByTestId("qr-view-review")).toBeVisible();
    await page.getByTestId("qr-back-home").click();
    await expect(page.getByTestId("qr-landing")).toBeVisible();
  });

  test("diğer /q/* kodları da tek ortak /qr ekranına yönlenir", async ({
    page,
  }) => {
    await page.goto("/q/m01");
    await expect(page).toHaveURL(/\/qr$/);
    await expect(page.getByTestId("table-banner")).toHaveCount(0);
  });

  test("/menu doğrudan menü sayfası açılır", async ({ page }) => {
    await page.goto("/menu");
    await expect(
      page.getByRole("heading", { name: "Menü", level: 1 }),
    ).toBeVisible();
  });
});
