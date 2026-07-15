import { describe, expect, it } from "vitest";
import { DEFAULT_STATE } from "@/lib/planner/defaults";
import { loadPlannerState, savePlannerState, STORAGE_KEY } from "@/lib/planner/storage";

function readableStorage(value: string | null): Pick<Storage, "getItem"> {
  return { getItem: () => value };
}

describe("planner storage", () => {
  it("loads a supported planner state", () => {
    const savedState = structuredClone(DEFAULT_STATE);
    savedState.selectedHorizon = 12;

    expect(loadPlannerState(readableStorage(JSON.stringify(savedState)))).toEqual(savedState);
  });

  it("returns a fresh default state when no saved state exists", () => {
    const loadedState = loadPlannerState(readableStorage(null));

    expect(loadedState).toEqual(DEFAULT_STATE);
    expect(loadedState).not.toBe(DEFAULT_STATE);
    expect(loadedState.products).not.toBe(DEFAULT_STATE.products);
  });

  it("returns the default state for malformed JSON", () => {
    const storageWithMalformedJson = readableStorage('{"version":1,"products":');

    expect(loadPlannerState(storageWithMalformedJson)).toEqual(DEFAULT_STATE);
  });

  it("returns the default state for an unsupported version", () => {
    const storageWithUnsupportedVersion = readableStorage(
      JSON.stringify({ ...DEFAULT_STATE, version: 2 }),
    );

    expect(loadPlannerState(storageWithUnsupportedVersion)).toEqual(DEFAULT_STATE);
  });

  it("returns the default state when the saved product shape is unsupported", () => {
    const storageWithMissingProducts = readableStorage(
      JSON.stringify({ ...DEFAULT_STATE, products: DEFAULT_STATE.products.slice(0, 2) }),
    );

    expect(loadPlannerState(storageWithMissingProducts)).toEqual(DEFAULT_STATE);
  });

  it("returns the default state for three otherwise-valid products with a duplicate known ID", () => {
    const productsWithDuplicateKnownId = structuredClone(DEFAULT_STATE.products);
    productsWithDuplicateKnownId[2].id = "operra";
    const storageWithDuplicateProductIds = readableStorage(
      JSON.stringify({ ...DEFAULT_STATE, products: productsWithDuplicateKnownId }),
    );

    expect(loadPlannerState(storageWithDuplicateProductIds)).toEqual(DEFAULT_STATE);
  });

  it("returns the default state for three products with duplicate and unknown IDs", () => {
    const productsWithInvalidIds = DEFAULT_STATE.products.map((product, index) => ({
      ...product,
      id: index < 2 ? "operra" : "unknown-product",
    }));
    const storageWithInvalidProductIds = readableStorage(
      JSON.stringify({ ...DEFAULT_STATE, products: productsWithInvalidIds }),
    );

    expect(loadPlannerState(storageWithInvalidProductIds)).toEqual(DEFAULT_STATE);
  });

  it.each([
    ["monthly price", (state: typeof DEFAULT_STATE) => { state.products[0].monthlyPrice = -0.01; }],
    ["one-time fee", (state: typeof DEFAULT_STATE) => { state.products[0].oneTimeFee = -0.01; }],
    ["unit target", (state: typeof DEFAULT_STATE) => { state.products[0].goals[3].units = -0.01; }],
    ["manual MRR", (state: typeof DEFAULT_STATE) => { state.products[0].goals[3].manualMrr = -0.01; }],
    ["slider minimum", (state: typeof DEFAULT_STATE) => { state.products[0].slider.min = -0.01; }],
    ["slider maximum", (state: typeof DEFAULT_STATE) => { state.products[0].slider.max = -0.01; }],
    ["slider step", (state: typeof DEFAULT_STATE) => { state.products[0].slider.step = -0.01; }],
  ])("returns the default state for a negative %s", (_label, mutate) => {
    const savedState = structuredClone(DEFAULT_STATE);
    mutate(savedState);

    expect(loadPlannerState(readableStorage(JSON.stringify(savedState)))).toEqual(DEFAULT_STATE);
  });

  it("returns the default state when a product is missing required fields and goals", () => {
    const incompleteProduct = structuredClone(
      DEFAULT_STATE.products[0],
    ) as unknown as Record<string, unknown>;
    delete incompleteProduct.name;
    delete (incompleteProduct.goals as Record<string, unknown>)["24"];
    const storageWithIncompleteProduct = readableStorage(
      JSON.stringify({
        ...DEFAULT_STATE,
        products: [incompleteProduct, ...DEFAULT_STATE.products.slice(1)],
      }),
    );

    expect(loadPlannerState(storageWithIncompleteProduct)).toEqual(DEFAULT_STATE);
  });

  it("returns the default state when storage access throws", () => {
    const unavailableStorage: Pick<Storage, "getItem"> = {
      getItem: () => {
        throw new DOMException("Storage is unavailable");
      },
    };

    expect(loadPlannerState(unavailableStorage)).toEqual(DEFAULT_STATE);
  });

  it("saves the versioned planner state under the planner storage key", () => {
    const writes: Array<[string, string]> = [];
    const writableStorage: Pick<Storage, "setItem"> = {
      setItem: (key, value) => writes.push([key, value]),
    };

    savePlannerState(writableStorage, DEFAULT_STATE);

    expect(STORAGE_KEY).toBe("oailgoals:planner:v1");
    expect(writes).toEqual([[STORAGE_KEY, JSON.stringify(DEFAULT_STATE)]]);
  });
});
