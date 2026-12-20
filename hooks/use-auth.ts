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

function getDefaultServerSnapshot(): UsersResponse | null {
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

export function useAuth(initialUser?: UsersResponse | null) {
  const hasInitialUser = initialUser !== undefined;
  const user = useSyncExternalStore(
    subscribeAuth,
    getClientSnapshot,
    hasInitialUser ? () => initialUser : getDefaultServerSnapshot
  );
  const isLoading = useSyncExternalStore(
    emptySubscribe,
    getClientLoading,
    hasInitialUser ? getClientLoading : getServerLoading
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
