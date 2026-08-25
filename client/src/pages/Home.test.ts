import { describe, expect, it } from "vitest";
import { controlTowerNav } from "./Home";

describe("Control Tower frontend navigation", () => {
  it("exposes all primary operating views", () => {
    expect(controlTowerNav.map((item) => item.id)).toEqual([
      "dashboard",
      "explorer",
      "exceptions",
      "rootcause",
      "controls",
      "pilot",
      "business",
      "methodology",
      "assistant",
    ]);
  });

  it("keeps labels action-oriented and non-placeholder", () => {
    expect(controlTowerNav.every((item) => item.label.length > 5)).toBe(true);
    expect(controlTowerNav.some((item) => item.label.includes("Page"))).toBe(false);
  });
});
