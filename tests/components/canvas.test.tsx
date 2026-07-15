import { cleanup, render, screen } from "@testing-library/react";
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
});
