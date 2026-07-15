import { DEFAULT_STATE } from "./defaults";
import { HORIZONS } from "./types";
import type {
  HorizonGoal,
  MilestoneStatus,
  PlannerState,
  Product,
} from "./types";

export const STORAGE_KEY = "oailgoals:planner:v1";

const PRODUCT_IDS: Product["id"][] = ["edge-operator", "operra", "fieldsafe"];
const MILESTONE_STATUSES: MilestoneStatus[] = [
  "not-started",
  "in-progress",
  "achieved",
  "at-risk",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isMilestoneStatus(value: unknown): value is MilestoneStatus {
  return MILESTONE_STATUSES.some((status) => status === value);
}

function isHorizonGoal(value: unknown): value is HorizonGoal {
  return (
    isRecord(value) &&
    isNonNegativeFiniteNumber(value.units) &&
    isNonNegativeFiniteNumber(value.manualMrr) &&
    typeof value.milestone === "string" &&
    isMilestoneStatus(value.status)
  );
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value) || !PRODUCT_IDS.some((id) => id === value.id)) return false;
  const slider = value.slider;
  const goals = value.goals;
  if (
    typeof value.name !== "string" ||
    typeof value.description !== "string" ||
    typeof value.unitLabel !== "string" ||
    (value.revenueMode !== "calculated" && value.revenueMode !== "manual") ||
    !isNonNegativeFiniteNumber(value.monthlyPrice) ||
    !isNonNegativeFiniteNumber(value.oneTimeFee) ||
    !isRecord(slider) ||
    !isNonNegativeFiniteNumber(slider.min) ||
    !isNonNegativeFiniteNumber(slider.max) ||
    !isNonNegativeFiniteNumber(slider.step) ||
    !isRecord(goals)
  ) {
    return false;
  }

  return HORIZONS.every((horizon) => isHorizonGoal(goals[horizon]));
}

function isPlannerState(value: unknown): value is PlannerState {
  if (!isRecord(value)) return false;
  const companyMilestones = value.companyMilestones;
  if (
    value.version !== 1 ||
    !HORIZONS.some((horizon) => horizon === value.selectedHorizon) ||
    !isRecord(companyMilestones) ||
    !Array.isArray(value.products) ||
    value.products.length !== PRODUCT_IDS.length ||
    !value.products.every(isProduct)
  ) {
    return false;
  }

  const hasValidCompanyMilestones = HORIZONS.every((horizon) => {
    const milestone = companyMilestones[horizon];
    return (
      isRecord(milestone) &&
      typeof milestone.milestone === "string" &&
      isMilestoneStatus(milestone.status)
    );
  });
  const productIds = new Set(value.products.map((product) => product.id));

  return (
    hasValidCompanyMilestones &&
    productIds.size === PRODUCT_IDS.length &&
    PRODUCT_IDS.every((id) => productIds.has(id))
  );
}

export function loadPlannerState(storage: Pick<Storage, "getItem">): PlannerState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);

    const parsed: unknown = JSON.parse(raw);
    return isPlannerState(parsed) ? parsed : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function savePlannerState(
  storage: Pick<Storage, "setItem">,
  state: PlannerState,
): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
