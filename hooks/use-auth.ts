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

let cachedJson: string | undefined;
let cachedUser: UsersResponse | null = null;

function getClientSnapshot(): UsersResponse | null {
  const current = getCurrentUser();
  const nextJson = current ? JSON.stringify(current) : "";
  if (nextJson !== cachedJson) {
    cachedJson = nextJson;
    cachedUser = current;
  }
  return cachedUser;
}

function getServerSnapshot(): UsersResponse | null {
  return null;
}

function subscribeAuth(onStoreChange: () => void) {
  return onAuthStateChange(() => {
    onStoreChange();
  });
}

const emptySubscribe = () => () => {};
const getClientLoading = () => false;
const getServerLoading = () => true;

export function useAuth() {
  const user = useSyncExternalStore(
    subscribeAuth,
    getClientSnapshot,
    getServerSnapshot
  );
  const isLoading = useSyncExternalStore(
    emptySubscribe,
    getClientLoading,
    getServerLoading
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
