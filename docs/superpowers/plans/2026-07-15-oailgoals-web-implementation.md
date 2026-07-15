# OAIL Goals Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (<code>- [ ]</code>) syntax for tracking.

**Goal:** Build, test, publish, and deploy a public OAIL website with a read-only Business Model Canvas and a separate browser-local goal and revenue Planner.

**Architecture:** Use a Next.js App Router application with independent <code>/canvas</code> and <code>/planner</code> routes. Keep all financial modeling in pure TypeScript functions, all editable state in a reducer backed by a versioned localStorage adapter, and all PDF behavior in print-specific styles triggered through the browser's Save as PDF flow.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules/global print CSS, Vitest, Testing Library, Playwright, GitHub, Vercel.

## Global Constraints

- The production site is public.
- <code>/canvas</code> is read-only and <code>/planner</code> is editable.
- Planner values stay in the current browser; there is no database, authentication, analytics, or collaborative state.
- Edge Operator, Operra, and FieldSafe are the fixed initial product rows.
- All numeric defaults are zero; qualitative roadmap milestones use the approved specification.
- Monthly recurring revenue equals units times monthly price in calculated mode, or the direct monthly target in manual mode.
- Annualized recurring revenue equals monthly recurring revenue times 12.
- One-time revenue is always displayed separately and never included in MRR or ARR.
- OAIL brand colors are near-black <code>#03070A</code>, blue <code>#0086BF</code>, and white <code>#FFFFFF</code>.
- Both routes must be responsive, keyboard accessible, WCAG AA readable, and printable without clipping.
- Repository target: <code>UOdrones/oailgoals</code>; deployment target: public Vercel production.

---

## File map

- <code>app/layout.tsx</code>: metadata, fonts, global shell.
- <code>app/page.tsx</code>: redirects <code>/</code> to <code>/canvas</code>.
- <code>app/globals.css</code>: OAIL tokens, global layout, responsive and print foundations.
- <code>app/canvas/page.tsx</code>: public Canvas route.
- <code>app/planner/page.tsx</code>: client Planner route.
- <code>components/site-header.tsx</code>: shared route navigation and export action slot.
- <code>components/canvas/canvas-grid.tsx</code>: nine-block read-only canvas.
- <code>components/planner/planner.tsx</code>: orchestrates state, horizon, products, totals, and exports.
- <code>components/planner/product-editor.tsx</code>: edits one product's assumptions and targets.
- <code>components/planner/roadmap-editor.tsx</code>: edits company and product milestones/status.
- <code>components/planner/projection-summary.tsx</code>: presents product and portfolio projections.
- <code>lib/canvas-content.ts</code>: approved Business Model Canvas copy.
- <code>lib/planner/types.ts</code>: canonical Planner types.
- <code>lib/planner/defaults.ts</code>: zero-value defaults and approved qualitative milestones.
- <code>lib/planner/calculations.ts</code>: pure MRR, ARR, one-time, and portfolio calculations.
- <code>lib/planner/reducer.ts</code>: immutable Planner updates and reset.
- <code>lib/planner/storage.ts</code>: versioned localStorage read/write/fallback.
- <code>lib/format.ts</code>: currency and compact-number formatting.
- <code>tests/unit/*.test.ts</code>: model, reducer, storage, and formatting tests.
- <code>tests/components/*.test.tsx</code>: Canvas and Planner interaction tests.
- <code>tests/e2e/oailgoals.spec.ts</code>: route, persistence, responsive, and print smoke coverage.

---

### Task 1: Establish the Next.js and test foundation

**Files:**
- Create: <code>package.json</code>
- Create: <code>tsconfig.json</code>
- Create: <code>next.config.ts</code>
- Create: <code>vitest.config.ts</code>
- Create: <code>vitest.setup.ts</code>
- Create: <code>playwright.config.ts</code>
- Create: <code>app/layout.tsx</code>
- Create: <code>app/page.tsx</code>
- Create: <code>app/globals.css</code>
- Create: <code>tests/components/root-redirect.test.ts</code>

**Interfaces:**
- Produces: npm scripts <code>dev</code>, <code>build</code>, <code>lint</code>, <code>test</code>, <code>test:watch</code>, and <code>test:e2e</code>.
- Produces: a root route whose default export calls <code>redirect("/canvas")</code>.

- [ ] **Step 1: Create package and compiler configuration**

Create <code>package.json</code> with:

~~~json
{
  "name": "oailgoals",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
~~~

Run:

~~~bash
npm install next@latest react@latest react-dom@latest
npm install -D typescript @types/node @types/react @types/react-dom eslint eslint-config-next vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
~~~

Expected: npm exits 0 and writes exact resolved dependency versions into <code>package.json</code> and <code>package-lock.json</code>.

- [ ] **Step 2: Add TypeScript, Next.js, Vitest, and Playwright configuration**

Create <code>tsconfig.json</code>:

~~~json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
~~~

Create <code>next.config.ts</code>:

~~~ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
};

export default nextConfig;
~~~

Create <code>vitest.config.ts</code>:

~~~ts
import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: { alias: { "@": resolve(__dirname, ".") } },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
~~~

Create <code>vitest.setup.ts</code>:

~~~ts
import "@testing-library/jest-dom/vitest";
~~~

Create <code>playwright.config.ts</code>:

~~~ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:3000", trace: "on-first-retry" },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"] } }
  ],
});
~~~

- [ ] **Step 3: Write the root redirect test**

Create <code>tests/components/root-redirect.test.ts</code>:

~~~ts
import { describe, expect, it, vi } from "vitest";

const redirect = vi.fn();
vi.mock("next/navigation", () => ({ redirect }));

describe("root route", () => {
  it("redirects to the public canvas", async () => {
    const { default: Page } = await import("@/app/page");
    Page();
    expect(redirect).toHaveBeenCalledWith("/canvas");
  });
});
~~~

- [ ] **Step 4: Run the redirect test and confirm failure**

Run: <code>npm test -- tests/components/root-redirect.test.ts</code>

Expected: FAIL because <code>app/page.tsx</code> does not exist.

- [ ] **Step 5: Add the root layout, redirect, and base tokens**

Create <code>app/layout.tsx</code>:

~~~tsx
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "OAIL Goals",
  description: "OAIL business model canvas and configurable goal planner.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={body.variable + " " + display.variable}>{children}</body>
    </html>
  );
}
~~~

Create <code>app/page.tsx</code>:

~~~tsx
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/canvas");
}
~~~

Create <code>app/globals.css</code> with:

~~~css
:root {
  --ink: #03070a;
  --ink-2: #071016;
  --blue: #0086bf;
  --blue-light: #8ad8f4;
  --paper: #f4f6f7;
  --white: #ffffff;
  --muted: #a9bbc4;
  --line: #244654;
}

* { box-sizing: border-box; }
html { background: var(--ink); color: var(--white); }
body { margin: 0; font-family: var(--font-body), sans-serif; }
button, input, select, textarea { font: inherit; }
button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, a:focus-visible {
  outline: 3px solid var(--blue-light);
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; animation: none !important; transition: none !important; }
}
~~~

- [ ] **Step 6: Run checks and commit**

Run:

~~~bash
npm test -- tests/components/root-redirect.test.ts
npm run build
~~~

Expected: test PASS and production build succeeds.

Commit:

~~~bash
git add package.json package-lock.json tsconfig.json next.config.ts vitest.config.ts vitest.setup.ts playwright.config.ts app tests/components/root-redirect.test.ts
git commit -m "chore: establish Next.js application foundation"
~~~

---

### Task 2: Implement the Planner domain model and calculations

**Files:**
- Create: <code>lib/planner/types.ts</code>
- Create: <code>lib/planner/defaults.ts</code>
- Create: <code>lib/planner/calculations.ts</code>
- Create: <code>lib/format.ts</code>
- Create: <code>tests/unit/calculations.test.ts</code>
- Create: <code>tests/unit/format.test.ts</code>

**Interfaces:**
- Produces: <code>HORIZONS</code>, <code>PlannerState</code>, <code>Product</code>, <code>HorizonGoal</code>, and <code>Projection</code>.
- Produces: <code>projectProduct(product, horizon): Projection</code> and <code>projectPortfolio(products, horizon): Projection</code>.
- Produces: <code>formatCurrency(value)</code> and <code>formatCompact(value)</code>.

- [ ] **Step 1: Define failing calculation and formatting tests**

Create <code>tests/unit/calculations.test.ts</code>:

~~~ts
import { describe, expect, it } from "vitest";
import { projectPortfolio, projectProduct } from "@/lib/planner/calculations";
import { DEFAULT_STATE } from "@/lib/planner/defaults";

describe("revenue projections", () => {
  it("calculates recurring and one-time revenue separately", () => {
    const product = structuredClone(DEFAULT_STATE.products[0]);
    product.monthlyPrice = 2500;
    product.oneTimeFee = 5000;
    product.goals[12].units = 30;
    expect(projectProduct(product, 12)).toEqual({
      mrr: 75000,
      arr: 900000,
      oneTimeRevenue: 150000,
    });
  });

  it("uses direct MRR in manual mode", () => {
    const product = structuredClone(DEFAULT_STATE.products[0]);
    product.revenueMode = "manual";
    product.goals[6].manualMrr = 42000;
    expect(projectProduct(product, 6).mrr).toBe(42000);
    expect(projectProduct(product, 6).arr).toBe(504000);
  });

  it("sums portfolio projections", () => {
    const products = structuredClone(DEFAULT_STATE.products);
    products[0].revenueMode = "manual";
    products[1].revenueMode = "manual";
    products[2].revenueMode = "manual";
    products[0].goals[3].manualMrr = 10000;
    products[1].goals[3].manualMrr = 20000;
    products[2].goals[3].manualMrr = 30000;
    expect(projectPortfolio(products, 3).mrr).toBe(60000);
  });
});
~~~

Create <code>tests/unit/format.test.ts</code>:

~~~ts
import { describe, expect, it } from "vitest";
import { formatCompact, formatCurrency } from "@/lib/format";

describe("formatters", () => {
  it("formats whole-dollar currency", () => expect(formatCurrency(75000)).toBe("$75,000"));
  it("formats compact values", () => expect(formatCompact(5880000)).toBe("$5.88M"));
});
~~~

- [ ] **Step 2: Run tests and confirm failure**

Run: <code>npm test -- tests/unit/calculations.test.ts tests/unit/format.test.ts</code>

Expected: FAIL because Planner modules do not exist.

- [ ] **Step 3: Add canonical types**

Create <code>lib/planner/types.ts</code>:

~~~ts
export const HORIZONS = [3, 6, 12, 24] as const;
export type Horizon = (typeof HORIZONS)[number];
export type RevenueMode = "calculated" | "manual";
export type MilestoneStatus = "not-started" | "in-progress" | "achieved" | "at-risk";

export type HorizonGoal = {
  units: number;
  manualMrr: number;
  milestone: string;
  status: MilestoneStatus;
};

export type Product = {
  id: "edge-operator" | "operra" | "fieldsafe";
  name: string;
  description: string;
  unitLabel: string;
  revenueMode: RevenueMode;
  monthlyPrice: number;
  oneTimeFee: number;
  slider: { min: number; max: number; step: number };
  goals: Record<Horizon, HorizonGoal>;
};

export type PlannerState = {
  version: 1;
  selectedHorizon: Horizon;
  companyMilestones: Record<Horizon, { milestone: string; status: MilestoneStatus }>;
  products: Product[];
};

export type Projection = {
  mrr: number;
  arr: number;
  oneTimeRevenue: number;
};
~~~

- [ ] **Step 4: Add approved defaults**

Create <code>lib/planner/defaults.ts</code> with a <code>goal(milestone)</code> helper returning zero numeric values and status <code>not-started</code>. Export <code>DEFAULT_STATE: PlannerState</code> with the exact company and product milestone copy from the approved design spec, product unit labels <code>sites</code>, <code>projects</code>, and <code>users</code>, and slider defaults:

~~~ts
import type { HorizonGoal, PlannerState } from "./types";

const goal = (milestone: string): HorizonGoal => ({
  units: 0,
  manualMrr: 0,
  milestone,
  status: "not-started",
});

export const DEFAULT_STATE: PlannerState = {
  version: 1,
  selectedHorizon: 3,
  companyMilestones: {
    3: { milestone: "Confirm packaging, pilot success criteria, security baseline, and design-partner cadence.", status: "not-started" },
    6: { milestone: "Convert successful pilots into recurring agreements and publish approved proof-of-value evidence.", status: "not-started" },
    12: { milestone: "Establish repeatable enterprise onboarding, customer success, and cross-product expansion across multiple basins.", status: "not-started" },
    24: { milestone: "Establish OAIL as the operating intelligence layer connecting field, office, and edge.", status: "not-started" },
  },
  products: [
    {
      id: "edge-operator",
      name: "Edge Operator",
      description: "Edge-ready monitoring for leaks and operational anomalies.",
      unitLabel: "sites",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 250, step: 1 },
      goals: {
        3: goal("Validate monitoring and alert workflows in representative field conditions and establish an accuracy/false-alert baseline."),
        6: goal("Standardize deployment, commissioning, alert escalation, and support."),
        12: goal("Support multi-site fleet management and enterprise reporting."),
        24: goal("Scale remote monitoring across large asset portfolios."),
      },
    },
    {
      id: "operra",
      name: "Operra",
      description: "Rapid surface and frac-site planning from field imagery and maps.",
      unitLabel: "projects",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 500, step: 1 },
      goals: {
        3: goal("Complete the field-ready site-planning workflow and validate time-to-plan with design partners."),
        6: goal("Make repeatable planning templates and data-ingestion workflows available to multiple customers."),
        12: goal("Expand planning coverage across additional operational use cases and partner channels."),
        24: goal("Become the shared planning and operational-context layer for field execution."),
      },
    },
    {
      id: "fieldsafe",
      name: "FieldSafe",
      description: "Voice-first safety intelligence and audit-ready documentation.",
      unitLabel: "users",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 10000, step: 10 },
      goals: {
        3: goal("Deploy voice-first JSA workflows with pilot crews and verify adoption, completeness, and document quality."),
        6: goal("Integrate safety packets into customer review and recordkeeping routines."),
        12: goal("Support organization-wide rollout, analytics, and configurable safety workflows."),
        24: goal("Become the conversational safety system of record across customer and contractor workflows."),
      },
    },
  ],
};
~~~

- [ ] **Step 5: Implement calculations and formatting**

Create <code>lib/planner/calculations.ts</code>:

~~~ts
import type { Horizon, Product, Projection } from "./types";

const safe = (value: number) => Number.isFinite(value) && value >= 0 ? value : 0;

export function projectProduct(product: Product, horizon: Horizon): Projection {
  const goal = product.goals[horizon];
  const units = safe(goal.units);
  const mrr = product.revenueMode === "manual"
    ? safe(goal.manualMrr)
    : units * safe(product.monthlyPrice);
  return {
    mrr,
    arr: mrr * 12,
    oneTimeRevenue: units * safe(product.oneTimeFee),
  };
}

export function projectPortfolio(products: Product[], horizon: Horizon): Projection {
  return products.map((product) => projectProduct(product, horizon)).reduce(
    (total, projection) => ({
      mrr: total.mrr + projection.mrr,
      arr: total.arr + projection.arr,
      oneTimeRevenue: total.oneTimeRevenue + projection.oneTimeRevenue,
    }),
    { mrr: 0, arr: 0, oneTimeRevenue: 0 },
  );
}
~~~

Create <code>lib/format.ts</code>:

~~~ts
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});

export const formatCurrency = (value: number) => currency.format(value);
export const formatCompact = (value: number) => compact.format(value);
~~~

- [ ] **Step 6: Run tests and commit**

Run: <code>npm test -- tests/unit/calculations.test.ts tests/unit/format.test.ts</code>

Expected: all tests PASS.

Commit:

~~~bash
git add lib tests/unit
git commit -m "feat: add planner domain and revenue calculations"
~~~

---

### Task 3: Add reducer and versioned browser persistence

**Files:**
- Create: <code>lib/planner/reducer.ts</code>
- Create: <code>lib/planner/storage.ts</code>
- Create: <code>tests/unit/reducer.test.ts</code>
- Create: <code>tests/unit/storage.test.ts</code>

**Interfaces:**
- Produces: <code>PlannerAction</code> and <code>plannerReducer(state, action)</code>.
- Produces: <code>STORAGE_KEY</code>, <code>loadPlannerState(storage)</code>, and <code>savePlannerState(storage, state)</code>.

- [ ] **Step 1: Write reducer and persistence tests**

Create tests that assert:

~~~ts
expect(plannerReducer(DEFAULT_STATE, { type: "set-horizon", horizon: 12 }).selectedHorizon).toBe(12);
expect(plannerReducer(DEFAULT_STATE, { type: "update-product", productId: "operra", patch: { monthlyPrice: 2500 } }).products[1].monthlyPrice).toBe(2500);
expect(plannerReducer(DEFAULT_STATE, { type: "update-goal", productId: "fieldsafe", horizon: 24, patch: { units: 3000 } }).products[2].goals[24].units).toBe(3000);
expect(loadPlannerState(storageWithMalformedJson)).toEqual(DEFAULT_STATE);
expect(loadPlannerState(storageWithUnsupportedVersion)).toEqual(DEFAULT_STATE);
~~~

- [ ] **Step 2: Run tests and confirm failure**

Run: <code>npm test -- tests/unit/reducer.test.ts tests/unit/storage.test.ts</code>

Expected: FAIL because reducer and storage modules do not exist.

- [ ] **Step 3: Implement immutable reducer**

Create <code>lib/planner/reducer.ts</code> with these actions and no string-path mutation:

~~~ts
import { DEFAULT_STATE } from "./defaults";
import type { Horizon, HorizonGoal, PlannerState, Product } from "./types";

export type PlannerAction =
  | { type: "set-horizon"; horizon: Horizon }
  | { type: "update-product"; productId: Product["id"]; patch: Partial<Omit<Product, "id" | "goals">> }
  | { type: "update-goal"; productId: Product["id"]; horizon: Horizon; patch: Partial<HorizonGoal> }
  | { type: "update-company-milestone"; horizon: Horizon; patch: Partial<PlannerState["companyMilestones"][Horizon]> }
  | { type: "hydrate"; state: PlannerState }
  | { type: "reset" };

export function plannerReducer(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    case "set-horizon":
      return { ...state, selectedHorizon: action.horizon };
    case "update-product":
      return { ...state, products: state.products.map((p) => p.id === action.productId ? { ...p, ...action.patch } : p) };
    case "update-goal":
      return {
        ...state,
        products: state.products.map((p) => p.id === action.productId
          ? { ...p, goals: { ...p.goals, [action.horizon]: { ...p.goals[action.horizon], ...action.patch } } }
          : p),
      };
    case "update-company-milestone":
      return {
        ...state,
        companyMilestones: {
          ...state.companyMilestones,
          [action.horizon]: { ...state.companyMilestones[action.horizon], ...action.patch },
        },
      };
    case "hydrate":
      return action.state;
    case "reset":
      return structuredClone(DEFAULT_STATE);
  }
}
~~~

- [ ] **Step 4: Implement versioned persistence**

Create <code>lib/planner/storage.ts</code>:

~~~ts
import { DEFAULT_STATE } from "./defaults";
import type { PlannerState } from "./types";

export const STORAGE_KEY = "oailgoals:planner:v1";

export function loadPlannerState(storage: Pick<Storage, "getItem">): PlannerState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw) as PlannerState;
    if (parsed.version !== 1 || !Array.isArray(parsed.products) || parsed.products.length !== 3) {
      return structuredClone(DEFAULT_STATE);
    }
    return parsed;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function savePlannerState(storage: Pick<Storage, "setItem">, state: PlannerState) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
~~~

- [ ] **Step 5: Run tests and commit**

Run: <code>npm test -- tests/unit/reducer.test.ts tests/unit/storage.test.ts</code>

Expected: all tests PASS.

Commit:

~~~bash
git add lib/planner tests/unit
git commit -m "feat: persist versioned planner state locally"
~~~

---

### Task 4: Build the branded shell and read-only Canvas

**Files:**
- Create: <code>components/site-header.tsx</code>
- Create: <code>lib/canvas-content.ts</code>
- Create: <code>components/canvas/canvas-grid.tsx</code>
- Create: <code>components/canvas/canvas.module.css</code>
- Create: <code>app/canvas/page.tsx</code>
- Create: <code>tests/components/canvas.test.tsx</code>

**Interfaces:**
- Produces: <code>SiteHeader({ active, action })</code>.
- Produces: <code>CANVAS_BLOCKS</code> with exactly nine approved blocks.
- Produces: <code>CanvasGrid</code> with semantic headings and lists.

- [ ] **Step 1: Write Canvas component tests**

Test that the rendered route contains all nine headings, all three product names, a Planner link, and an Export canvas PDF button:

~~~tsx
render(<CanvasPage />);
expect(screen.getByRole("heading", { name: "Value Proposition" })).toBeInTheDocument();
expect(screen.getByText("Edge Operator")).toBeInTheDocument();
expect(screen.getByText("Operra")).toBeInTheDocument();
expect(screen.getByText("FieldSafe")).toBeInTheDocument();
expect(screen.getByRole("link", { name: /planner/i })).toHaveAttribute("href", "/planner");
expect(screen.getByRole("button", { name: /export canvas pdf/i })).toBeInTheDocument();
~~~

- [ ] **Step 2: Run the test and confirm failure**

Run: <code>npm test -- tests/components/canvas.test.tsx</code>

Expected: FAIL because Canvas components do not exist.

- [ ] **Step 3: Add the shared header and Canvas content**

Implement <code>SiteHeader</code> with OAIL.AI wordmark, two links, <code>aria-current="page"</code>, and an optional action node. Create <code>CANVAS_BLOCKS</code> by transcribing the nine headings and approved bullet copy verbatim from the design specification; export the type:

~~~ts
export type CanvasBlock = {
  id: "partners" | "activities" | "resources" | "value" | "relationships" | "channels" | "segments" | "costs" | "revenue";
  title: string;
  items: string[];
};
~~~

- [ ] **Step 4: Build semantic Canvas markup and print action**

The route must use:

~~~tsx
"use client";

import { CanvasGrid } from "@/components/canvas/canvas-grid";
import { SiteHeader } from "@/components/site-header";

export default function CanvasPage() {
  return (
    <main>
      <SiteHeader
        active="canvas"
        action={<button onClick={() => window.print()}>Export canvas PDF</button>}
      />
      <header>
        <p>BUSINESS MODEL CANVAS</p>
        <h1>One platform. <span>Three field products.</span></h1>
        <p>Field-native intelligence connecting the field, office, and edge.</p>
      </header>
      <CanvasGrid />
    </main>
  );
}
~~~

Use CSS Grid named areas on desktop to preserve the standard Canvas layout. At widths below 760px, switch to one column ordered value, segments, relationships, channels, activities, resources, partners, revenue, and costs.

- [ ] **Step 5: Add one-page Canvas print rules**

In <code>canvas.module.css</code>, add <code>@page { size: landscape; margin: 8mm; }</code>. Under <code>@media print</code>, hide navigation/action chrome, set a white background and black text, suppress decorative motion, and size the grid to fit one page without overflow.

- [ ] **Step 6: Run tests, build, visually inspect, and commit**

Run:

~~~bash
npm test -- tests/components/canvas.test.tsx
npm run build
npm run dev
~~~

Inspect desktop at 1440x900 and mobile at 390x844. Open print preview and verify exactly one landscape page with legible text.

Commit:

~~~bash
git add app/canvas components lib/canvas-content.ts tests/components/canvas.test.tsx
git commit -m "feat: add public OAIL business model canvas"
~~~

---

### Task 5: Build the interactive Planner controls

**Files:**
- Create: <code>components/planner/planner.tsx</code>
- Create: <code>components/planner/product-editor.tsx</code>
- Create: <code>components/planner/roadmap-editor.tsx</code>
- Create: <code>components/planner/projection-summary.tsx</code>
- Create: <code>components/planner/planner.module.css</code>
- Create: <code>app/planner/page.tsx</code>
- Create: <code>tests/components/planner.test.tsx</code>

**Interfaces:**
- Consumes: <code>PlannerState</code>, <code>plannerReducer</code>, persistence functions, and projection functions.
- Produces: accessible controls for all editable fields at each horizon.

- [ ] **Step 1: Write Planner interaction tests**

Cover:

~~~tsx
render(<Planner />);
await user.selectOptions(screen.getByLabelText("Edge Operator revenue mode"), "calculated");
await user.clear(screen.getByLabelText("Edge Operator monthly price"));
await user.type(screen.getByLabelText("Edge Operator monthly price"), "2500");
await user.clear(screen.getByLabelText("Edge Operator 3 month sites target"));
await user.type(screen.getByLabelText("Edge Operator 3 month sites target"), "5");
expect(screen.getByText("$12,500", { selector: "[data-total='mrr']" })).toBeInTheDocument();
await user.click(screen.getByRole("button", { name: "6 months" }));
expect(screen.getByRole("button", { name: "6 months" })).toHaveAttribute("aria-pressed", "true");
~~~

Add tests for manual MRR, status selection, custom unit labels, slider max/step changes, reset confirmation, and hydration from localStorage.

- [ ] **Step 2: Run the test and confirm failure**

Run: <code>npm test -- tests/components/planner.test.tsx</code>

Expected: FAIL because Planner components do not exist.

- [ ] **Step 3: Implement the Planner state lifecycle**

In <code>Planner</code>:

- Initialize with <code>DEFAULT_STATE</code>.
- After mount, dispatch <code>hydrate</code> with <code>loadPlannerState(window.localStorage)</code>.
- Save state after hydration and subsequent changes.
- Show <code>Saved locally</code> after successful writes.
- Use a native confirmation dialog before dispatching <code>reset</code>.
- Derive portfolio totals with <code>projectPortfolio</code>; never store totals in state.

Use this persistence skeleton:

~~~tsx
const [state, dispatch] = useReducer(plannerReducer, DEFAULT_STATE);
const [hydrated, setHydrated] = useState(false);

useEffect(() => {
  dispatch({ type: "hydrate", state: loadPlannerState(window.localStorage) });
  setHydrated(true);
}, []);

useEffect(() => {
  if (hydrated) savePlannerState(window.localStorage, state);
}, [hydrated, state]);
~~~

- [ ] **Step 4: Implement horizon, product, and milestone controls**

Render four horizon buttons with <code>aria-pressed</code>. For each product, render:

- Editable name and description.
- Revenue mode select.
- Unit-label input.
- Non-negative monthly price and one-time fee inputs.
- Slider min, max, and step numeric inputs.
- A range input and synchronized numeric target input for the selected horizon.
- Manual MRR input shown only in manual mode.
- Milestone textarea and status select.

Normalize numeric input with:

~~~ts
const nonNegative = (raw: string) => {
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : 0;
};
~~~

When max is lower than min, use <code>Math.max(min, max)</code> for the rendered range maximum without silently rewriting the stored values.

- [ ] **Step 5: Implement projection summary and live-region behavior**

Render product MRR, ARR, and one-time revenue plus portfolio totals. Put the selected-horizon label in the heading. Use <code>aria-live="polite"</code> only on the portfolio total line, not on every changing number.

- [ ] **Step 6: Run tests and commit**

Run:

~~~bash
npm test -- tests/components/planner.test.tsx tests/unit
npm run build
~~~

Expected: all tests PASS and build succeeds.

Commit:

~~~bash
git add app/planner components/planner tests/components/planner.test.tsx
git commit -m "feat: add configurable OAIL goal planner"
~~~

---

### Task 6: Add Planner print/PDF output and responsive polish

**Files:**
- Modify: <code>components/planner/planner.tsx</code>
- Modify: <code>components/planner/planner.module.css</code>
- Modify: <code>app/globals.css</code>
- Create: <code>tests/components/print-actions.test.tsx</code>

**Interfaces:**
- Produces: <code>Export plan PDF</code> calling <code>window.print()</code>.
- Produces: print-only executive summary and all-horizon revenue tables.

- [ ] **Step 1: Write print action tests**

Mock <code>window.print</code> and assert both export buttons call it exactly once. Assert Planner print content includes the disclaimer:

~~~text
Figures are user-configured planning inputs and are not audited forecasts.
~~~

- [ ] **Step 2: Run tests and confirm failure**

Run: <code>npm test -- tests/components/print-actions.test.tsx</code>

Expected: FAIL until Planner export and disclaimer exist.

- [ ] **Step 3: Add a print-only Planner report**

Render a <code>section</code> hidden on screen and visible in print that includes:

- Current date and OAIL title.
- Executive summary for the selected horizon.
- Company milestone table for 3/6/12/24 months.
- Product milestone/status table for 3/6/12/24 months.
- Product assumptions: mode, unit, price, fee, range.
- Product MRR/ARR/one-time revenue at every horizon.
- Portfolio MRR/ARR/one-time revenue at every horizon.
- The exact assumptions disclaimer.

Compute each horizon table by mapping <code>HORIZONS</code> through <code>projectProduct</code> and <code>projectPortfolio</code>; do not duplicate formulas in the component.

- [ ] **Step 4: Add print and responsive CSS**

For Planner print:

- Use portrait pages with 10mm margins.
- Hide navigation, form controls, live summary, reset, and export buttons.
- Show print-only tables with repeated headers and <code>break-inside: avoid</code> for each product.
- Use black text on white and OAIL blue only for headings and rules.

For mobile:

- Keep horizon buttons sticky below the header.
- Stack product editors.
- Keep each input label with its field.
- Avoid horizontal scrolling except for print-only tables.

- [ ] **Step 5: Run tests, inspect print output, and commit**

Run:

~~~bash
npm test -- tests/components/print-actions.test.tsx
npm run build
~~~

Inspect Canvas and Planner print preview. Verify Canvas is one landscape page and Planner contains no interactive controls or clipped tables.

Commit:

~~~bash
git add app components tests/components/print-actions.test.tsx
git commit -m "feat: add responsive PDF-ready print reports"
~~~

---

### Task 7: Add end-to-end verification and project documentation

**Files:**
- Create: <code>tests/e2e/oailgoals.spec.ts</code>
- Create: <code>README.md</code>
- Modify: <code>.gitignore</code>

**Interfaces:**
- Produces: end-to-end coverage for routes, persistence, reset, viewport access, and print actions.
- Produces: setup, testing, data/privacy, and deployment documentation.

- [ ] **Step 1: Write end-to-end scenarios**

Create <code>tests/e2e/oailgoals.spec.ts</code>:

~~~ts
import { expect, test } from "@playwright/test";

test("root redirects and canvas links to planner", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/canvas$/);
  await expect(page.getByRole("heading", { name: /one platform/i })).toBeVisible();
  await page.getByRole("link", { name: /planner/i }).click();
  await expect(page).toHaveURL(/\/planner$/);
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
  await page.getByLabel("Edge Operator 3 month monthly revenue").fill("42000");
  await expect(page.locator("[data-total='mrr']")).toContainText("$42,000");
});

test("mobile routes have no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/canvas", "/planner"]) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  }
});
~~~

- [ ] **Step 2: Install browsers and run end-to-end tests**

Run:

~~~bash
npx playwright install chromium
npm run test:e2e
~~~

Expected: desktop and mobile projects PASS.

- [ ] **Step 3: Write README**

Document:

- Purpose and route responsibilities.
- Local setup commands.
- Test and production-build commands.
- Revenue formulas and separation of recurring and one-time revenue.
- Browser-local privacy model and reset behavior.
- PDF export instructions using the browser Save as PDF dialog.
- GitHub and Vercel deployment workflow.
- Canva source: <code>OAIL Brand Kit - Official</code>.

- [ ] **Step 4: Run full verification and commit**

Run:

~~~bash
npm run lint
npm test
npm run test:e2e
npm run build
git status --short
~~~

Expected: lint, unit/component tests, E2E tests, and build all succeed; only intended files appear.

Commit:

~~~bash
git add README.md .gitignore tests/e2e
git commit -m "test: verify OAIL canvas and planner workflows"
~~~

---

### Task 8: Publish to GitHub and deploy with Vercel

**Files:**
- Verify: all tracked files
- Generated locally and ignored: <code>.vercel/project.json</code>

**Interfaces:**
- Produces: GitHub repository <code>UOdrones/oailgoals</code> on branch <code>main</code>.
- Produces: public Vercel production URL linked to the repository.

- [ ] **Step 1: Verify release state**

Run:

~~~bash
git status --short
git log --oneline --decorate -8
npm run lint
npm test
npm run test:e2e
npm run build
~~~

Expected: clean worktree and all checks PASS.

- [ ] **Step 2: Create and push the GitHub repository**

Use the connected GitHub plugin to create a public repository named <code>oailgoals</code> under <code>UOdrones</code> if it does not exist. Add the returned repository URL as <code>origin</code>, then run:

~~~bash
git remote add origin https://github.com/UOdrones/oailgoals.git
git push -u origin main
~~~

Expected: <code>main</code> is visible at <code>https://github.com/UOdrones/oailgoals</code> and local <code>main</code> tracks <code>origin/main</code>.

- [ ] **Step 3: Link and deploy through the Vercel plugin**

Confirm Vercel account/project context through the connected Vercel plugin, deploy the current project, and ensure the resulting project is linked to the GitHub repository. No environment variables or managed resources are required.

Expected: deployment status is READY and the public production URL returns HTTP 200.

- [ ] **Step 4: Verify the production site**

Check:

~~~text
/
/canvas
/planner
~~~

Verify root redirect, Canvas content, Planner editing, local refresh persistence, reset, responsive layout, and both print dialogs against the production URL. Inspect Vercel build/runtime logs for errors.

- [ ] **Step 5: Record deployment in README and commit**

Add the production URL and GitHub URL to README, then:

~~~bash
git add README.md
git commit -m "docs: record production deployment"
git push
~~~

Expected: the documentation commit appears on GitHub and triggers a successful Vercel deployment.

---

## Final verification checklist

- [ ] All nine Canvas blocks contain approved copy.
- [ ] Canvas is read-only and Planner is editable.
- [ ] Calculated and manual product revenue modes work at every horizon.
- [ ] Unit labels, prices, fees, ranges, unit goals, manual MRR, milestones, and statuses are editable.
- [ ] MRR and ARR exclude one-time fees.
- [ ] Refresh restores valid browser-local state and malformed data falls back safely.
- [ ] Reset restores zero numeric defaults and approved qualitative milestones.
- [ ] Canvas print is one readable landscape page.
- [ ] Planner print contains all horizons, assumptions, projections, statuses, and disclaimer.
- [ ] Desktop and mobile layouts have no clipping or page-level horizontal overflow.
- [ ] Keyboard focus and status labels remain visible.
- [ ] GitHub <code>main</code> and Vercel production match the verified local build.
