export const HORIZONS = [3, 6, 12, 24] as const;
export type Horizon = (typeof HORIZONS)[number];
export type RevenueMode = "calculated" | "manual";
export type MilestoneStatus = "not-started" | "in-progress" | "achieved" | "at-risk";

export type HorizonGoal = {
  units: number;
  manualMrr: number;
  milestone: string;
  status: MilestoneStatus;
};

export type Product = {
  id: "edge-operator" | "operra" | "fieldsafe";
  name: string;
  description: string;
  unitLabel: string;
  revenueMode: RevenueMode;
  monthlyPrice: number;
  oneTimeFee: number;
  slider: { min: number; max: number; step: number };
  goals: Record<Horizon, HorizonGoal>;
};

export type PlannerState = {
  version: 1;
  selectedHorizon: Horizon;
  companyMilestones: Record<Horizon, { milestone: string; status: MilestoneStatus }>;
  products: Product[];
};

export type Projection = {
  mrr: number;
  arr: number;
  oneTimeRevenue: number;
};
