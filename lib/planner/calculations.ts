import type { Horizon, Product, Projection } from "./types";

const safe = (value: number) => Number.isFinite(value) && value >= 0 ? value : 0;

export function projectProduct(product: Product, horizon: Horizon): Projection {
  const goal = product.goals[horizon];
  const units = safe(goal.units);
  const mrr = product.revenueMode === "manual"
    ? safe(goal.manualMrr)
    : units * safe(product.monthlyPrice);
  return {
    mrr,
    arr: mrr * 12,
    oneTimeRevenue: units * safe(product.oneTimeFee),
  };
}

export function projectPortfolio(products: Product[], horizon: Horizon): Projection {
  return products.map((product) => projectProduct(product, horizon)).reduce(
    (total, projection) => ({
      mrr: total.mrr + projection.mrr,
      arr: total.arr + projection.arr,
      oneTimeRevenue: total.oneTimeRevenue + projection.oneTimeRevenue,
    }),
    { mrr: 0, arr: 0, oneTimeRevenue: 0 },
  );
}
