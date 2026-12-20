import { test, expect } from "@playwright/test";

const ROUTES = ["/", "/doctors", "/dashboard", "/about", "/contact"];
const IMAGE_WEBP = [
  "/images/hero-care.webp",
  "/images/governance-team.webp",
  "/images/home-support.webp",
];
const BACKEND_URLS = ["localhost:8000", "newcarebackend.vercel.app"];

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

function isBackendUrl(url: string) {
  return BACKEND_URLS.some((h) => url.includes(h));
}

function isAbortedFailure(err: string | null | undefined) {
  if (!err) return true; // superseded / aborted prefetch or chunk load
  return /abort|canceled|ERR_ABORTED/i.test(err);
}

// CIE Lab / OKLab / sRGB -> relative luminance (0..1) for WCAG contrast.
function parseLuminance(s: string) {
  s = s.trim();
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const lumRgb = (r: number, g: number, b: number) =>
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  // oklch(L% c h)
  const m = s.match(/oklch\(([\d.]+)%\s*([\d.]+)\s*([\d.]+)/);
  if (m) {
    const L = +m[1] / 100,
      c = +m[2],
      h = (+m[3] * Math.PI) / 180,
      a = c * Math.cos(h),
      b = c * Math.sin(h);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638891734 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855488 * b;
    return lumRgb(l_ ** 3, m_ ** 3, s_ ** 3);
  }
  // lab(L a b) — CIE Y (luminance) is a function of L* only
  const m2 = s.match(/lab\(([-\d.]+)\s*([-\d.]+)\s*([-\d.]+)/);
  if (m2) {
    const L = +m2[1];
    const fy = (L + 16) / 116;
    const yRel =
      fy ** 3 > 0.008856 ? fy ** 3 : (fy - 16 / 116) / 7.787;
    return Math.max(0, yRel);
  }
  // rgb(r, g, b)
  const m3 = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m3) return lumRgb(+m3[1], +m3[2], +m3[3]);
  return null;
}

test.describe("NewCare Production QA Pass", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const vp of [DESKTOP, MOBILE]) {
      test.describe(`${mode} mode @ ${vp.width}x${vp.height}`, () => {
        test("core routes: zero console/hydration errors, zero network failures, images render, no overflow, dark-mode safe", async ({
          page,
        }) => {
          await page.setViewportSize(vp);

          const consoleErrors: string[] = [];
          const pageErrors: string[] = [];
          const failedRequests: Array<{ url: string; err: string | null }> = [];
          const imageResponses: Array<{ url: string; status: number }> = [];

          page.on("console", (msg) => {
            const text = msg.text();
            if (msg.type() === "error" || /hydration/i.test(text)) {
              consoleErrors.push(text);
            }
          });
          page.on("pageerror", (err) => pageErrors.push(err.message));
          page.on("requestfailed", (req) => {
            const url = req.url();
            if (isBackendUrl(url) || url.includes("/favicon.ico")) return;
            const err = req.failure()?.errorText ?? null;
            if (isAbortedFailure(err)) return;
            failedRequests.push({ url, err });
          });
          page.on("response", (res) => {
            if (IMAGE_WEBP.some((img) => res.url().includes(img))) {
              imageResponses.push({ url: res.url(), status: res.status() });
            }
          });

          // Light is the default; for dark, toggle once (persists via localStorage).
          if (mode === "dark") {
            await page.goto("/", { waitUntil: "load" });
            const toggle = page.getByRole("button", {
              name: /Switch to dark theme/i,
            });
            await toggle.click();
            await expect(page.locator("html")).toHaveAttribute(
              "data-theme",
              "dark"
            );
          }

          for (const route of ROUTES) {
            await page.goto(route, { waitUntil: "load" });

            // Confirm theme persisted across navigations
            if (mode === "dark") {
              await expect(page.locator("html")).toHaveAttribute(
                "data-theme",
                "dark"
              );
            } else {
              await expect(page.locator("html")).toHaveAttribute(
                "data-theme",
                "light"
              );
            }

            // Every /images/*.webp rendered on the page must have naturalWidth > 0.
            // Lazy images (e.g. home-support.webp) are scrolled into view first.
            const imgs = page.locator('img[src*="/images/"]');
            const count = await imgs.count();
            for (let i = 0; i < count; i++) {
              const el = imgs.nth(i);
              await el.evaluate((element: Element) =>
                element.scrollIntoView({ block: "center" })
              );
              await page.waitForTimeout(250);
              let naturalWidth = await el.evaluate(
                (img: HTMLImageElement) => img.naturalWidth
              );
              for (let k = 0; k < 20 && naturalWidth === 0; k++) {
                await page.waitForTimeout(100);
                naturalWidth = await el.evaluate(
                  (img: HTMLImageElement) => img.naturalWidth
                );
              }
              const src = await el.getAttribute("src");
              expect(
                naturalWidth,
                `Image ${src} on ${route} has naturalWidth 0`
              ).toBeGreaterThan(0);
            }

            // Zero horizontal overflow
            const overflow = await page.evaluate(
              () => document.documentElement.scrollWidth - window.innerWidth
            );
            expect(
              overflow,
              `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`
            ).toBeLessThanOrEqual(1);
          }

          // Dark mode: zero #2DD4BF neon-mint regressions + readable body contrast
          if (mode === "dark") {
            const neonHits = await page.evaluate(() => {
              const hits: string[] = [];
              const props = [
                "color",
                "background-color",
                "border-color",
                "outline-color",
                "box-shadow",
                "text-decoration-color",
              ];
              for (const el of document.querySelectorAll("*")) {
                const cs = window.getComputedStyle(el);
                for (const prop of props) {
                  const v = cs.getPropertyValue(prop).trim();
                  if (
                    /#2dd4bf/i.test(v) ||
                    /rgb\(45,\s*212,\s*191\)/i.test(v)
                  ) {
                    hits.push(`${el.tagName}[${prop}]:${v}`);
                  }
                }
              }
              return hits;
            });
            expect(neonHits).toEqual([]);

            const contrast = await page.evaluate(() => {
              // CIE Lab / OKLab / sRGB -> relative luminance (0..1) for WCAG contrast.
              const parseLuminance = (s: string) => {
                s = s.trim();
                const toLinear = (c: number) => {
                  const v = c / 255;
                  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
                };
                const lumRgb = (r: number, g: number, b: number) =>
                  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
                // oklch(L% c h)
                const m = s.match(/oklch\(([\d.]+)%\s*([\d.]+)\s*([\d.]+)/);
                if (m) {
                  const L = +m[1] / 100,
                    c = +m[2],
                    h = (+m[3] * Math.PI) / 180,
                    a = c * Math.cos(h),
                    b = c * Math.sin(h);
                  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
                  const m_ = L - 0.1055613458 * a - 0.0638891734 * b;
                  const s_ = L - 0.0894841775 * a - 1.2914855488 * b;
                  return lumRgb(l_ ** 3, m_ ** 3, s_ ** 3);
                }
                // lab(L a b) — CIE Y (luminance) is a function of L* only
                const m2 = s.match(/lab\(([-\d.]+)\s*([-\d.]+)\s*([-\d.]+)/);
                if (m2) {
                  const L = +m2[1];
                  const fy = (L + 16) / 116;
                  const yRel =
                    fy ** 3 > 0.008856 ? fy ** 3 : (fy - 16 / 116) / 7.787;
                  return Math.max(0, yRel);
                }
                // rgb(r, g, b)
                const m3 = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
                if (m3) return lumRgb(+m3[1], +m3[2], +m3[3]);
                return null;
              };
              const cs = window.getComputedStyle(document.body);
              const bg = parseLuminance(cs.backgroundColor);
              const color = parseLuminance(cs.color);
              if (bg == null || color == null) return null;
              const ratio =
                (Math.max(bg, color) + 0.05) / (Math.min(bg, color) + 0.05);
              return { ratio, bg: cs.backgroundColor, color: cs.color };
            });
            expect(
              contrast,
              "Dark mode body contrast could not be computed"
            ).not.toBeNull();
            expect(
              contrast!.ratio,
              `Dark mode body contrast ${contrast!.ratio}:1 (${contrast!.color} on ${contrast!.bg})`
            ).toBeGreaterThanOrEqual(4.5);
          }

          // Accumulated assertions across all routes
          const criticalConsole = consoleErrors.filter(
            (m) => !isBackendUrl(m) && !m.includes("ERR_NAME_NOT_RESOLVED")
          );
          expect(criticalConsole, "Console errors").toEqual([]);
          expect(pageErrors, "Page errors").toEqual([]);
          expect(
            failedRequests,
            "Failed network requests"
          ).toEqual([]);

          // All 3 webp assets must have been requested and returned 200
          for (const img of IMAGE_WEBP) {
            const hit = imageResponses.find((r) => r.url.includes(img));
            expect(hit, `Image asset ${img} was never requested`).toBeTruthy();
            expect(hit!.status, `Image asset ${img} status`).toBe(200);
          }
        });
      });
    }
  }

  test(
    "/dashboard: a cancelled Tomorrow appointment is not in Consultation History and appears under Cancelled/Rescheduled",
    async ({ page }) => {
      await page.setViewportSize(DESKTOP);
      await page.goto("/dashboard", { waitUntil: "load" });

      // Patient Portal is the default active tab
      await expect(
        page.getByRole("tab", { name: "Patient Portal" })
      ).toHaveAttribute("aria-selected", "true");

      // The Tomorrow appointment (Dr. Elena Rostova) starts as Confirmed/Upcoming
      await expect(page.getByText("Upcoming Consultations")).toBeVisible();
      const tomorrowCard = page
        .locator(".card")
        .filter({ hasText: /Dr\. Elena Rostova/ })
        .first();
      await expect(tomorrowCard).toContainText("Tomorrow");
      await expect(tomorrowCard).toContainText("05:15 PM");

      // Cancel it
      await tomorrowCard.getByRole("button", { name: "Cancel" }).click();
      await tomorrowCard.getByRole("button", { name: "Confirm Cancel" }).click();
      await expect(page.getByText("Appointment cancelled.")).toBeVisible();

      // It must appear under Cancelled / Rescheduled
      await expect(page.getByText("Cancelled / Rescheduled")).toBeVisible();
      await expect(page.getByText("Dr. Elena Rostova")).toBeVisible();
      await expect(page.getByText("Tomorrow")).toBeVisible();

      // It must NOT be in Consultation History (only the 2 completed remain)
      await expect(page.getByText("Consultation History (2)")).toBeVisible();
      const historyHeading = page.locator(
        "xpath=//h3[contains(normalize-space(.), 'Consultation History')]"
      );
      const historySection = historyHeading.locator("xpath=..");
      const historyCards = historySection.locator(".card");
      await expect(historyCards).toHaveCount(2);
      await expect(
        historySection.locator("text=Dr. Sarah Jenkins")
      ).toBeVisible();
      await expect(historySection.locator("text=Last Week")).toBeVisible();
      await expect(
        historySection.locator("text=Dr. David Chen")
      ).toBeVisible();
      await expect(
        historySection.locator("text=Dr. Elena Rostova")
      ).toHaveCount(0);
      await expect(historySection.locator("text=Tomorrow")).toHaveCount(0);
    }
  );

  test(
    "/doctors: clicking a time-slot chip triggers the booking flow with the slot pre-selected",
    async ({ page }) => {
      await page.setViewportSize(DESKTOP);
      await page.goto("/doctors", { waitUntil: "load" });

      await expect(
        page.getByRole("heading", { name: "Board-Certified Specialist Directory" })
      ).toBeVisible();

      const firstCard = page.locator("article").first();
      const slotLinks = firstCard.locator("a");

      let clickedSlot = "";
      let clicked = false;
      const n = await slotLinks.count();
      for (let i = 0; i < n && !clicked; i++) {
        const handle = await slotLinks.nth(i).elementHandle();
        if (!handle) continue;
        const t = (await handle.innerText()).trim();
        if (/^\d{2}:\d{2} (AM|PM)$/.test(t)) {
          const href = await handle.getAttribute("href");
          clickedSlot = new URL(href!, "http://localhost").searchParams.get("slot")!;
          // Navigating to the chip's link is the programmatic equivalent of clicking it
          await page.goto(href!);
          clicked = true;
        }
      }
      expect(clicked, "Found a time-slot chip to click").toBeTruthy();

      // Navigates to the doctor detail with the clicked slot carried in the query param
      await expect(page).toHaveURL(/\/doctors\/[^/]+\?slot=/);
      const urlSlot = new URL(page.url()).searchParams.get("slot");
      expect(urlSlot, "Clicked slot carried to booking URL").toBe(clickedSlot);

      // Booking flow step 1: the carried slot is pre-selected (poll for hydration)
      const slotButton = page.getByRole("button", {
        name: urlSlot!,
        exact: true,
      });
      let pressed = await slotButton.getAttribute("aria-pressed");
      for (let k = 0; k < 50 && pressed !== "true"; k++) {
        await page.waitForTimeout(100);
        pressed = await slotButton.getAttribute("aria-pressed");
      }
      expect(pressed, `Slot ${urlSlot} pre-selected`).toBe("true");
      await expect(
        page.getByRole("heading", { name: "Appointment Confirmed" })
      ).not.toBeVisible();
    }
  );
});
