import { describe, expect, it } from "vitest";
import { formatCompact, formatCurrency } from "@/lib/format";

describe("formatters", () => {
  it("formats whole-dollar currency", () => expect(formatCurrency(75000)).toBe("$75,000"));
  it("formats compact values", () => expect(formatCompact(5880000)).toBe("$5.88M"));
});
