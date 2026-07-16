import { expect, test } from "@playwright/test";

test("root redirects and canvas links to planner", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/canvas$/);
  await expect(page.getByRole("heading", { name: /one platform/i })).toBeVisible();
  const iconHref = await page.locator('link[rel~="icon"]').first().getAttribute("href");
  expect(iconHref).toBeTruthy();
  expect((await page.request.get(new URL(iconHref!, page.url()).toString())).ok()).toBe(true);
  await page.getByRole("link", { name: "Open goals planner" }).click();
  await expect(page).toHaveURL(/\/planner$/);
  await page.getByRole("link", { name: "Open business model canvas" }).click();
  await expect(page).toHaveURL(/\/canvas$/);
});

test("planner values persist in the browser", async ({ page }) => {
  await page.goto("/planner");
  const price = page.getByLabel("Edge Operator monthly price");
  await price.fill("2500");
  await page.reload();
  await expect(price).toHaveValue("2500");
});

test("manual mode updates recurring revenue", async ({ page }) => {
  await page.goto("/planner");
  await page.getByLabel("Edge Operator revenue mode").selectOption("manual");
  await page.getByLabel("Edge Operator 3 month manual MRR").fill("42000");
  await expect(page.locator("[data-total='mrr']")).toContainText("$42,000");
});

test("reset restores the current release defaults", async ({ page }) => {
  await page.goto("/planner");
  const price = page.getByLabel("Edge Operator monthly price");
  await price.fill("2500");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset plan" }).click();
  await expect(price).toHaveValue("0");
  await expect(page.getByRole("status")).toHaveText("Plan reset");
});

test("export actions open the browser print flow", async ({ page }) => {
  await page.goto("/canvas");
  await page.evaluate(() => {
    Object.defineProperty(window, "print", {
      configurable: true,
      value: () => document.documentElement.setAttribute("data-print-requested", "true"),
    });
  });
  await page.getByRole("button", { name: "Export canvas PDF" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-print-requested", "true");

  await page.goto("/planner");
  await page.evaluate(() => {
    Object.defineProperty(window, "print", {
      configurable: true,
      value: () => document.documentElement.setAttribute("data-print-requested", "true"),
    });
  });
  await page.getByRole("button", { name: "Export plan PDF" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-print-requested", "true");
});

test("mobile routes have no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/canvas", "/planner"]) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  }
});

test("both routes expose their dedicated non-interactive print views", async ({ page }) => {
  await page.goto("/canvas");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Value Proposition" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Export canvas PDF" })).toBeHidden();
  await expect(page.getByTestId("canvas-print-logo")).toBeVisible();
  await expect(page.getByTestId("canvas-print-watermark")).toBeVisible();
  await expect(page.getByText(/Source: OAIL Goals strategy design/i)).toBeVisible();

  await page.goto("/planner");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByLabel("OAIL plan print report")).toBeVisible();
  await expect(page.getByTestId("planner-print-logo")).toBeVisible();
  await expect(page.getByTestId("planner-print-watermark")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Executive summary" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "All-horizon revenue projections" })).toBeVisible();
  await expect(page.getByLabel("OAIL plan print report").locator("input, select, textarea, button")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reset plan" })).toBeHidden();
});

test("Chromium generates a one-page Canvas PDF and a populated Planner PDF", async ({
  browserName,
  page,
}, testInfo) => {
  test.skip(browserName !== "chromium" || testInfo.project.name !== "desktop");

  await page.goto("/canvas");
  const canvasPdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const canvasPageCount = canvasPdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  expect(canvasPageCount).toBe(1);

  await page.goto("/planner");
  const plannerPdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(plannerPdf.byteLength).toBeGreaterThan(20_000);
});
