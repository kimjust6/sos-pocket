import { describe, expect, it } from "vitest";
import {
  CANADIAN_POSTAL_REGEX,
  cn,
  formatPostalCodeInput,
  formatShortDate,
  getErrorMessage,
  getSafeCallbackUrl,
  isStaffRole,
  normalizePostalCode,
  resolveManufacturer,
} from "@/lib/utils";

describe("lib/utils", () => {
  describe("cn", () => {
    it("merges conditional classes and resolves tailwind conflicts", () => {
      expect(cn("px-2 py-1", false && "hidden", "px-4")).toBe("py-1 px-4");
    });
  });

  describe("CANADIAN_POSTAL_REGEX", () => {
    it("matches valid Canadian postal codes with or without space/hyphen", () => {
      expect(CANADIAN_POSTAL_REGEX.test("M5V 2H1")).toBe(true);
      expect(CANADIAN_POSTAL_REGEX.test("m5v2h1")).toBe(true);
      expect(CANADIAN_POSTAL_REGEX.test("L5B-1C3")).toBe(true);
    });

    it("rejects invalid postal codes", () => {
      expect(CANADIAN_POSTAL_REGEX.test("12345")).toBe(false);
      expect(CANADIAN_POSTAL_REGEX.test("D5V 2H1")).toBe(false); // D not allowed first
      expect(CANADIAN_POSTAL_REGEX.test("M5V2H")).toBe(false);
    });
  });

  describe("normalizePostalCode", () => {
    it("removes whitespace and uppercases", () => {
      expect(normalizePostalCode(" m5v  2h1 ")).toBe("M5V2H1");
    });
  });

  describe("formatPostalCodeInput", () => {
    it("formats alphanumeric input into XXX XXX and truncates to 6 chars", () => {
      expect(formatPostalCodeInput("m5v-2h199")).toBe("M5V 2H1");
      expect(formatPostalCodeInput("m5v")).toBe("M5V");
      expect(formatPostalCodeInput("m5")).toBe("M5");
    });
  });

  describe("getErrorMessage", () => {
    it("extracts message from Error instances", () => {
      expect(getErrorMessage(new Error("Boom"), "Fallback")).toBe("Boom");
    });

    it("returns fallback for non-Error values", () => {
      expect(getErrorMessage("string error", "Fallback")).toBe("Fallback");
      expect(getErrorMessage(null, "Fallback")).toBe("Fallback");
      expect(getErrorMessage({ message: "obj" }, "Fallback")).toBe("Fallback");
    });
  });

  describe("isStaffRole", () => {
    it("returns true for admin and employee", () => {
      expect(isStaffRole("admin")).toBe(true);
      expect(isStaffRole("employee")).toBe(true);
    });

    it("returns false for customer or missing roles", () => {
      expect(isStaffRole("user")).toBe(false);
      expect(isStaffRole(null)).toBe(false);
      expect(isStaffRole(undefined)).toBe(false);
      expect(isStaffRole("ADMIN")).toBe(false);
    });
  });

  describe("resolveManufacturer", () => {
    it("returns trimmed custom manufacturer when 'Other' is selected", () => {
      expect(resolveManufacturer("Other", "  Mad Rock  ", "Custom")).toBe(
        "Mad Rock"
      );
    });

    it("returns fallback when 'Other' has empty custom input", () => {
      expect(resolveManufacturer("Other", "   ", "Custom")).toBe("Custom");
      expect(resolveManufacturer("Other", undefined, "Custom")).toBe("Custom");
    });

    it("returns selected manufacturer or fallback when missing", () => {
      expect(resolveManufacturer("La Sportiva", "Ignored", "Custom")).toBe(
        "La Sportiva"
      );
      expect(resolveManufacturer("", "", "Custom")).toBe("Custom");
    });
  });

  describe("getSafeCallbackUrl", () => {
    it("allows safe relative paths", () => {
      expect(getSafeCallbackUrl("/orders")).toBe("/orders");
      expect(getSafeCallbackUrl("/orders/123?tab=active")).toBe(
        "/orders/123?tab=active"
      );
    });

    it("rejects protocol-relative, backslash, external, or missing URLs", () => {
      expect(getSafeCallbackUrl("//evil.com")).toBe("/account");
      expect(getSafeCallbackUrl("/\\evil.com")).toBe("/account");
      expect(getSafeCallbackUrl("https://evil.com")).toBe("/account");
      expect(getSafeCallbackUrl(null, "/home")).toBe("/home");
      expect(getSafeCallbackUrl(undefined)).toBe("/account");
    });
  });

  describe("formatShortDate", () => {
    it("formats valid ISO dates and returns fallback for empty or invalid values", () => {
      expect(formatShortDate("2026-12-10T12:00:00Z")).toBe(
        new Date("2026-12-10T12:00:00Z").toLocaleDateString()
      );
      expect(formatShortDate(null)).toBe("—");
      expect(formatShortDate("")).toBe("—");
      expect(formatShortDate("not-a-date", "N/A")).toBe("N/A");
    });
  });
});
