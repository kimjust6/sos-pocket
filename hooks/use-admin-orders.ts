"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminOrderRow } from "@/app/(sidebarLayout)/admin/dashboard/_components/OrderDetailDialog";
import { ExpandedOrderRecord, normalizeOrder } from "@/lib/orders";
import {
  getAllResoleOrders,
  updateResoleOrderById,
} from "@/services/resole-order.service";

export function useAdminOrders(
  isAdmin: boolean,
  authLoading: boolean,
  initialData?: { orders: AdminOrderRow[]; totalItems: number }
) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(
    initialData?.orders ?? []
  );
  const [totalItems, setTotalItems] = useState(initialData?.totalItems ?? 0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async (pageNum: number) => {
    setLoading(true);
    try {
      const response = await getAllResoleOrders(pageNum, 20);
      const ordersData = (
        response.success ? response.data.items : []
      ) as ExpandedOrderRecord[];
      setTotalItems(response.success ? response.data.totalItems : 0);

      const processed: AdminOrderRow[] = ordersData.map((raw) => {
        const order = normalizeOrder(raw);
        return {
          ...order,
          customerName:
            `${order.first_name} ${order.last_name}`.trim() || "Guest",
          customerEmail: order.email || "—",
          customerPhone: order.phone || "—",
        };
      });

      setOrders((prev) => {
        if (pageNum === 1) return processed;
        const existingIds = new Set(prev.map((o) => o.id));
        return [...prev, ...processed.filter((o) => !existingIds.has(o.id))];
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialData && page === 1) return;
    if (!authLoading && isAdmin) {
      fetchOrders(page);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, page, fetchOrders, initialData]);

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: string) => {
      setUpdatingId(orderId);
      const res = await updateResoleOrderById(orderId, {
        order_status: newStatus,
      });
      setUpdatingId(null);

      if (res.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, order_status: newStatus, statusLabel: newStatus }
              : o
          )
        );
      }

      return res;
    },
    []
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.statusLabel !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          o.id?.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.customerEmail?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const activeCount = useMemo(
    () =>
      orders.filter((o) => !["Completed", "Cancelled"].includes(o.statusLabel))
        .length,
    [orders]
  );

  const completedCount = useMemo(
    () =>
      orders.filter(
        (o) => o.statusLabel === "Completed" || o.statusLabel === "Shipped"
      ).length,
    [orders]
  );

  return {
    orders,
    filteredOrders,
    totalItems,
    page,
    setPage,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    updatingId,
    updateOrderStatus,
    activeCount,
    completedCount,
  };
}
