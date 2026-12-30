import { expect, test } from "@playwright/test";

test.describe("launch smoke", () => {
  test("redirects the root path to English and loads GA in production", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("heading", { name: "Mentors" })).toBeVisible();
    await expect(page.getByText("Keep Scrolling")).toBeVisible();
    await expect(
      page.locator('script[src*="googletagmanager.com/gtag/js?id=G-P0M4ZMVE47"]'),
    ).toHaveCount(1);
  });

  test("switches locale from English to Spanish", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("button", { name: /^es$/i }).click();

    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByText("Sigue desplazándote")).toBeVisible();
  });

  test("redirects the legacy stories route to Brave Mentors", async ({ page }) => {
    const redirect = await page.request.get("/en/stories", { maxRedirects: 0 });

    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe("/en/brave-mentors");

    await page.goto("/en/stories");
    await expect(page).toHaveURL(/\/en\/brave-mentors$/);
    await expect(page.getByRole("heading", { name: "Mentors" })).toBeVisible();
    await expect(
      page.getByText(
        "Empowering the next generation through mentorship, guidance, and encouragement. Helping young people build confidence, overcome challenges, and discover their own bravery.",
      ),
    ).toBeVisible();

    const spanishRedirect = await page.request.get("/es/stories", { maxRedirects: 0 });
    expect(spanishRedirect.status()).toBe(308);
    expect(spanishRedirect.headers().location).toBe("/es/brave-mentors");

    await page.goto("/es/brave-mentors");
    await expect(page.getByRole("heading", { name: "Valientes" })).toBeVisible();
  });

  test("shows the 2027 camp dates and open registration in both languages", async ({ page }) => {
    const registrationUrl = "https://bravecamp.campmanagement.com/p/request_for_info_m.php?action=enroll";
    const locales = [
      { locale: "en", homeDate: "August 15–22, 2027", cardDate: "August 15–22, 2027", register: "Register Today" },
      { locale: "es", homeDate: "15–22 de agosto de 2027", cardDate: "15–22 de agosto de 2027", register: "Regístrate Hoy" },
    ];

    for (const { locale, homeDate, cardDate, register } of locales) {
      await page.goto(`/${locale}`);
      await expect(page.getByRole("heading", { name: new RegExp(homeDate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) })).toBeVisible();
      await expect(page.getByRole("link", { name: register, exact: true })).toHaveAttribute("href", registrationUrl);

      await page.goto(`/${locale}/brave-camp/for-parents`);
      await expect(page.getByText(cardDate, { exact: true })).toBeVisible();
      const registrationLinks = page.getByRole("link", { name: register, exact: true });
      await expect(registrationLinks.first()).toHaveAttribute("href", registrationUrl);
    }
  });

  test("opens and closes the donate modal", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("button", { name: "Donate" }).first().click();

    const dialog = page.getByRole("dialog", { name: "Donate" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('iframe[title="Donate"]')).toBeVisible();

    await dialog.getByRole("button", { name: "Close donation form" }).click();
    await expect(dialog).toBeHidden();
  });

  test("opens and closes the contact email modal", async ({ page }) => {
    await page.goto("/en/brave-camp/for-parents");

    await page.getByRole("link", { name: "Contact Us", exact: true }).click();

    const dialog = page.getByRole("dialog", { name: "Contact Us" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("bravecamp@todayimbrave.org")).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Copy Email" })).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Open Email App" })).toHaveAttribute(
      "href",
      /^mailto:bravecamp@todayimbrave\.org/,
    );

    await dialog.getByRole("button", { name: "Close contact dialog" }).click();
    await expect(dialog).toBeHidden();
  });

  test("renders the branded 404 page for missing locale routes", async ({ page }) => {
    const response = await page.goto("/en/does-not-exist");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page Not Found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Return Home" })).toBeVisible();
  });
});

test.describe("BraveWear store (sample products)", () => {
  test("adds a tee from the product page, edits the cart, and keeps it on reload", async ({ page }) => {
    await page.goto("/en/bravewear");
    await page.getByRole("link", { name: "Brave Tee – Black", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/bravewear\/products\/brave-tee-black$/);

    // A size is required.
    const add = page.getByRole("button", { name: /^Add to Cart —/ });
    await add.click();
    await expect(page.getByRole("alert").filter({ hasText: "Select a size" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // The chosen size carries over when switching color.
    await page.getByRole("button", { name: "L", exact: true }).click();
    await page.getByRole("link", { name: "Tan", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Brave Tee – Tan" })).toBeVisible();
    await expect(page.getByRole("button", { name: "L", exact: true })).toHaveAttribute("aria-pressed", "true");
    await add.click();

    const cart = page.getByRole("dialog", { name: "Your Cart" });
    await expect(cart.getByText("Tan / L")).toBeVisible();
    await cart.getByRole("button", { name: "Increase quantity" }).click();
    await expect(cart.getByRole("heading", { name: "Your Cart (2)" })).toBeVisible();
    await expect(cart.getByText("$56.00")).toHaveCount(2);

    await cart.getByRole("button", { name: /^Checkout/ }).click();
    await expect(cart.getByText("Checkout isn't available yet", { exact: false })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(cart).toBeHidden();
    await page.reload();
    await page.getByRole("button", { name: "Cart (2)" }).click();
    await cart.getByRole("button", { name: /^Remove/ }).click();
    await expect(cart.getByText("Your cart is empty.")).toBeVisible();
  });

  test("asks for a size on product cards and filters by color in Spanish", async ({ page }) => {
    await page.goto("/es/bravewear/shop");
    await page.getByLabel("Filtrar").selectOption({ label: "Canela" });
    await expect(page.getByRole("article")).toHaveCount(1);

    await page.getByRole("button", { name: "Agregar al Carrito: Brave Tee – Canela" }).click();
    await page.getByRole("button", { name: "M", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Tu Carrito" }).getByText("Canela / M")).toBeVisible();
  });
});

test.describe("mobile smoke", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens the mobile menu and navigates to Brave Camp", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("button", { name: "Open menu" }).click();

    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("link", { name: "Brave Camp", exact: true }).click();

    await expect(page).toHaveURL(/\/en\/brave-camp\/about$/);
    await expect(dialog).toBeHidden();
  });
});
