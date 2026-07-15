import { describe, expect, it } from "vitest";
import { formatCompact, formatCurrency } from "@/lib/format";

describe("formatters", () => {
  it("formats whole-dollar currency", () => expect(formatCurrency(75000)).toBe("$75,000"));
  it("preserves cents for fractional currency", () => {
    expect(formatCurrency(0.5)).toBe("$0.50");
    expect(formatCurrency(12.34)).toBe("$12.34");
  });
  it("formats compact values", () => expect(formatCompact(5880000)).toBe("$5.88M"));
});
