import { cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CanvasPage from "@/app/canvas/page";
import { Planner } from "@/components/planner/planner";

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window, "print").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PDF export actions", () => {
  it("opens the browser print dialog from the Canvas export action", async () => {
    const user = userEvent.setup();
    render(<CanvasPage />);

    await user.click(screen.getByRole("button", { name: "Export canvas PDF" }));

    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it("opens the browser print dialog from the Planner export action", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.click(screen.getByRole("button", { name: "Export plan PDF" }));

    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it("scopes Canvas and Planner to independent print page formats", () => {
    const canvasCss = readFileSync(
      resolve(process.cwd(), "components/canvas/canvas.module.css"),
      "utf8",
    );
    const plannerCss = readFileSync(
      resolve(process.cwd(), "components/planner/planner.module.css"),
      "utf8",
    );

    expect(canvasCss).toMatch(/\.page\s*\{[^}]*page:\s*canvas/);
    expect(canvasCss).toMatch(/@page canvas\s*\{[^}]*size:\s*landscape/);
    expect(plannerCss).toMatch(/\.page\s*\{[^}]*page:\s*planner/);
    expect(plannerCss).toMatch(/@page planner\s*\{[^}]*size:\s*portrait/);
  });

  it("uses a white global page background when printing", () => {
    const globalCss = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");

    expect(globalCss).toMatch(
      /@media print\s*\{[^}]*(?:html,\s*body|html\s*,\s*body)\s*\{[^}]*background:\s*#fff/,
    );
  });
});

describe("Planner print report", () => {
  it("includes the exact planning assumptions disclaimer", () => {
    render(<Planner />);

    expect(screen.getByText(
      "Figures are user-configured planning inputs and are not audited forecasts.",
    )).toBeInTheDocument();
  });

  it("includes all-horizon milestones, product assumptions, and revenue projections", () => {
    render(<Planner />);

    const report = screen.getByRole("region", { name: "OAIL plan print report" });
    expect(within(report).getByRole("heading", { name: "OAIL operating plan" })).toBeInTheDocument();
    expect(within(report).getByRole("heading", { name: "Executive summary" })).toBeInTheDocument();

    const companyTable = within(report).getByRole("table", { name: "Company milestones" });
    const productTable = within(report).getByRole("table", { name: "Product milestones and statuses" });
    const revenueTable = within(report).getByRole("table", { name: "All-horizon revenue projections" });

    for (const horizon of [3, 6, 12, 24]) {
      expect(within(companyTable).getByText(`${horizon} months`)).toBeInTheDocument();
      expect(within(productTable).getAllByText(`${horizon} months`)).toHaveLength(3);
      expect(within(revenueTable).getAllByText(`${horizon} months`)).toHaveLength(4);
    }

    for (const product of ["Edge Operator", "Operra", "FieldSafe"]) {
      expect(within(report).getByRole("heading", { name: `${product} assumptions` })).toBeInTheDocument();
    }

    expect(within(revenueTable).getAllByRole("columnheader", { name: "MRR" })).toHaveLength(1);
    expect(within(revenueTable).getAllByRole("columnheader", { name: "ARR" })).toHaveLength(1);
    expect(within(revenueTable).getAllByRole("columnheader", { name: "One-time" })).toHaveLength(1);
  });
});
