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
