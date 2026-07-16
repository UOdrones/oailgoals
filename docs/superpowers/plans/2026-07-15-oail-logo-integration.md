# OAIL Logo Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the official OAIL signature in both web headers and both PDF exports, remove visible Canvas/Planner navigation text, and add a restrained print watermark.

**Architecture:** Store the two official transparent PNG exports under `public/brand/` and render them through one reusable `OailLogo` component. The shared site header owns the screen treatment and icon-only route links; the Canvas and Planner own their independent print headers and watermarks so existing page formats remain isolated.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, CSS Modules, Vitest/Testing Library, Playwright.

## Global Constraints

- Web headers use the full white OAIL horizontal signature on the existing dark background.
- No visible `Canvas` or `Planner` navigation labels remain.
- Route icons keep accessible names, title tooltips, keyboard focus, and active state.
- PDF headers use the full blue signature on white and a low-opacity lower-right watermark.
- Canvas export remains exactly one A3 landscape page.
- Do not change planner data, calculations, storage, roadmap content, or logo artwork.

---

### Task 1: Official brand assets and reusable logo component

**Files:**
- Create: `public/brand/oail-logo-white.png`
- Create: `public/brand/oail-logo-blue.png`
- Create: `components/oail-logo.tsx`
- Create: `components/oail-logo.module.css`
- Create: `tests/components/oail-logo.test.tsx`

**Interfaces:**
- Consumes: the official 3125×1875 transparent PNG exports in the local OAIL logo package.
- Produces: `OailLogo({ variant, className?, decorative? })`, where `variant` is `"white" | "blue"`.

- [ ] **Step 1: Write the failing logo component test**

```tsx
render(<OailLogo variant="white" />);
expect(screen.getByRole("img", { name: "OAIL" })).toHaveAttribute(
  "src",
  expect.stringContaining("oail-logo-white.png"),
);
render(<OailLogo variant="blue" decorative />);
expect(screen.getAllByRole("presentation").at(-1)).toBeInTheDocument();
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npx vitest run tests/components/oail-logo.test.tsx`

Expected: FAIL because `components/oail-logo.tsx` does not exist.

- [ ] **Step 3: Copy the official assets and implement the component**

```tsx
import Image from "next/image";
import type { ComponentPropsWithoutRef } from "react";
import styles from "./oail-logo.module.css";

type OailLogoProps = {
  variant: "white" | "blue";
  decorative?: boolean;
} & Omit<ComponentPropsWithoutRef<"span">, "children">;

export function OailLogo({ variant, className, decorative = false, ...rest }: OailLogoProps) {
  return (
    <span
      {...rest}
      aria-hidden={decorative || rest["aria-hidden"]}
      className={`${styles.frame} ${className ?? ""}`}
    >
      <Image
        alt={decorative ? "" : "OAIL"}
        fill
        priority
        sizes="(max-width: 760px) 120px, 160px"
        src={`/brand/oail-logo-${variant}.png`}
      />
    </span>
  );
}
```

```bash
mkdir -p public/brand
cp "/Users/agentjohnson/Downloads/Transparent Logos/black/full/white_logo_transparent_background.png" public/brand/oail-logo-white.png
cp "/Users/agentjohnson/Downloads/Transparent Logos/color1/full/color1_logo_transparent_background.png" public/brand/oail-logo-blue.png
```

```css
.frame { display: inline-block; overflow: hidden; position: relative; }
.frame img { object-fit: cover; object-position: center; }
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run: `npx vitest run tests/components/oail-logo.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit the reusable brand unit**

```bash
git add public/brand components/oail-logo.tsx components/oail-logo.module.css tests/components/oail-logo.test.tsx
git commit -m "feat: add official OAIL logo assets"
```

### Task 2: Logo-led shared header and icon-only navigation

**Files:**
- Modify: `components/site-header.tsx:1-28`
- Modify: `components/site-header.module.css:1-72`
- Modify: `tests/components/print-actions.test.tsx`
- Modify: `tests/e2e/oailgoals.spec.ts:3-12`

**Interfaces:**
- Consumes: `OailLogo` from Task 1.
- Produces: a shared header with `OAIL home`, `Open business model canvas`, and `Open goals planner` links and no visible route-name text.

- [ ] **Step 1: Add failing header accessibility tests**

```tsx
render(<CanvasPage />);
expect(screen.getByRole("link", { name: "OAIL home" })).toBeInTheDocument();
expect(screen.getByRole("link", { name: "Open business model canvas" })).toHaveAttribute("title", "Business model canvas");
expect(screen.getByRole("link", { name: "Open goals planner" })).toHaveAttribute("title", "Goals planner");
expect(screen.queryByRole("link", { name: /^Canvas$/ })).not.toBeInTheDocument();
expect(screen.queryByRole("link", { name: /^Planner$/ })).not.toBeInTheDocument();
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npx vitest run tests/components/print-actions.test.tsx`

Expected: FAIL because the header still renders a text wordmark and visible route names.

- [ ] **Step 3: Implement logo link and inline SVG navigation icons**

```tsx
<Link className={styles.wordmark} href="/canvas" aria-label="OAIL home">
  <OailLogo variant="white" decorative />
</Link>
<nav className={styles.nav} aria-label="Primary navigation">
  <Link href="/canvas" aria-label="Open business model canvas" title="Business model canvas" aria-current={active === "canvas" ? "page" : undefined}>
    <CanvasIcon aria-hidden="true" />
  </Link>
  <Link href="/planner" aria-label="Open goals planner" title="Goals planner" aria-current={active === "planner" ? "page" : undefined}>
    <PlannerIcon aria-hidden="true" />
  </Link>
</nav>
```

Style the logo frame to `width: 9.5rem; aspect-ratio: 5 / 1`, icon links to 2.25rem square, and retain visible `:focus-visible` plus the blue active indicator. Keep the existing mobile action row.

- [ ] **Step 4: Update Playwright navigation to use accessible link names**

```ts
await page.getByRole("link", { name: "Open goals planner" }).click();
await expect(page).toHaveURL(/\/planner$/);
await page.getByRole("link", { name: "Open business model canvas" }).click();
await expect(page).toHaveURL(/\/canvas$/);
```

- [ ] **Step 5: Run focused component and browser tests**

Run: `npx vitest run tests/components/print-actions.test.tsx && npx playwright test tests/e2e/oailgoals.spec.ts --grep "root redirects"`

Expected: PASS on desktop and mobile.

- [ ] **Step 6: Commit the screen header treatment**

```bash
git add components/site-header.tsx components/site-header.module.css tests/components/print-actions.test.tsx tests/e2e/oailgoals.spec.ts
git commit -m "feat: brand OAIL site navigation"
```

### Task 3: Canvas and Planner PDF branding

**Files:**
- Modify: `app/canvas/page.tsx:1-35`
- Modify: `components/canvas/canvas.module.css:168-323`
- Modify: `components/planner/planner.tsx:29-173`
- Modify: `components/planner/planner.module.css:385-557`
- Modify: `tests/components/print-actions.test.tsx`
- Modify: `tests/components/planner.test.tsx`
- Modify: `tests/e2e/oailgoals.spec.ts:72-102`

**Interfaces:**
- Consumes: `OailLogo` from Task 1.
- Produces: `.printBrand`, `.printLogo`, and `.printWatermark` surfaces scoped independently to Canvas and Planner.

- [ ] **Step 1: Add failing print-brand tests**

```tsx
render(<CanvasPage />);
expect(screen.getByTestId("canvas-print-logo")).toBeInTheDocument();
expect(screen.getByTestId("canvas-print-watermark")).toHaveAttribute("aria-hidden", "true");
render(<Planner />);
expect(screen.getByTestId("planner-print-logo")).toBeInTheDocument();
expect(screen.getByTestId("planner-print-watermark")).toHaveAttribute("aria-hidden", "true");
```

- [ ] **Step 2: Run focused tests and confirm RED**

Run: `npx vitest run tests/components/print-actions.test.tsx tests/components/planner.test.tsx`

Expected: FAIL because print logos and watermarks do not exist.

- [ ] **Step 3: Add the Canvas print brand row and watermark**

```tsx
<div className={styles.printBrand} data-testid="canvas-print-logo">
  <OailLogo className={styles.printLogo} variant="blue" decorative />
  <span>Business Model Canvas</span>
</div>
<OailLogo className={styles.printWatermark} data-testid="canvas-print-watermark" variant="blue" decorative />
```

Render the brand row before the Canvas intro. Hide it on screen, display it in print, and reduce the existing grid height only as much as necessary to preserve one A3 landscape page. Position the watermark fixed at lower right with opacity between `0.04` and `0.07`, behind content.

- [ ] **Step 4: Add the Planner print logo and repeated watermark**

```tsx
<header className={styles.printHeader}>
  <div>
    <OailLogo className={styles.printLogo} data-testid="planner-print-logo" variant="blue" decorative />
    <h1>OAIL operating plan</h1>
  </div>
  {reportDate ? <time dateTime={reportDate.dateTime}>{reportDate.label}</time> : <time>Report date pending</time>}
</header>
<OailLogo className={styles.printWatermark} data-testid="planner-print-watermark" variant="blue" decorative />
```

Use `position: fixed` for the Planner watermark so Chromium repeats it on printed pages, with content positioned above it. Preserve the existing report title, date, tables, totals, and disclaimer.

- [ ] **Step 5: Extend print-media and PDF smoke assertions**

```ts
await expect(page.getByTestId("canvas-print-logo")).toBeVisible();
await expect(page.getByTestId("canvas-print-watermark")).toBeVisible();
await expect(page.getByTestId("planner-print-logo")).toBeVisible();
await expect(page.getByTestId("planner-print-watermark")).toBeVisible();
expect(canvasPageCount).toBe(1);
```

- [ ] **Step 6: Run print tests and generate PDFs**

Run: `npx vitest run tests/components/print-actions.test.tsx tests/components/planner.test.tsx && npx playwright test tests/e2e/oailgoals.spec.ts --grep "print|PDF"`

Expected: all focused tests pass; Canvas PDF page count is exactly 1; Planner PDF exceeds 20 KB.

- [ ] **Step 7: Commit print branding**

```bash
git add app/canvas/page.tsx components/canvas/canvas.module.css components/planner/planner.tsx components/planner/planner.module.css tests/components/print-actions.test.tsx tests/components/planner.test.tsx tests/e2e/oailgoals.spec.ts
git commit -m "feat: brand OAIL PDF exports"
```

### Task 4: Full verification and publication

**Files:**
- Verify only unless a regression requires a focused fix.

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: a verified GitHub `main` commit and READY Vercel production deployment.

- [ ] **Step 1: Run all local quality gates**

Run: `npm run lint && npx tsc --noEmit --incremental false && npm test && npm run build && npm run test:e2e`

Expected: lint/type/build exit 0; all Vitest tests pass; all applicable Playwright tests pass with only the intentional non-desktop PDF skip.

- [ ] **Step 2: Inspect desktop, mobile, and print layouts**

Verify the official signature is crisp, the route icons are understandable and keyboard accessible, headers do not overflow at 390px, watermarks do not cover content, and the Canvas stays one page.

- [ ] **Step 3: Push `main` and verify Vercel**

```bash
git push origin main
```

Confirm the deployment source SHA equals local `HEAD`, state is `READY`, both `/canvas` and `/planner` return 200, and Vercel reports no build or runtime errors.
