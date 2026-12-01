import { test, expect } from "@playwright/test";

test.describe("Yönetim paneli güvenliği ve akışları", () => {
  test("giriş yapmadan /admin girişe yönlendirir, export 401 döner", async ({
    page,
    request,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/giris/);

    const exportRes = await request.get("/admin/raporlar/export?type=reviews");
    expect(exportRes.status()).toBe(401);
  });

  test("yönetici girişi, rezervasyon onayı, saat ayarı ve CSV indirme", async ({
    page,
    browser,
  }) => {
    const email = process.env.E2E_ADMIN_EMAIL;
    const password = process.env.E2E_ADMIN_PASSWORD;
    test.skip(!email || !password, "E2E_ADMIN_EMAIL / PASSWORD tanımlı değil.");

    // 1) Önce yeni bir rezervasyon oluştur
    const guestCtx = await browser.newContext({
      userAgent: `E2E-AdminRes-${Date.now()}`,
    });
    const guestPage = await guestCtx.newPage();
    await guestPage.goto("/rezervasyon");
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    await guestPage.getByLabel("Tarih").fill(tomorrow);
    await guestPage.getByLabel("Ad Soyad").fill("E2E Test");
    await guestPage.getByLabel("Cep Telefonu").fill("05559998877");
    await guestPage.getByTestId("res-kvkk").check();
    await guestPage.getByTestId("res-submit").click();
    await expect(guestPage).toHaveURL(/\/rezervasyon\/durum\/([A-Z0-9]{8})$/);
    const code = (await guestPage.getByTestId("reservation-code").innerText()).trim();
    await guestCtx.close();

    // 2) Admin girişi
    await page.goto("/admin/giris");
    await page.getByLabel("E-posta").fill(email!);
    await page.getByLabel("Şifre").fill(password!);
    await page.getByTestId("admin-login-submit").click();
    await expect(page).toHaveURL(/\/admin$/);

    // 3) Rezervasyonu onayla
    await page.goto("/admin/rezervasyonlar");
    await page.getByLabel("Tüm tarihler").check();
    await page.getByTestId(`confirm-${code}`).click();
    await expect(page.getByTestId(`reservation-row-${code}`)).toContainText("Onaylandı");

    // Durum sayfasında yansıdığını doğrula
    await page.goto(`/rezervasyon/durum/${code}`);
    await expect(page.getByTestId("reservation-status-badge")).toContainText("Onaylandı");

    // 4) Şube saatlerini kaydet & doğrula
    await page.goto("/admin/ayarlar/sube");
    const monClose = page.getByLabel("Pazartesi kapanış");
    const prevClose = await monClose.inputValue();
    const nextClose = prevClose === "01:00" ? "00:30" : "01:00";
    await monClose.selectOption(nextClose);
    await page.getByTestId("save-branch-btn").click();
    await page.reload();
    await expect(page.getByLabel("Pazartesi kapanış")).toHaveValue(nextClose);
    await page.getByLabel("Pazartesi kapanış").selectOption(prevClose);
    await page.getByTestId("save-branch-btn").click();

    // 5) CSV indir
    const csvRes = await page.request.get("/admin/raporlar/export?type=reviews");
    expect(csvRes.status()).toBe(200);
    expect(csvRes.headers()["content-type"]).toContain("text/csv");
  });
});
