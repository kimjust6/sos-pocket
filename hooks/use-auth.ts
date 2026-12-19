"use client";

import { useEffect, useState } from "react";
import { UsersResponse } from "@/pocketbase-types";
import {
  getCurrentUser,
  isStaffUser,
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
