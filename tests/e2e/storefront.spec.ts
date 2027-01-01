import { expect, test } from "@playwright/test";

const API_URL = process.env.E2E_API_URL || "http://127.0.0.1:8000";

test.describe("Storefront End-to-End Flow against Live Backend", () => {
  test("customer browses shop, views product JSON-LD, checks out via WhatsApp without address in link, and tracks order", async ({
    page,
    request,
  }) => {
    // 1. Disallowed origin is refused by live backend CORS
    const badCors = await request.get(`${API_URL}/healthz`, {
      headers: { Origin: "https://evil-attacker.example" },
    });
    expect(badCors.ok()).toBeTruthy();
    expect(badCors.headers()["access-control-allow-origin"]).toBeUndefined();

    // 2. Paint only: farm goods stay in the API but never show on this site
    const all = await (await request.get(`${API_URL}/api/v1/storefront/products/`)).json();
    expect(all.results.map((p: { slug: string }) => p.slug)).toContain("farm-fresh-eggs");
    expect((await request.get("/product/farm-fresh-eggs")).status()).toBe(404);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/egg|poultry|farm|crop/i);

    // 3. Shop page loads seeded product from live API
    await page.goto("/shop");
    await expect(page.getByText("Royal Silk Emulsion")).toBeVisible();
    await expect(page.getByText("Farm Fresh Eggs")).toHaveCount(0);
    // It only shows the paints: nothing to fill in or filter
    await expect(page.getByRole("main").locator("input, select")).toHaveCount(0);
    await page.getByRole("link", { name: /Royal Silk Emulsion/i }).first().click();

    // 4. Product detail page shows JSON-LD structured data, prices & wholesale threshold
    await expect(page).toHaveURL(/\/product\/royal-silk-emulsion/);
    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdRaw).toContain('"@type":"Product"');
    expect(jsonLdRaw).toContain('"priceCurrency":"NGN"');
    await expect(page.locator("body")).toContainText("Wholesale price");

    // 5. Add 2 tins to cart and proceed to checkout
    await page.getByLabel("Quantity").fill("2");
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await expect(page.getByRole("status")).toContainText("Added 2");
    await page.getByRole("link", { name: "View Cart" }).click();
    await expect(page).toHaveURL(/\/cart/);
    await page.getByRole("link", { name: /Proceed to Checkout/i }).click();

    // 6. Complete guest checkout with Nigerian phone format
    await expect(page).toHaveURL(/\/checkout/);
    const secretAddress = "Plot 99 Private Street Barnawa";
    await page.getByLabel("Full name").fill("Ibrahim Musa");
    await page.getByLabel("Phone number (Nigeria)").fill("0803 777 8888");
    await page.getByLabel("State").fill("Kaduna");
    await page.getByLabel("Area or landmark").fill("Barnawa");
    await page.getByLabel("Delivery address").fill(secretAddress);
    await page.getByRole("button", { name: "Place Order" }).click();

    // 7. Confirmation page shows saved order number + Continue on WhatsApp link (address OMITTED)
    await expect(page).toHaveURL(/\/order-confirmed/);
    await expect(page.getByRole("heading", { name: /Order Saved/i })).toBeVisible();
    const orderHeading = await page.getByRole("heading", { level: 2 }).first().textContent();
    const match = orderHeading?.match(/Order\s+(PNT-\S+)/);
    expect(match).not.toBeNull();
    const orderNumber = match![1];

    const waLink = page.getByRole("link", { name: "Continue on WhatsApp" });
    await expect(waLink).toBeVisible();
    const waHref = await waLink.getAttribute("href");
    expect(waHref).toContain("https://wa.me/");
    expect(waHref).toContain(orderNumber);
    // Delivery address must NEVER be leaked into the WhatsApp URL
    expect(decodeURIComponent(waHref ?? "")).not.toContain(secretAddress);

    // 8. Order tracking verifies order exists in DB even without opening WhatsApp
    await page.goto("/track-order");
    await page.getByLabel(/Order Number/i).fill(orderNumber);
    await page.getByLabel(/Phone/i).fill("08037778888");
    await page.getByRole("button", { name: /Check Status/i }).click();
    await expect(page.locator("body")).toContainText(orderNumber);
    await expect(page.locator("body")).toContainText("Royal Silk Emulsion");
  });
});
