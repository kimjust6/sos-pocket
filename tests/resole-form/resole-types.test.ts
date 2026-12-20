import { describe, expect, it } from "vitest";
import {
  formatShoeDisplay,
  formatShoeSize,
  parseStoredSize,
  resoleWizardSchema,
  shoeItemSchema,
} from "@/app/(sidebarLayout)/resole-form/_components/resole-types";

describe("resole-form/resole-types", () => {
  describe("formatShoeSize & parseStoredSize", () => {
    it("formats sizes with units without duplicating existing units", () => {
      expect(formatShoeSize("41.5", "EU")).toBe("41.5 EU");
      expect(formatShoeSize("8.5 US", "EU")).toBe("8.5 US");
      expect(formatShoeSize("  ", "EU")).toBe("");
    });

    it("parses stored size strings back into value and unit", () => {
      expect(parseStoredSize("8.5 US")).toEqual({
        size: "8.5",
        sizeUnit: "US",
      });
      expect(parseStoredSize("41.5 eu")).toEqual({
        size: "41.5",
        sizeUnit: "EU",
      });
      expect(parseStoredSize("40")).toEqual({ size: "40", sizeUnit: "EU" });
    });
  });

  describe("formatShoeDisplay", () => {
    it("computes display title, price, and sizeText uniformly", () => {
      const display = formatShoeDisplay({
        manufacturer: "Other",
        otherManufacturer: "So iLL",
        model: "Street",
        size: "9",
        sizeUnit: "US",
        serviceType: "Resole + Rand Repair",
      });

      expect(display).toEqual({
        brand: "So iLL",
        price: 70,
        sizeText: "9 US",
        title: "So iLL Street",
      });
    });
  });

  describe("shoeItemSchema", () => {
    const validShoe = {
      manufacturer: "Scarpa",
      model: "Instinct VS",
      size: "41",
      sizeUnit: "EU" as const,
      serviceType: "Half Resole",
    };

    it("accepts valid shoe items", () => {
      expect(shoeItemSchema.safeParse(validShoe).success).toBe(true);
    });

    it("requires otherManufacturer when manufacturer is Other", () => {
      const res = shoeItemSchema.safeParse({
        ...validShoe,
        manufacturer: "Other",
        otherManufacturer: "   ",
      });
      expect(res.success).toBe(false);
    });

    it("rejects non-numeric or non-positive sizes", () => {
      expect(
        shoeItemSchema.safeParse({ ...validShoe, size: "abc" }).success
      ).toBe(false);
      expect(
        shoeItemSchema.safeParse({ ...validShoe, size: "0" }).success
      ).toBe(false);
    });
  });

  describe("resoleWizardSchema", () => {
    const basePayload = {
      shoes: [
        {
          manufacturer: "La Sportiva",
          model: "Theory",
          size: "40",
          sizeUnit: "EU" as const,
          serviceType: "Half Resole",
        },
      ],
      fName: "Alex",
      lName: "Honnold",
      email: "alex@example.com",
      phone: "4165550199",
    };

    it("allows Pickup without shipping address fields", () => {
      const res = resoleWizardSchema.safeParse({
        ...basePayload,
        deliveryType: "Pickup",
      });
      expect(res.success).toBe(true);
    });

    it("requires valid Canadian address fields for Shipping", () => {
      const missingAddress = resoleWizardSchema.safeParse({
        ...basePayload,
        deliveryType: "Shipping",
      });
      expect(missingAddress.success).toBe(false);

      const validShipping = resoleWizardSchema.safeParse({
        ...basePayload,
        deliveryType: "Shipping",
        address: "123 Rock Ave",
        city: "Toronto",
        province: "ON",
        postal: "M5V 2H1",
      });
      expect(validShipping.success).toBe(true);
    });
  });
});
