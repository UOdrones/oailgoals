import { act, cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("PDF export actions", () => {
  it("uses the OAIL signature with accessible icon-only route navigation", () => {
    render(<CanvasPage />);

    expect(screen.getByRole("link", { name: "OAIL home" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open business model canvas" }),
    ).toHaveAttribute("title", "Business model canvas");
    expect(screen.getByRole("link", { name: "Open goals planner" })).toHaveAttribute(
      "title",
      "Goals planner",
    );
    expect(screen.queryByRole("link", { name: /^Canvas$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Planner$/ })).not.toBeInTheDocument();
  });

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

  it("includes the official signature and decorative watermark in both print reports", () => {
    render(<CanvasPage />);

    expect(screen.getByTestId("canvas-print-logo")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByTestId("canvas-print-watermark")).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    cleanup();
    render(<Planner />);

    expect(screen.getByTestId("planner-print-logo")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByTestId("planner-print-watermark")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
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
    expect(canvasCss).toMatch(/@page canvas\s*\{[^}]*size:\s*A3\s+landscape/);
    expect(plannerCss).toMatch(/\.page\s*\{[^}]*page:\s*planner/);
    expect(plannerCss).toMatch(/@page planner\s*\{[^}]*size:\s*portrait/);
  });

  it("uses a white global page background when printing", () => {
    const globalCss = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");

    expect(globalCss).toMatch(
      /@media print\s*\{[^}]*(?:html,\s*body|html\s*,\s*body)\s*\{[^}]*background:\s*#fff/,
    );
  });

  it("fits all four mobile horizon controls without an internal scroller", () => {
    const plannerCss = readFileSync(
      resolve(process.cwd(), "components/planner/planner.module.css"),
      "utf8",
    );
    const mobileCss = plannerCss.slice(
      plannerCss.indexOf("@media (max-width: 760px)"),
      plannerCss.indexOf("@page planner"),
    );

    expect(mobileCss).not.toMatch(/\.horizons\s*\{[^}]*overflow-x:\s*auto/);
    expect(mobileCss).not.toMatch(/\.horizons\s*>\s*div\s*\{[^}]*min-width:\s*max-content/);
    expect(mobileCss).toMatch(
      /\.horizons\s*>\s*div\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/,
    );
    expect(mobileCss).toMatch(/\.horizons button\s*\{[^}]*min-width:\s*0/);
  });
});

describe("Planner print report", () => {
  it("uses one local calendar date for the visible and machine-readable report date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-16T00:30:00.000Z"));
    const runtimeOptions = new Intl.DateTimeFormat().resolvedOptions();
    vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({
      ...runtimeOptions,
      timeZone: "America/Chicago",
    });

    render(<Planner />);
    await act(async () => vi.runAllTicks());

    const reportDate = screen.getByText("July 15, 2026");
    expect(reportDate).toHaveAttribute("dateTime", "2026-07-15");
  });

  it("renders a stable server placeholder before mounting one coherent report date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-02T18:30:00.000Z"));

    const serverMarkup = renderToString(<Planner />);
    expect(serverMarkup).toContain("Report date pending");
    expect(serverMarkup).not.toContain("January 2, 2030");

    const container = document.createElement("div");
    container.innerHTML = serverMarkup;
    document.body.append(container);
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, <Planner />);
      vi.runAllTicks();
    });

    const reportDate = within(container).getByText("January 2, 2030");
    expect(reportDate).toHaveAttribute("dateTime", "2030-01-02");

    await act(async () => root?.unmount());
    container.remove();
  });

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
