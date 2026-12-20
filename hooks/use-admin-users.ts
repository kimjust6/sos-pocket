"use client";

import { useEffect, useState } from "react";
import { UsersResponse } from "@/pocketbase-types";
import { getAllUsers } from "@/services/auth.service";

export function useAdminUsers(isStaff: boolean, authLoading: boolean) {
  const [users, setUsers] = useState<UsersResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const load = async () => {
      if (isStaff) {
        const res = await getAllUsers(1, 50);
        if (!cancelled && res.success) {
          setUsers(res.data.items);
        }
      }
      if (!cancelled) setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isStaff]);

  return { users, loading };
}
