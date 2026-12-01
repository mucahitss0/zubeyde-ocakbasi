import { test, expect } from "@playwright/test";

test.describe("Obenan değerlendirme mantığı (sitede yayınlanmaz)", () => {
  test.use({
    userAgent: `E2E-Review-${Date.now()}-${Math.random()}`,
  });

  test("puan seçilmeden gönderilirse hata verir", async ({ page }) => {
    await page.goto("/degerlendir");
    await page.getByTestId("rev-kvkk").check();
    await page.getByTestId("rev-submit").click();
    await expect(page.getByTestId("review-error")).toBeVisible();
  });

  test("1-3 puan gizli telafi rotası gösterir ve Google CTA çıkarmaz", async ({
    page,
  }) => {
    await page.goto("/degerlendir");
    await page.getByTestId("overall-star-2").click();
    await expect(page.getByTestId("obenan-negative-route")).toBeVisible();
    await expect(page.getByTestId("obenan-positive-route")).toHaveCount(0);
    await expect(page.getByTestId("google-review-btn")).toHaveCount(0);
  });

  test("4-5 puan olumlu rotayı açar, teşekkür sayfasına gider ve sitede yayınlanmaz", async ({
    page,
  }) => {
    const uniqueComment = `E2E-GIZLI-YORUM-${Date.now()}`;
    await page.goto("/degerlendir");

    await page.getByTestId("overall-star-4").click();
    await expect(page.getByTestId("obenan-positive-route")).toBeVisible();
    await expect(page.getByTestId("obenan-negative-route")).toHaveCount(0);

    await page
      .getByLabel("Görüş ve Önerileriniz (İsteğe Bağlı)")
      .fill(uniqueComment);
    await page.getByLabel("Adınız").fill("E2E Test");
    await page.getByTestId("rev-kvkk").check();
    await page.getByTestId("rev-submit").click();

    await expect(page).toHaveURL(/\/degerlendir\/tesekkurler\?puan=4$/);
    await expect(
      page.getByRole("heading", { name: "Teşekkür ederiz" }),
    ).toBeVisible();

    // Yorum hiçbir kamuya açık sayfada görünmemeli
    for (const path of ["/", "/qr", "/menu", "/hakkimizda", "/iletisim"]) {
      await page.goto(path);
      await expect(page.locator("body")).not.toContainText(uniqueComment);
    }
  });
});
