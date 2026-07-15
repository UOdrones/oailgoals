import { DEFAULT_STATE } from "./defaults";
import type { Horizon, HorizonGoal, PlannerState, Product } from "./types";

export type PlannerAction =
  | { type: "set-horizon"; horizon: Horizon }
  | {
      type: "update-product";
      productId: Product["id"];
      patch: Partial<Omit<Product, "id" | "goals">>;
    }
  | {
      type: "update-goal";
      productId: Product["id"];
      horizon: Horizon;
      patch: Partial<HorizonGoal>;
    }
  | {
      type: "update-company-milestone";
      horizon: Horizon;
      patch: Partial<PlannerState["companyMilestones"][Horizon]>;
    }
  | { type: "hydrate"; state: PlannerState }
  | { type: "reset" };

export function plannerReducer(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    case "set-horizon":
      return { ...state, selectedHorizon: action.horizon };
    case "update-product":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.productId ? { ...product, ...action.patch } : product,
        ),
      };
    case "update-goal":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.productId
            ? {
                ...product,
                goals: {
                  ...product.goals,
                  [action.horizon]: {
                    ...product.goals[action.horizon],
                    ...action.patch,
                  },
                },
              }
            : product,
        ),
      };
    case "update-company-milestone":
      return {
        ...state,
        companyMilestones: {
          ...state.companyMilestones,
          [action.horizon]: {
            ...state.companyMilestones[action.horizon],
            ...action.patch,
          },
        },
      };
    case "hydrate":
      return action.state;
    case "reset":
      return structuredClone(DEFAULT_STATE);
  }
}
