import { describe, expect, it } from "vitest";
import {
  adminSidebarItems,
  getSidebarItemsForRole,
  guestSidebarItems,
  userSidebarItems,
} from "@/components/layout/sidebar-config";

describe("components/layout/sidebar-config", () => {
  it("returns admin items for staff regardless of auth flag", () => {
    expect(getSidebarItemsForRole(true, true)).toBe(adminSidebarItems);
    expect(getSidebarItemsForRole(true, false)).toBe(adminSidebarItems);
  });

  it("returns user items for authenticated non-staff", () => {
    expect(getSidebarItemsForRole(false, true)).toBe(userSidebarItems);
  });

  it("returns guest items for unauthenticated non-staff", () => {
    expect(getSidebarItemsForRole(false, false)).toBe(guestSidebarItems);
  });
});
