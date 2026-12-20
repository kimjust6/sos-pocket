"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminOrderRow,
  ExpandedOrderRecord,
  filterAdminOrders,
  toAdminOrderRow,
} from "@/lib/orders";
import {
  getAllResoleOrders,
  updateResoleOrderById,
} from "@/services/resole-order.service";

export function useAdminOrders(initialData?: {
  orders: AdminOrderRow[];
  totalItems: number;
}) {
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

      const processed = ordersData.map(toAdminOrderRow);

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
    fetchOrders(page);
  }, [page, fetchOrders, initialData]);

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

  const filteredOrders = useMemo(
    () => filterAdminOrders(orders, statusFilter, search),
    [orders, statusFilter, search]
  );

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
