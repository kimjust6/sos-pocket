import { describe, expect, it } from "vitest";
import { getServicePrice, resoleServices } from "@/lib/pricing";

describe("lib/pricing", () => {
  it("exposes service definitions with positive prices and metadata", () => {
    expect(resoleServices.length).toBeGreaterThanOrEqual(2);
    for (const service of resoleServices) {
      expect(service.name.length).toBeGreaterThan(0);
      expect(service.price).toBeGreaterThan(0);
      expect(service.tagline.length).toBeGreaterThan(0);
      expect(service.description.length).toBeGreaterThan(0);
    }
  });

  it("returns exact price for known services", () => {
    expect(getServicePrice("Half Resole")).toBe(45);
    expect(getServicePrice("Resole + Rand Repair")).toBe(70);
  });

  it("falls back to default price (45) for unknown services", () => {
    expect(getServicePrice("Unknown Service")).toBe(45);
    expect(getServicePrice("")).toBe(45);
  });
});
