import { describe, expect, it } from "vitest";
import { getAuthErrorMessage } from "./auth";

describe("getAuthErrorMessage", () => {
  it("returns null when the user cancels or closes the popup", () => {
    expect(getAuthErrorMessage({ code: "auth/popup-closed-by-user" })).toBeNull();
    expect(getAuthErrorMessage({ code: "auth/cancelled-popup-request" })).toBeNull();
  });

  it("returns helpful messages for common Firebase Auth errors", () => {
    expect(getAuthErrorMessage({ code: "auth/popup-blocked" })).toContain("blocked");
    expect(getAuthErrorMessage({ code: "auth/network-request-failed" })).toContain("Network");
    expect(getAuthErrorMessage({ code: "auth/unauthorized-domain" })).toContain("authorized");
    expect(getAuthErrorMessage({ code: "auth/too-many-requests" })).toContain("Too many");
  });

  it("returns a safe fallback message for unknown errors", () => {
    expect(getAuthErrorMessage({ code: "auth/unknown" })).toContain("try again");
    expect(getAuthErrorMessage(new Error("boom"))).toContain("try again");
    expect(getAuthErrorMessage(null)).toContain("try again");
  });
});
