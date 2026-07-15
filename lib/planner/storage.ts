import { DEFAULT_STATE } from "./defaults";
import type { PlannerState } from "./types";

export const STORAGE_KEY = "oailgoals:planner:v1";

export function loadPlannerState(storage: Pick<Storage, "getItem">): PlannerState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);

    const parsed = JSON.parse(raw) as PlannerState;
    if (parsed.version !== 1 || !Array.isArray(parsed.products) || parsed.products.length !== 3) {
      return structuredClone(DEFAULT_STATE);
    }

    return parsed;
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
