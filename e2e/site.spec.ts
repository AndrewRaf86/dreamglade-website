import { expect, test } from "@playwright/test";
import { brokenImages, events, installSpies, mailtoClicks, open, overflowingElements, scrollThrough } from "./helpers";

test.beforeEach(async ({ page }) => { await installSpies(page); });

const PAGES: Array<[string, RegExp]> = [
  ["/", /small-group retreat/i],
  ["/faq", /Common questions/i],
  ["/apply", /retreat inquiry/i],
  ["/safety-preparation", /Safety and preparation/i],
];

test.describe("public pages render", () => {
  for (const [path, h1] of PAGES) {
    test(`${path}: one H1, images load, no horizontal overflow`, async ({ page }) => {
      const res = await open(page, path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(h1);
      await scrollThrough(page);
      expect(await brokenImages(page)).toEqual([]);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
      expect(scrollWidth, "page scrolls horizontally").toBeLessThanOrEqual(clientWidth);
      expect(await overflowingElements(page), "text/elements clipped outside the viewport").toEqual([]);
    });
  }
});

test("404 page is a real 404 with a way back", async ({ page }) => {
  const res = await open(page, "/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText(/not found|404/i).first()).toBeVisible();
});

test("legacy URLs that used to 404 now redirect permanently", async ({ request }) => {
  const moved = {
    "/victor-sweden": "/#reviews",
    "/services": "/what-to-expect",
    "/resources": "/faq",
    "/privacy-tools": "/terms-and-conditions",
    "/about/shipibo-healers": "/#healers",
    "/about/ceremony/dsc03439": "/what-to-expect",
    "/about/medicinal-plant-dietas": "/master-plants",
    "/about/kambo-treatments": "/master-plants",
  };
  for (const [from, to] of Object.entries(moved)) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers().location, from).toBe(to);
  }
});

test("availability: cards render, none expired, CTA is a booking mailto and fires its event", async ({ page }) => {
  await open(page, "/");
  const section = page.locator("#availability");
  await section.scrollIntoViewIfNeeded();
  const cards = section.locator(".avail-card");
  expect(await cards.count()).toBeGreaterThan(0);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
  for (const label of await cards.locator(".avail-card__dates").allTextContents()) {
    const end = new Date(`${label.split(" – ").at(-1)} UTC`);
    expect(end.toISOString().slice(0, 10) >= today, `expired window: ${label}`).toBe(true);
  }
  const first = cards.first();
  await expect(first.locator(".avail-card__dates")).toBeVisible();
  const cta = first.locator("a.avail-card__cta");
  await expect(cta).toBeVisible();
  expect(await cta.getAttribute("href")).toMatch(/^mailto:booking@dreamglade\.com\?subject=/);
  await cta.click(); // navigation to mailto is cancelled by the spy: nothing is sent
  expect(await mailtoClicks(page)).toHaveLength(1);
  const ev = await events(page);
  expect(ev.some((e) => e[0] === "event" && e[1] === "availability_click")).toBe(true);
});

const INQUIRY_HREF = /^mailto:booking@dreamglade\.com\?subject=Dreamglade%20retreat%20inquiry$/;
const CTA_PAGES = ["/", "/apply", "/faq", "/safety-preparation", "/what-to-expect", "/master-plants"];

test.describe("inquiry CTAs are direct mailto links to the booking inbox", () => {
  for (const path of CTA_PAGES) {
    test(`${path}: every Begin/Apply inquiry button is a mailto with the visible address beside it`, async ({ page }) => {
      await open(page, path);
      const blocks = page.locator(".inquiry-cta");
      expect(await blocks.count(), "no inquiry CTA found").toBeGreaterThan(0);
      for (let i = 0; i < (await blocks.count()); i++) {
        const block = blocks.nth(i);
        await expect(block.locator("a").first()).toHaveAttribute("href", INQUIRY_HREF);
        await expect(block.locator(".inquiry-cta__email")).toHaveText("booking@dreamglade.com");
        await expect(block.getByRole("link", { name: /Terms & Conditions/i })).toHaveAttribute("href", "/terms-and-conditions");
      }
    });
  }

  test("tapping the apply CTA fires email_click once and only opens a draft (mailto is intercepted)", async ({ page }) => {
    await open(page, "/apply");
    await page.locator(".inquiry-cta a.cta-button").first().click();
    expect(await mailtoClicks(page)).toEqual(["mailto:booking@dreamglade.com?subject=Dreamglade%20retreat%20inquiry"]);
    const ev = (await events(page)).filter((e) => e[1] === "email_click");
    expect(ev).toHaveLength(1);
    expect(ev[0][2]).toEqual({ location: "apply", destination: "booking" });
  });

  test("home hero CTA is a link, not a button, and fires email_click", async ({ page }) => {
    await open(page, "/");
    const cta = page.locator(".hero").getByRole("link", { name: /Begin Your Application/i });
    await expect(cta).toBeVisible();
    await cta.click();
    expect(await mailtoClicks(page)).toHaveLength(1);
    expect((await events(page)).some((e) => e[1] === "email_click")).toBe(true);
  });
});

test.describe("inquiry CTA without JavaScript (blocked/failed scripts, in-app browsers)", () => {
  test.use({ javaScriptEnabled: false });
  test("the button is still a real mailto link", async ({ page }) => {
    await page.goto("/apply");
    await expect(page.locator(".inquiry-cta a.cta-button").first()).toHaveAttribute("href", INQUIRY_HREF);
    await expect(page.locator(".inquiry-cta__email").first()).toBeVisible();
  });
});

test("navigation reaches Apply and FAQ", async ({ page, isMobile }) => {
  await open(page, "/safety-preparation");
  const menu = page.locator(".site-header__menu-btn");
  if (isMobile) await menu.click();
  await page.locator("#primary-nav").getByRole("link", { name: "Apply" }).click();
  await expect(page).toHaveURL(/\/apply$/);
  if (isMobile) await menu.click();
  await page.locator("#primary-nav").getByRole("link", { name: "FAQ" }).click();
  await expect(page).toHaveURL(/\/faq$/);
});

test("FAQ: accordion opens and shows the solo-travel answer", async ({ page }) => {
  await open(page, "/faq");
  const q = page.getByRole("button", { name: /Can I just show up without applying first/i });
  await q.scrollIntoViewIfNeeded();
  await expect(q).toHaveAttribute("aria-expanded", "false");
  await q.click();
  await expect(q).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".faq-item.is-open")).toContainText(/traveling on your own is fine/i);
});

test("home reviews show the centralized conservative count", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator(".rating-block__count")).toHaveText(/from 200\+ Google reviews/);
});
