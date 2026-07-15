import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("application icon", () => {
  it("provides a branded App Router icon asset", () => {
    const iconPath = resolve(process.cwd(), "app/icon.svg");
    expect(existsSync(iconPath)).toBe(true);
    expect(readFileSync(iconPath, "utf8")).toContain("#0086BF");
  });
});
