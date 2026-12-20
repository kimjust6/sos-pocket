import { describe, expect, it } from "vitest";
import {
  AdminOrderRow,
  ExpandedOrderRecord,
  filterAdminOrders,
  filterOrders,
  getOrderStatusVariant,
  getOrderTotals,
  normalizeOrder,
  toAdminOrderRow,
} from "@/lib/orders";
import {
  AddressesResponse,
  IsoAutoDateString,
  ResoleItemsResponse,
} from "@/pocketbase-types";

const isoDate = (v: string) => v as IsoAutoDateString;

function makeShoe(
  overrides: Partial<ResoleItemsResponse> = {}
): ResoleItemsResponse {
  return {
    id: "shoe_1",
    collectionId: "resole_items",
    collectionName: "resole_items" as ResoleItemsResponse["collectionName"],
    created: isoDate("2026-01-01T00:00:00Z"),
    updated: isoDate("2026-01-01T00:00:00Z"),
    manufacturer: "La Sportiva",
    model: "Solution",
    size: 41.5,
    service_type: "Half Resole",
    status: "Ordered" as ResoleItemsResponse["status"],
    ...overrides,
  } as ResoleItemsResponse;
}

function makeOrder(
  overrides: Partial<ExpandedOrderRecord> = {}
): ExpandedOrderRecord {
  return {
    id: "ord_1",
    collectionId: "orders",
    collectionName: "orders" as ExpandedOrderRecord["collectionName"],
    created: isoDate("2026-12-10T00:00:00Z"),
    updated: isoDate("2026-12-10T00:00:00Z"),
    order_status: "Order Received",
    payment_status: "Pending",
    delivery_type: "Shipping",
    subtotals: 45,
    shipping_amount: 0,
    tax: 0,
    discount: 0,
    order_notes: {
      first_name: "Alex",
      last_name: "Honnold",
      email: "alex@example.com",
      phone: "4165550199",
      street_address: "123 Rock Ave",
      city: "Toronto",
      province: "ON",
      postal_code: "M5V2H1",
    },
    ...overrides,
  } as ExpandedOrderRecord;
}

describe("lib/orders", () => {
  describe("normalizeOrder", () => {
    it("normalizes single expanded shoe and falls back to order_notes", () => {
      const shoe = makeShoe();
      const normalized = normalizeOrder(makeOrder({ expand: { shoes: shoe } }));

      expect(normalized.shoesList).toEqual([shoe]);
      expect(normalized.first_name).toBe("Alex");
      expect(normalized.last_name).toBe("Honnold");
      expect(normalized.email).toBe("alex@example.com");
      expect(normalized.country).toBe("Canada");
      expect(normalized.statusLabel).toBe("Order Received");
    });

    it("prefers expanded shipping_address over order_notes", () => {
      const shippingAddress = {
        first_name: "Tommy",
        last_name: "Caldwell",
        phone: "9055551234",
        street_line1: "456 Dawn Wall",
        city: "Mississauga",
        province: "ON",
        postal_code: "L5B1C3",
        country: "Canada",
      } as AddressesResponse;

      const normalized = normalizeOrder(
        makeOrder({
          order_status: "",
          expand: { shoes: [makeShoe()], shipping_address: shippingAddress },
        })
      );

      expect(normalized.first_name).toBe("Tommy");
      expect(normalized.street_address).toBe("456 Dawn Wall");
      expect(normalized.city).toBe("Mississauga");
      expect(normalized.statusLabel).toBe("Order Received");
    });
  });

  describe("toAdminOrderRow", () => {
    it("builds customer display fields with Guest fallback", () => {
      const row = toAdminOrderRow(makeOrder());
      expect(row.customerName).toBe("Alex Honnold");
      expect(row.customerEmail).toBe("alex@example.com");

      const guestRow = toAdminOrderRow(makeOrder({ order_notes: {} }));
      expect(guestRow.customerName).toBe("Guest");
      expect(guestRow.customerEmail).toBe("—");
      expect(guestRow.customerPhone).toBe("—");
    });
  });

  describe("getOrderTotals", () => {
    it("computes subtotal, adjustments, and clamps total at zero", () => {
      expect(
        getOrderTotals({
          subtotals: 90,
          shipping_amount: 15,
          tax: 13.65,
          discount: 10,
        })
      ).toEqual({
        subtotal: 90,
        shipping: 15,
        tax: 13.65,
        discount: 10,
        total: 108.65,
        hasAdjustments: true,
      });

      expect(getOrderTotals({ subtotals: 20, discount: 50 }).total).toBe(0);
      expect(getOrderTotals({ subtotals: 45 }).hasAdjustments).toBe(false);
    });
  });

  describe("getOrderStatusVariant", () => {
    it("maps known statuses case-insensitively and defaults to secondary", () => {
      expect(getOrderStatusVariant("Cancelled")).toBe("destructive");
      expect(getOrderStatusVariant("  completed ")).toBe("default");
      expect(getOrderStatusVariant("In Progress")).toBe("secondary");
      expect(getOrderStatusVariant("Unknown")).toBe("secondary");
    });
  });

  describe("filterOrders", () => {
    const now = new Date("2026-12-20T00:00:00Z").getTime();
    const recentActive = normalizeOrder(
      makeOrder({
        id: "ord_recent",
        created: isoDate("2026-12-10T00:00:00Z"),
        order_status: "In Progress",
        expand: {
          shoes: [makeShoe({ manufacturer: "Scarpa", model: "Drago" })],
        },
      })
    );
    const oldCancelled = normalizeOrder(
      makeOrder({
        id: "ord_old",
        created: isoDate("2025-01-01T00:00:00Z"),
        order_status: "Cancelled",
        expand: {
          shoes: [makeShoe({ manufacturer: "Evolv", model: "Zenist" })],
        },
      })
    );
    const orders = [recentActive, oldCancelled];

    it("filters by tab", () => {
      expect(
        filterOrders(orders, {
          tab: "active",
          timeFilter: "all",
          searchQuery: "",
          now,
        })
      ).toEqual([recentActive]);
      expect(
        filterOrders(orders, {
          tab: "cancelled",
          timeFilter: "all",
          searchQuery: "",
          now,
        })
      ).toEqual([oldCancelled]);
    });

    it("filters by time window", () => {
      expect(
        filterOrders(orders, {
          tab: "all",
          timeFilter: "30d",
          searchQuery: "",
          now,
        })
      ).toEqual([recentActive]);
    });

    it("filters by order ID or shoe metadata", () => {
      expect(
        filterOrders(orders, {
          tab: "all",
          timeFilter: "all",
          searchQuery: "drago",
          now,
        })
      ).toEqual([recentActive]);
      expect(
        filterOrders(orders, {
          tab: "all",
          timeFilter: "all",
          searchQuery: "ord_old",
          now,
        })
      ).toEqual([oldCancelled]);
    });
  });

  describe("filterAdminOrders", () => {
    const rows: AdminOrderRow[] = [
      toAdminOrderRow(
        makeOrder({ id: "ord_a", order_status: "Order Received" })
      ),
      toAdminOrderRow(
        makeOrder({
          id: "ord_b",
          order_status: "Completed",
          order_notes: {
            first_name: "Janja",
            last_name: "Garnbret",
            email: "janja@climb.si",
          },
        })
      ),
    ];

    it("filters by status and search query", () => {
      expect(filterAdminOrders(rows, "Completed", "")).toHaveLength(1);
      expect(filterAdminOrders(rows, "all", "janja")).toHaveLength(1);
      expect(filterAdminOrders(rows, "all", "ord_a")).toHaveLength(1);
    });
  });
});
