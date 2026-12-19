"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UsersResponse } from "@/pocketbase-types";
import {
  getCurrentUser,
  isStaffUser,
  logout,
  onAuthStateChange,
} from "@/services/pocketbase.service";

export function useAuth() {
  const [user, setUser] = useState<UsersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUser(getCurrentUser());
    setIsLoading(false);

    return onAuthStateChange((_token, record) => {
      setUser(record);
    });
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    isStaff: isStaffUser(user),
    isLoading,
  };
}

export function useSignOut(redirectTo = "/") {
  const router = useRouter();
  return useCallback(() => {
    logout();
    router.push(redirectTo);
    router.refresh();
  }, [router, redirectTo]);
}
