import { describe, expect, it } from "vitest";

import { normalizeUnits } from "@/lib/planner/normalize-units";

describe("normalizeUnits", () => {
  it("keeps the greatest fractional step when it exactly matches the maximum", () => {
    const slider = { min: 0, max: 0.7, step: 0.1 };

    expect(normalizeUnits(99, slider)).toBe(0.7);
    expect(normalizeUnits(0.7, slider)).toBe(0.7);
    expect(normalizeUnits(99, slider)).not.toBe(0.6);
  });

  it("keeps ordinary fractional on-step values stable without artifacts", () => {
    const slider = { min: 0, max: 1, step: 0.1 };

    expect(normalizeUnits(0.1, slider)).toBe(0.1);
    expect(normalizeUnits(0.3, slider)).toBe(0.3);
    expect(normalizeUnits(0.7, slider)).toBe(0.7);
  });

  it("snaps ordinary fractional off-step values to the nearest step", () => {
    const slider = { min: 0, max: 1, step: 0.1 };

    expect(normalizeUnits(0.34, slider)).toBe(0.3);
    expect(normalizeUnits(0.36, slider)).toBe(0.4);
  });
});
