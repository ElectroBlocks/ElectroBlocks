import { describe, expect, it } from "vitest";
import { isPathOnHomePage } from "./is-path-on-homepage";

describe("isPathOnHomePage (simulator workspace route check)", () => {
  it("returns true for /simulator and /simulator/", () => {
    expect(isPathOnHomePage("/simulator")).toBe(true);
    expect(isPathOnHomePage("/simulator/")).toBe(true);
  });

  it("returns true for /project/:id routes", () => {
    expect(isPathOnHomePage("/project/demo-123")).toBe(true);
  });

  it("returns false for landing home page and non-simulator routes", () => {
    expect(isPathOnHomePage("/")).toBe(false);
    expect(isPathOnHomePage("/code")).toBe(false);
    expect(isPathOnHomePage("/open")).toBe(false);
    expect(isPathOnHomePage("/projects")).toBe(false);
    expect(isPathOnHomePage("/demos")).toBe(false);
    expect(isPathOnHomePage("/arduino")).toBe(false);
    expect(isPathOnHomePage("")).toBe(false);
  });
});
