"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ExpandedOrderRecord,
  NormalizedOrder,
  normalizeOrder,
} from "@/lib/orders";
import { getUserOrders } from "@/services/resole-order.service";

export type OrderTabFilter = "all" | "active" | "cancelled";
export type OrderTimeFilter = "all" | "30d" | "90d" | "365d";

const TIME_FILTER_DAYS: Record<Exclude<OrderTimeFilter, "all">, number> = {
  "30d": 30,
  "90d": 90,
  "365d": 365,
};

export function useUserOrders(userId?: string, authLoading = false) {
  const [orders, setOrders] = useState<NormalizedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<OrderTimeFilter>("all");
  const [activeTab, setActiveTab] = useState<OrderTabFilter>("all");

  const fetchOrders = useCallback(async (uid?: string) => {
    if (!uid) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await getUserOrders(uid);
      const ordersData = (
        response.success ? response.data.items : []
      ) as ExpandedOrderRecord[];
      setOrders(ordersData.map(normalizeOrder));
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchOrders(userId);
    }
  }, [authLoading, userId, fetchOrders]);

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((order) => {
      const status = (order.statusLabel || "").toLowerCase();
      if (activeTab === "cancelled" && !status.includes("cancel")) return false;
      if (activeTab === "active" && status.includes("cancel")) return false;

      if (timeFilter !== "all" && order.created) {
        const maxDays = TIME_FILTER_DAYS[timeFilter];
        const daysAgo = (now - new Date(order.created).getTime()) / 86400000;
        if (daysAgo > maxDays) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = order.id?.toLowerCase().includes(q);
        const matchesShoes = order.shoesList.some(
          (s) =>
            s.manufacturer?.toLowerCase().includes(q) ||
            s.model?.toLowerCase().includes(q) ||
            (s.service_type || "").toLowerCase().includes(q)
        );
        if (!matchesId && !matchesShoes) return false;
      }

      return true;
    });
  }, [orders, activeTab, timeFilter, searchQuery]);

  return {
    orders,
    filteredOrders,
    loading,
    searchQuery,
    setSearchQuery,
    timeFilter,
    setTimeFilter,
    activeTab,
    setActiveTab,
  };
}
