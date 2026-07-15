import { describe, expect, it } from "vitest";
import { DEFAULT_STATE } from "@/lib/planner/defaults";
import { plannerReducer } from "@/lib/planner/reducer";

describe("plannerReducer", () => {
  it("sets the selected horizon without mutating the current state", () => {
    const state = structuredClone(DEFAULT_STATE);

    const nextState = plannerReducer(state, { type: "set-horizon", horizon: 12 });

    expect(nextState.selectedHorizon).toBe(12);
    expect(state.selectedHorizon).toBe(3);
    expect(nextState).not.toBe(state);
  });

  it("updates the matching product without mutating products", () => {
    const state = structuredClone(DEFAULT_STATE);

    const nextState = plannerReducer(state, {
      type: "update-product",
      productId: "operra",
      patch: { monthlyPrice: 2500 },
    });

    expect(nextState.products[1].monthlyPrice).toBe(2500);
    expect(state.products[1].monthlyPrice).toBe(0);
    expect(nextState.products).not.toBe(state.products);
    expect(nextState.products[1]).not.toBe(state.products[1]);
    expect(nextState.products[0]).toBe(state.products[0]);
  });

  it("updates the matching product goal without mutating nested goals", () => {
    const state = structuredClone(DEFAULT_STATE);

    const nextState = plannerReducer(state, {
      type: "update-goal",
      productId: "fieldsafe",
      horizon: 24,
      patch: { units: 3000 },
    });

    expect(nextState.products[2].goals[24].units).toBe(3000);
    expect(state.products[2].goals[24].units).toBe(0);
    expect(nextState.products[2].goals).not.toBe(state.products[2].goals);
    expect(nextState.products[2].goals[24]).not.toBe(state.products[2].goals[24]);
    expect(nextState.products[2].goals[12]).toBe(state.products[2].goals[12]);
  });

  it("updates slider configuration and normalizes every horizon atomically", () => {
    const state = structuredClone(DEFAULT_STATE);
    state.products[1].goals[3].units = 24;
    state.products[1].goals[6].units = 49;
    state.products[1].goals[12].units = 5;
    state.products[1].goals[24].units = 100;

    const nextState = plannerReducer(state, {
      type: "update-slider",
      productId: "operra",
      slider: { min: 0, max: 25, step: 10 },
    });

    expect(nextState.products[1].slider).toEqual({ min: 0, max: 25, step: 10 });
    expect(nextState.products[1].goals[3].units).toBe(20);
    expect(nextState.products[1].goals[6].units).toBe(20);
    expect(nextState.products[1].goals[12].units).toBe(10);
    expect(nextState.products[1].goals[24].units).toBe(20);
    expect(state.products[1].slider).toEqual(DEFAULT_STATE.products[1].slider);
  });

  it("updates a company milestone without mutating nested milestones", () => {
    const state = structuredClone(DEFAULT_STATE);

    const nextState = plannerReducer(state, {
      type: "update-company-milestone",
      horizon: 6,
      patch: { status: "achieved", milestone: "Converted the first pilots." },
    });

    expect(nextState.companyMilestones[6]).toEqual({
      milestone: "Converted the first pilots.",
      status: "achieved",
    });
    expect(state.companyMilestones[6]).toEqual(DEFAULT_STATE.companyMilestones[6]);
    expect(nextState.companyMilestones).not.toBe(state.companyMilestones);
    expect(nextState.companyMilestones[6]).not.toBe(state.companyMilestones[6]);
    expect(nextState.companyMilestones[3]).toBe(state.companyMilestones[3]);
  });

  it("hydrates from a supplied planner state", () => {
    const hydratedState = structuredClone(DEFAULT_STATE);
    hydratedState.selectedHorizon = 24;

    expect(plannerReducer(DEFAULT_STATE, { type: "hydrate", state: hydratedState })).toBe(hydratedState);
  });

  it("resets to a fresh copy of the default state", () => {
    const changedState = structuredClone(DEFAULT_STATE);
    changedState.products[0].monthlyPrice = 5000;

    const resetState = plannerReducer(changedState, { type: "reset" });

    expect(resetState).toEqual(DEFAULT_STATE);
    expect(resetState).not.toBe(DEFAULT_STATE);
    expect(resetState.products).not.toBe(DEFAULT_STATE.products);
  });
});
