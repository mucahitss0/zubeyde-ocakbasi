import { test, expect } from "@playwright/test";

test.describe("Rezervasyon akışı", () => {
  test.use({
    userAgent: `E2E-Reservation-${Date.now()}-${Math.random()}`,
  });

  test("KVKK işaretsiz gönderimde hata verir", async ({ page }) => {
    await page.goto("/rezervasyon");
    await page.getByLabel("Ad Soyad").fill("E2E Test");
    await page.getByLabel("Cep Telefonu").fill("05551112233");

    const timeSelect = page.getByLabel("Saat");
    const options = await timeSelect.locator("option").count();
    if (options === 0 || (await timeSelect.isDisabled())) {
      test.skip(true, "Uygun rezervasyon saati kalmadığı için atlandı.");
    }

    await page.getByTestId("res-submit").click();
    await expect(page.getByTestId("reservation-error")).toBeVisible();
  });

  test("online sınır üstü kişi sayısında telefon uyarısı gösterir", async ({
    page,
  }) => {
    await page.goto("/rezervasyon");
    await page.getByLabel("Kişi Sayısı").fill("25");
    await expect(page.getByTestId("party-limit-warning")).toBeVisible();
    await expect(page.getByTestId("res-submit")).toBeDisabled();
  });

  test("geçerli talep durum sayfasına yönlendirir", async ({ page }) => {
    await page.goto("/rezervasyon");

    // Yarını seçerek gün sonu slot daralmasından kaçın
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    await page.getByLabel("Tarih").fill(tomorrow);

    const timeSelect = page.getByLabel("Saat");
    await expect(timeSelect).toBeEnabled();

    await page.getByLabel("Ad Soyad").fill("E2E Test");
    await page.getByLabel("Cep Telefonu").fill("05551112233");
    await page.getByTestId("res-kvkk").check();
    await page.getByTestId("res-submit").click();

    await expect(page).toHaveURL(/\/rezervasyon\/durum\/[A-Z0-9]{8}$/);
    await expect(page.getByTestId("reservation-status-badge")).toContainText(
      /Onay Bekliyor|Onaylandı/,
    );
  });
});
