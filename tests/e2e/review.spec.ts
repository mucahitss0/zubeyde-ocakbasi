import { test, expect } from "@playwright/test";

test.describe("Değerlendirme akışı (sitede yayınlanmaz)", () => {
  test.use({
    userAgent: `E2E-Review-${Date.now()}-${Math.random()}`,
  });

  test("puan seçilmeden gönderilirse hata verir", async ({ page }) => {
    await page.goto("/degerlendir");
    await page.getByTestId("rev-kvkk").check();
    await page.getByTestId("rev-submit").click();
    await expect(page.getByTestId("review-error")).toBeVisible();
  });

  test("geçerli değerlendirme teşekkür sayfasına gider ve sitede yayınlanmaz", async ({
    page,
  }) => {
    const uniqueComment = `E2E-GIZLI-YORUM-${Date.now()}`;
    await page.goto("/degerlendir?masa=m01");

    await page.getByTestId("overall-star-4").click();
    await page
      .getByLabel("Görüş ve Önerileriniz (İsteğe Bağlı)")
      .fill(uniqueComment);
    await page.getByLabel("Adınız").fill("E2E Test");
    await page.getByTestId("rev-kvkk").check();
    await page.getByTestId("rev-submit").click();

    await expect(page).toHaveURL(/\/degerlendir\/tesekkurler$/);
    await expect(page.getByRole("heading", { name: "Teşekkür ederiz" })).toBeVisible();

    // Yorum hiçbir kamuya açık sayfada görünmemeli
    for (const path of ["/", "/menu", "/hakkimizda", "/iletisim"]) {
      await page.goto(path);
      await expect(page.locator("body")).not.toContainText(uniqueComment);
    }
  });
});
