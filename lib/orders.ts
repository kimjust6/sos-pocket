import { DEFAULT_COUNTRY } from "@/lib/constants";
import {
  AddressesResponse,
  OrdersResponse,
  ResoleItemsResponse,
} from "@/pocketbase-types";

interface OrderNotes {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  street_address?: string;
  apartment?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  country?: string;
}

export interface ExpandedOrderRecord extends OrdersResponse<OrderNotes> {
  shoes?: string[];
  expand?: {
    shoes?: ResoleItemsResponse | ResoleItemsResponse[];
    shipping_address?: AddressesResponse;
  };
}

export interface NormalizedOrder extends ExpandedOrderRecord {
  statusLabel: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  street_address: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
  shoesList: ResoleItemsResponse[];
}

export interface AdminOrderRow extends NormalizedOrder {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export function normalizeOrder(order: ExpandedOrderRecord): NormalizedOrder {
  const expandedShoes = order.expand?.shoes;
  const shoesList = expandedShoes
    ? Array.isArray(expandedShoes)
      ? expandedShoes
      : [expandedShoes]
    : [];

  const shipping = order.expand?.shipping_address;
  const notes = (order.order_notes || {}) as OrderNotes;

  return {
    ...order,
    statusLabel: order.order_status || "Order Received",
    first_name: shipping?.first_name || notes.first_name || "",
    last_name: shipping?.last_name || notes.last_name || "",
    email: notes.email || "",
    phone: shipping?.phone || notes.phone || "",
    street_address: shipping?.street_line1 || notes.street_address || "",
    city: shipping?.city || notes.city || "",
    province: shipping?.province || notes.province || "",
    postal_code: shipping?.postal_code || notes.postal_code || "",
    country: shipping?.country || notes.country || DEFAULT_COUNTRY,
    shoesList,
  };
}

export function toAdminOrderRow(raw: ExpandedOrderRecord): AdminOrderRow {
  const order = normalizeOrder(raw);
  return {
    ...order,
    customerName: `${order.first_name} ${order.last_name}`.trim() || "Guest",
    customerEmail: order.email || "—",
    customerPhone: order.phone || "—",
  };
}

export function getOrderTotals(order: {
  subtotals?: number;
  shipping_amount?: number;
  tax?: number;
  discount?: number;
}) {
  const subtotal = Number(order.subtotals || 0);
  const shipping = Number(order.shipping_amount || 0);
  const tax = Number(order.tax || 0);
  const discount = Number(order.discount || 0);
  const total = Math.max(0, subtotal + shipping + tax - discount);
  const hasAdjustments = shipping > 0 || tax > 0 || discount > 0;
  return { subtotal, shipping, tax, discount, total, hasAdjustments };
}

type OrderStatusVariant = "default" | "secondary" | "destructive" | "outline";

const ORDER_STATUS_VARIANTS: Record<string, OrderStatusVariant> = {
  cancelled: "destructive",
  completed: "default",
  shipped: "default",
  "ready for pickup": "default",
  "in progress": "secondary",
  "order received": "secondary",
};

export function getOrderStatusVariant(status?: string): OrderStatusVariant {
  const normalized = (status || "").trim().toLowerCase();
  return ORDER_STATUS_VARIANTS[normalized] ?? "secondary";
}

export type OrderTabFilter = "all" | "active" | "cancelled";
export type OrderTimeFilter = "all" | "30d" | "90d" | "365d";

const TIME_FILTER_DAYS: Record<Exclude<OrderTimeFilter, "all">, number> = {
  "30d": 30,
  "90d": 90,
  "365d": 365,
};

export interface OrderFilterCriteria {
  tab: OrderTabFilter;
  timeFilter: OrderTimeFilter;
  searchQuery: string;
  now?: number;
}

export function filterOrders(
  orders: NormalizedOrder[],
  { tab, timeFilter, searchQuery, now = Date.now() }: OrderFilterCriteria
): NormalizedOrder[] {
  const trimmedQuery = searchQuery.trim().toLowerCase();

  return orders.filter((order) => {
    const status = (order.statusLabel || "").toLowerCase();
    if (tab === "cancelled" && !status.includes("cancel")) return false;
    if (tab === "active" && status.includes("cancel")) return false;

    if (timeFilter !== "all" && order.created) {
      const maxDays = TIME_FILTER_DAYS[timeFilter];
      const daysAgo = (now - new Date(order.created).getTime()) / 86400000;
      if (daysAgo > maxDays) return false;
    }

    if (trimmedQuery) {
      const matchesId = order.id?.toLowerCase().includes(trimmedQuery);
      const matchesShoes = order.shoesList.some(
        (s) =>
          s.manufacturer?.toLowerCase().includes(trimmedQuery) ||
          s.model?.toLowerCase().includes(trimmedQuery) ||
          (s.service_type || "").toLowerCase().includes(trimmedQuery)
      );
      if (!matchesId && !matchesShoes) return false;
    }

    return true;
  });
}

export function filterAdminOrders(
  orders: AdminOrderRow[],
  statusFilter: string,
  search: string
): AdminOrderRow[] {
  const q = search.trim().toLowerCase();
  return orders.filter((o) => {
    if (statusFilter !== "all" && o.statusLabel !== statusFilter) {
      return false;
    }
    if (q) {
      const matches =
        o.id?.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });
}
