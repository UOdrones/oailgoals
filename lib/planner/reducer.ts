import { DEFAULT_STATE } from "./defaults";
import { normalizeUnits } from "./normalize-units";
import { HORIZONS } from "./types";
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
      type: "update-slider";
      productId: Product["id"];
      slider: Product["slider"];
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
    case "update-slider":
      return {
        ...state,
        products: state.products.map((product) => {
          if (product.id !== action.productId) return product;

          const goals = HORIZONS.reduce<Product["goals"]>((nextGoals, horizon) => {
            nextGoals[horizon] = {
              ...product.goals[horizon],
              units: normalizeUnits(product.goals[horizon].units, action.slider),
            };
            return nextGoals;
          }, {} as Product["goals"]);

          return { ...product, slider: action.slider, goals };
        }),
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
