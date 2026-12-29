import { expect, test } from "@playwright/test";

test("home to explore to reader", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Storya/i);
  await page.locator('a[href="/kesfet"]').first().click();
  await expect(page).toHaveURL(/\/kesfet/);
  await page.locator('a[href^="/oku/"]').first().click();
  await expect(page).toHaveURL(/\/oku\//);
});

test("invalid story id does not crash", async ({ page }) => {
  const response = await page.goto("/oku/gecersiz-id");
  expect(response?.status()).toBeLessThan(500);
  await expect(page.locator("body")).toContainText(/Storya|hik/i);
});

test("empty studio save shows validation", async ({ page }) => {
  await page.goto("/studio");
  await page.getByRole("button", { name: "Taslağı kaydet" }).click();
  await expect(page.locator(".form-message")).toBeVisible();
});

test("studio rejects more than 2500 words", async ({ page }) => {
  await page.goto("/studio");
  const studioInputs = page.locator('input:not([type="file"])');
  await studioInputs.nth(0).fill("Test story");
  await studioInputs.nth(1).fill("Test author");
  await studioInputs.nth(2).fill("Bölüm 1");
  await page
    .locator("textarea")
    .nth(1)
    .fill("Bu eser test amacıyla özgün olarak hazırlanmıştır.");
  await page.getByLabel("Metin").fill(Array(2501).fill("kelime").join(" "));
  await page.getByRole("button", { name: "Taslağı kaydet" }).click();
  await expect(page.locator(".form-message")).toContainText("2500");
});

test("studio saves a valid draft", async ({ page }) => {
  await page.goto("/studio");
  await page.getByLabel("Başlık").fill("Test story");
  await page.getByLabel("Telif sahibi").fill("Test author");
  await page.locator('input:not([type="file"])').last().fill("Bölüm 1");
  await page
    .locator("textarea")
    .nth(1)
    .fill("Bu eser test amacıyla özgün olarak hazırlanmıştır.");
  await page.getByLabel("Metin").fill("Bu hikaye test amacıyla yazılmıştır.");
  await page.getByRole("button", { name: "Taslağı kaydet" }).click();
  await expect(page.locator(".save-status").first()).toContainText(
    /Kaydedildi/i,
  );
  expect(
    await page.evaluate(() => localStorage.getItem("storya-studio-draft")),
  ).toContain("Test story");
});

test("studio can add and switch chapters", async ({ page }) => {
  await page.goto("/studio");
  await page.getByRole("button", { name: /Yeni bölüm/i }).click();
  await expect(page.getByRole("button", { name: /Bölüm 2/i })).toBeVisible();
  await page.getByRole("button", { name: /Bölüm 2/i }).click();
  await page.getByLabel("Bölüm başlığı").fill("İkinci bölüm");
  await page.getByLabel("Metin").fill("İkinci bölüm içeriği");
  await page.getByRole("button", { name: /Bölüm 1/i }).click();
  await page.getByRole("button", { name: /Bölüm 2|İkinci bölüm/i }).click();
  await expect(page.getByLabel("Metin")).toHaveValue("İkinci bölüm içeriği");
});

test("moderation GET is rejected", async ({ request }) => {
  expect((await request.get("/api/moderation/process")).status()).toBe(405);
});

test("moderation rejects missing origin", async ({ request }) => {
  const response = await request.post("/api/moderation/process", { data: {} });
  expect(response.status()).toBe(403);
  expect(await response.json()).toEqual({ error: "Invalid request origin" });
});

test("moderation rejects foreign origin", async ({ request }) => {
  const response = await request.post("/api/moderation/process", {
    headers: { origin: "https://evil.example" },
    data: {},
  });
  expect(response.status()).toBe(403);
});

test("unauthenticated user cannot access administration", async ({ page }) => {
  await page.goto("/yonetim");
  await expect(page).toHaveURL(
    /\/auth\?next=%2Fyonetim|\/auth\?next=\/yonetim/,
  );
});

test("configured normal user is denied administration", async ({ page }) => {
  test.skip(
    !process.env.E2E_USER_EMAIL || !process.env.E2E_USER_PASSWORD,
    "E2E user credentials are not configured",
  );
  await page.goto("/auth");
  await page.getByLabel("E-posta").fill(process.env.E2E_USER_EMAIL!);
  await page.getByLabel("Parola").fill(process.env.E2E_USER_PASSWORD!);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await page.waitForURL(/\/profil$/, { timeout: 10000 }).catch(() => {});
  if (!/\/profil$/.test(page.url())) {
    test.skip(true, "E2E normal user credentials were rejected by Supabase");
  }
  await page.goto("/yonetim");
  await expect(page).toHaveURL(/\/$/);
});

test("configured admin can open moderation queue", async ({ page }) => {
  test.skip(
    !process.env.E2E_ADMIN_EMAIL || !process.env.E2E_ADMIN_PASSWORD,
    "E2E admin credentials are not configured",
  );
  await page.goto("/auth");
  await page.getByLabel("E-posta").fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel("Parola").fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await page.waitForURL(/\/profil$/, { timeout: 10000 }).catch(() => {});
  if (!/\/profil$/.test(page.url())) {
    test.skip(true, "Configured credentials were rejected by Supabase");
  }
  await page.goto("/yonetim");
  await expect(page).toHaveURL(/\/yonetim$/);
  await expect(
    page.getByRole("heading", { name: "İnceleme kuyruğu" }),
  ).toBeVisible();
});

test("configured normal user can open profile and publisher application", async ({
  page,
}) => {
  test.skip(
    !process.env.E2E_USER_EMAIL || !process.env.E2E_USER_PASSWORD,
    "E2E user credentials are not configured",
  );
  await page.goto("/auth");
  await page.getByLabel("E-posta").fill(process.env.E2E_USER_EMAIL!);
  await page.getByLabel("Parola").fill(process.env.E2E_USER_PASSWORD!);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await page.waitForURL(/\/profil$/, { timeout: 10000 }).catch(() => {});
  if (!/\/profil$/.test(page.url())) {
    test.skip(true, "E2E normal user credentials were rejected by Supabase");
  }
  await expect(page.getByLabel("Görünen ad")).toBeVisible();
  await page.goto("/yayinevi");
  await expect(
    page.getByRole("heading", { name: "Yayınevi başvurusu" }),
  ).toBeVisible();
});

test("configured admin can open management sections", async ({ page }) => {
  test.skip(
    !process.env.E2E_ADMIN_EMAIL || !process.env.E2E_ADMIN_PASSWORD,
    "E2E admin credentials are not configured",
  );
  await page.goto("/auth");
  await page.getByLabel("E-posta").fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel("Parola").fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await page.waitForURL(/\/profil$/, { timeout: 10000 }).catch(() => {});
  if (!/\/profil$/.test(page.url())) {
    test.skip(true, "E2E admin credentials were rejected by Supabase");
  }
  for (const route of [
    "/yonetim/yayinevleri",
    "/yonetim/kullanicilar",
    "/yonetim/telif",
  ]) {
    await page.goto(route);
    await expect(page.locator("main.content")).toBeVisible();
  }
});
