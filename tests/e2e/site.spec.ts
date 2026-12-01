import { test, expect } from "@playwright/test";

test.describe("Genel site ve duyarlı yerleşim", () => {
  test("ana sayfa, Türkçe karakterler ve navigasyon çalışır", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("body")).toContainText("Zübeyde Ocakbaşı");

    // Yatay taşma yok
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    if (isMobile) {
      await expect(page.getByRole("link", { name: "Rezervasyon", exact: true }).last()).toBeVisible();
      await page.getByRole("button", { name: "Menüyü aç" }).click();
      await expect(page.getByRole("navigation", { name: "Mobil menü" })).toBeVisible();
    } else {
      const nav = page.getByRole("navigation", { name: "Ana menü" });
      await expect(nav.getByRole("link", { name: "Menü" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Rezervasyon" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Galeri" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Hakkımızda" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "İletişim" })).toBeVisible();
    }
  });

  test("kurumsal sayfalar ve KVKK açılır", async ({ page }) => {
    for (const path of ["/hakkimizda", "/iletisim", "/kvkk", "/galeri"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    }
  });
});
