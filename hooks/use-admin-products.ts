"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ResoleItemsResponse,
  ResoleItemsStatusOptions,
} from "@/pocketbase-types";
import {
  getAllResoleShoes,
  updateResoleShoeById,
} from "@/services/resole-order.service";

export function useAdminProducts(isStaff: boolean, authLoading: boolean) {
  const [shoes, setShoes] = useState<ResoleItemsResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const load = async () => {
      if (isStaff) {
        const res = await getAllResoleShoes(1, 50);
        if (!cancelled && res.success) {
          setShoes(res.data.items);
        }
      }
      if (!cancelled) setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isStaff]);

  const updateShoeStatus = useCallback(
    async (shoeId: string, status: ResoleItemsStatusOptions) => {
      const res = await updateResoleShoeById(shoeId, { status });
      if (res.success) {
        setShoes((prev) =>
          prev.map((s) => (s.id === shoeId ? { ...s, status } : s))
        );
      }
      return res;
    },
    []
  );

  return { shoes, loading, updateShoeStatus };
}
