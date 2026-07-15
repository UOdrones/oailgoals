import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import CanvasPage from "@/app/canvas/page";

afterEach(cleanup);

const blockHeadings = [
  "Key Partners",
  "Key Activities",
  "Key Resources",
  "Value Proposition",
  "Customer Relationships",
  "Channels",
  "Customer Segments",
  "Cost Structure",
  "Revenue Streams",
];

describe("Canvas page", () => {
  it("renders all nine Business Model Canvas blocks", () => {
    render(createElement(CanvasPage));

    for (const heading of blockHeadings) {
      expect(
        screen.getByRole("heading", { name: heading }),
      ).toBeInTheDocument();
    }
  });

  it("uses high-contrast ink text on OAIL blue surfaces", () => {
    const css = readFileSync(
      resolve(process.cwd(), "components/canvas/canvas.module.css"),
      "utf8",
    );

    expect(css).toMatch(/\.action\s*\{[^}]*color:\s*var\(--ink\)/);
    expect(css).toMatch(
      /\.value::before,\s*\.value li,\s*\.value h2\s*\{[^}]*color:\s*var\(--ink\)/,
    );
  });

  it("names the three OAIL products", () => {
    render(createElement(CanvasPage));

    expect(screen.getAllByText("Edge Operator", { exact: false }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Operra", { exact: false }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("FieldSafe", { exact: false }).length).toBeGreaterThan(0);
  });

  it("links to the Planner and provides PDF export", () => {
    render(createElement(CanvasPage));

    expect(screen.getByRole("link", { name: /planner/i })).toHaveAttribute(
      "href",
      "/planner",
    );
    expect(
      screen.getByRole("button", { name: /export canvas pdf/i }),
    ).toBeInTheDocument();
  });

  it("uses an A3 landscape one-page print target with readable body text", () => {
    const css = readFileSync(
      resolve(process.cwd(), "components/canvas/canvas.module.css"),
      "utf8",
    );

    expect(css).toMatch(/@page canvas\s*\{[^}]*size:\s*A3 landscape/i);
    expect(css).toMatch(/\.block li,[\s\S]*?\.value li\s*\{[^}]*font-size:\s*7\.5pt/);
  });
});
