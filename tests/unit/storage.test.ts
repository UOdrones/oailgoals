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
