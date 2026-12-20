"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { UsersResponse } from "@/pocketbase-types";
import {
  getCurrentUser,
  isStaffUser,
  logout,
  onAuthStateChange,
} from "@/services/auth.service";

function subscribeAuth(onStoreChange: () => void) {
  return onAuthStateChange(() => {
    onStoreChange();
  });
}

function getServerSnapshot(): UsersResponse | null {
  return null;
}

export function useAuth() {
  const user = useSyncExternalStore(
    subscribeAuth,
    getCurrentUser,
    getServerSnapshot
  );
  const isLoading = useSyncExternalStore(
    subscribeAuth,
    () => false,
    () => true
  );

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
