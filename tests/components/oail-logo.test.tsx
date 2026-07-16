import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OailLogo } from "@/components/oail-logo";

afterEach(cleanup);

describe("OailLogo", () => {
  it("renders the official white signature with an accessible name", () => {
    render(<OailLogo variant="white" />);

    expect(screen.getByRole("img", { name: "OAIL" }).getAttribute("src")).toContain(
      "oail-logo-white.png",
    );
  });

  it("supports a decorative blue signature for print surfaces", () => {
    const { container } = render(
      <OailLogo data-testid="print-logo" decorative variant="blue" />,
    );

    expect(screen.getByTestId("print-logo")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(container.querySelector("img")?.getAttribute("src")).toContain(
      "oail-logo-blue.png",
    );
  });
});
