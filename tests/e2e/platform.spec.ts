import { expect, test } from "@playwright/test";

test.describe("AK Groups & Finance — Complete Real Estate Platform Audit", () => {
  test("1. Homepage renders all core sections, assets load cleanly, and zero horizontal overflow on desktop & mobile", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Find More Than a Home.");
    await expect(page.getByAltText(/Contemporary coastal residential architecture/i)).toBeVisible();
    await expect(page.getByTestId("architectural-walkthrough").locator("img")).toBeVisible();

    // Switch architectural chapter to verify instant gallery swap
    await page.getByRole("button", { name: /04 — Daylit Living Room/i }).click();
    await expect(page.getByRole("heading", { name: "Daylit Living Room" })).toBeVisible();

    // Check critical images loaded without broken naturalWidth
    const imgFailures = await page.evaluate(() => {
      return Array.from(document.images)
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(imgFailures).toEqual([]);

    // Check desktop horizontal overflow
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBe(false);

    // Check 360px & 390px mobile horizontal overflow
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const mobileOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(mobileOverflow).toBe(false);
    }
  });

  test("2. Natural-language property search, URL-persisted filters, Open Plots filter hiding, and Comparison", async ({
    page,
  }) => {
    await page.goto("/");

    const nlInput = page.getByLabel("Natural language property query");
    await nlInput.fill("Show me 3 BHK flats under ₹60 lakh near Gajuwaka.");
    await page.getByRole("button", { name: /Interpret Query/i }).click();
    await expect(page.getByText("Area: Gajuwaka")).toBeVisible();
    await expect(page.getByText("3 BHK", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: /Search Properties/i }).click();
    await expect(page).toHaveURL(/\/properties\?/);
    await expect(page.getByTestId("property-card-AKG-001")).toBeVisible();

    // Verify Open Plots hides bedroom filter
    await page.getByLabel("Property Category").selectOption("Open Plots");
    await expect(page.getByLabel("Min Bedrooms")).toHaveCount(0);

    // Compare AKG-001 and AKG-002 via /properties
    await page.goto("/properties");
    const firstCompare = page.getByTestId("property-card-AKG-001").getByRole("button", { name: /Compare/i });
    const secondCompare = page.getByTestId("property-card-AKG-002").getByRole("button", { name: /Compare/i });
    await firstCompare.click();
    await secondCompare.click();

    await page.goto("/compare");
    await expect(page.getByText("Compare Properties (2/4)")).toBeVisible();
    await expect(page.getByText("AKG-001")).toBeVisible();
    await expect(page.getByText("AKG-002")).toBeVisible();
  });

  test("3. Private Price Protection: AKG-003 never exposes asking price, owner phone, or internal notes in HTML, JSON-LD, or API", async ({
    page,
    request,
  }) => {
    // Public API check
    const apiRes = await request.get("/api/properties");
    expect(apiRes.status()).toBe(200);
    const apiBody = await apiRes.text();
    expect(apiBody).toContain("AKG-003");
    expect(apiBody).not.toContain("24500000");
    expect(apiBody).not.toContain("9988776655");
    expect(apiBody).not.toContain("confidential-seller");

    // Public SSR HTML + JSON-LD check
    await page.goto("/property/private-sea-breeze-signature-villa-visakhapatnam");
    await expect(page.getByTestId("property-price-display")).toContainText("Price on Request");
    const html = await page.content();
    expect(html).not.toContain("24500000");
    expect(html).not.toContain("9988776655");
    expect(html).not.toContain("confidential-seller");
  });

  test("4. Language toggle (English <-> Telugu) persists across reload", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("language-toggle").click();
    await expect(page.locator("h1")).toContainText("నివాసాన్ని మించి");
    await page.reload();
    await expect(page.locator("h1")).toContainText("నివాసాన్ని మించి");
    // Switch back to English cleanly
    await page.getByTestId("language-toggle").click();
    await expect(page.locator("h1")).toContainText("Find More Than a Home.");
  });

  test("5. Interactive Home Loan EMI Calculator updates output accurately", async ({ page }) => {
    await page.goto("/home-loans");
    const priceInput = page.locator("#emi-price-input");
    const rateInput = page.locator("#emi-rate-input");
    await priceInput.fill("2400000");
    await rateInput.fill("0");
    // With 20% down payment (19.2L loan) over 20 yrs (240 mos) at 0%, EMI = 8,000
    await expect(page.getByTestId("emi-monthly-output")).toContainText("8,000");
  });

  test("6. Unauthorized Admin Access is strictly blocked at API and UI routes", async ({
    page,
    request,
  }) => {
    const leadsRes = await request.get("/api/admin/leads");
    expect(leadsRes.status()).toBe(401);

    const propsRes = await request.get("/api/admin/properties");
    expect(propsRes.status()).toBe(401);

    const settingsRes = await request.put("/api/admin/settings", {
      data: { brand_name: "Hijacked" },
    });
    expect(settingsRes.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("7. End-to-End Customer Enquiry, Site Visit, Owner Submission & Admin CRM / Moderation Journey", async ({
    page,
  }) => {
    const runTag = String(Date.now()).slice(-6);
    const uniquePhone = `+91-98${Math.floor(10000000 + Math.random() * 89999999)}`;
    const buyerName = `E2E Buyer ${runTag}`;
    const visitorName = `E2E Visitor ${runTag}`;
    const ownerName = `Owner Venkat ${runTag}`;

    // Customer submits Property Enquiry on AKG-001
    await page.goto("/property/east-facing-3bhk-apartment-sri-nagar-gajuwaka");
    await page.getByPlaceholder("Your full name").fill(buyerName);
    await page.getByPlaceholder("+91 98480 12345").fill(uniquePhone);
    await page.getByLabel(/I agree to be contacted/i).check();
    await page.getByRole("button", { name: /Submit Enquiry/i }).click();
    await expect(page.getByTestId("enquiry-success")).toBeVisible();

    // Customer requests Site Visit
    await page.getByRole("button", { name: /Schedule a Site Visit/i }).click();
    await page.getByPlaceholder("Your full name").fill(visitorName);
    await page.getByPlaceholder("+91 98480 12345").fill(uniquePhone);
    await page.getByLabel(/I agree to be contacted/i).check();
    await page.getByRole("button", { name: /Request Site Visit/i }).click();
    await expect(page.getByTestId("site-visit-success")).toBeVisible();

    // Owner submits a property via /sell-property
    await page.goto("/sell-property");
    await page.getByPlaceholder("Your full name").fill(ownerName);
    await page.getByPlaceholder("+91 98480 12345").fill(uniquePhone);
    await page.getByPlaceholder("e.g. ₹62 Lakh").fill("₹55 Lakh");
    await page.getByPlaceholder("e.g. Sri Nagar, Gajuwaka, Visakhapatnam").fill("Gajuwaka Phase 2");
    await page.getByPlaceholder(/Describe floor level/i).fill("Clean 2 BHK residential unit ready for buyer inspection.");
    await page.getByLabel(/I confirm I am authorized/i).check();
    await page.getByRole("button", { name: /Submit Property for Review/i }).click();
    await expect(page.getByTestId("owner-submission-success")).toBeVisible();

    // Verify /login prioritizes Customer Login first and routes Customer Login -> /customer/login
    await page.goto("/login");
    await expect(page.locator("body")).not.toContainText(/Staff Sign In/i);
    await page.locator("#main-content").getByRole("link", { name: /Customer Login/i }).click();
    await expect(page).toHaveURL(/\/customer\/login/);
    await expect(page.getByRole("tab", { name: /Log In/i })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Sign Up/i })).toBeVisible();
    await page.getByRole("button", { name: /Sign In as Demo Customer/i }).click();
    await expect(page).toHaveURL(/\/favorites/);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/auth/logout")),
      page.getByTitle("Sign out").click(),
    ]);

    // Navigate from Customer Portal to Staff Login (?portal=staff) and auto-sign-in as Super Admin
    await page.goto("/customer/login");
    await page.locator("#main-content").getByRole("link", { name: /Staff Login/i }).click();
    await expect(page).toHaveURL(/\/login\?portal=staff/);
    await expect(page.getByRole("heading", { name: /Staff Sign In/i })).toBeVisible();
    await page.getByRole("button", { name: /Super Admin/i }).click();
    await expect(page).toHaveURL(/\/admin/);

    // Verify Enquiry appears in Admin Leads CRM and move stage to Contacted
    await page.getByRole("button", { name: /^Leads$/i }).click();
    await expect(page.getByText(buyerName)).toBeVisible();
    await page.getByLabel(`Stage for ${buyerName}`).selectOption("contacted");

    // Verify Site Visit is pending and confirm it
    await page.getByRole("button", { name: /Site Visits/i }).click();
    await expect(page.getByText(visitorName)).toBeVisible();
    const visitRow = page.locator("tr", { hasText: visitorName });
    await visitRow.getByRole("button", { name: /Confirm/i }).click();
    await expect(visitRow).toContainText(/confirmed/i);

    // Verify Owner Submission sits in moderation queue and convert to draft
    await page.getByRole("button", { name: /Owner Submissions/i }).click();
    await expect(page.getByText(ownerName)).toBeVisible();
    const subCard = page.getByRole("article", { name: `Owner submission from ${ownerName}` });
    await subCard.getByRole("button", { name: /Approve & Create Draft Property/i }).click();
    await expect(page.getByText(/Converted to DRAFT listing/i)).toBeVisible();
  });

  test("8. Invalid routes return proper 404 without crashes", async ({ page }) => {
    const res = await page.goto("/property/non-existent-slug-check");
    expect(res?.status()).toBe(404);
  });
});
