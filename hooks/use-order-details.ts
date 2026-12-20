"use client";

import { useEffect, useState } from "react";
import {
  ExpandedOrderRecord,
  NormalizedOrder,
  normalizeOrder,
} from "@/lib/orders";
import { getUserResoleOrdersByID } from "@/services/resole-order.service";

export function useOrderDetails(orderId?: string) {
  const [order, setOrder] = useState<NormalizedOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    const loadOrder = async () => {
      setIsLoading(true);
      const res = await getUserResoleOrdersByID(orderId);
      if (cancelled) return;

      if (res.success) {
        setOrder(normalizeOrder(res.data as ExpandedOrderRecord));
      } else {
        setOrder(null);
      }
      setIsLoading(false);
    };

    void loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return { order, isLoading };
}
