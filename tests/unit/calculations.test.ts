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

  it("preserves decimal calculated, manual, and one-time revenue", () => {
    const calculated = structuredClone(DEFAULT_STATE.products[0]);
    calculated.monthlyPrice = 0.5;
    calculated.oneTimeFee = 12.34;
    calculated.goals[3].units = 2;
    expect(projectProduct(calculated, 3)).toEqual({
      mrr: 1,
      arr: 12,
      oneTimeRevenue: 24.68,
    });

    calculated.revenueMode = "manual";
    calculated.goals[3].manualMrr = 12.34;
    expect(projectProduct(calculated, 3)).toEqual({
      mrr: 12.34,
      arr: 148.07999999999998,
      oneTimeRevenue: 24.68,
    });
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
