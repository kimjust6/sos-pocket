import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import { getErrorMessage, isStaffRole } from "@/lib/utils";
import { Collections, UsersResponse } from "@/pocketbase-types";
import {
  clearAuthCookie,
  getPocketBase,
  getPocketBaseFileUrl,
  syncAuthCookie,
} from "@/services/pocketbase-client";

export { getPocketBase, getPocketBaseFileUrl };

export function isAuthenticated(): boolean {
  return getPocketBase().authStore.isValid;
}

export function getCurrentUser(): UsersResponse | null {
  return (getPocketBase().authStore.record as UsersResponse | null) ?? null;
}

export function isStaffUser(user?: UsersResponse | null): boolean {
  return isStaffRole(user?.role);
}

export function getAuthToken(): string | null {
  return getPocketBase().authStore.token || null;
}

export async function loginWithEmail(email: string, password: string) {
  const client = getPocketBase();
  try {
    const authData = await client
      .collection(Collections.Users)
      .authWithPassword(email, password);
    syncAuthCookie();
    return { success: true as const, data: authData };
  } catch (error: unknown) {
    const status = (error as { status?: number })?.status;
    if (status === 0) {
      return {
        success: false as const,
        error: `Cannot connect to PocketBase at ${POCKETBASE_URL}. Make sure the server is running.`,
      };
    }
    return {
      success: false as const,
      error: "Invalid email or password. Please check your credentials.",
    };
  }
}

export async function authenticateWithGoogle(
  provider: string,
  code: string,
  codeVerifier: string,
  redirectUrl: string
) {
  const client = getPocketBase();
  try {
    const authData = await client
      .collection(Collections.Users)
      .authWithOAuth2Code(provider, code, codeVerifier, redirectUrl);
    syncAuthCookie();
    return { success: true as const, data: authData };
  } catch (error: unknown) {
    console.error("OAuth authentication error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "OAuth authentication failed"),
    };
  }
}

export async function loginWithGoogle() {
  const client = getPocketBase();
  try {
    const authData = await client.collection(Collections.Users).authWithOAuth2({
      provider: "google",
      createData: {
        emailVisibility: true,
        role: "user",
      },
    });
    syncAuthCookie();
    return { success: true as const, data: authData };
  } catch (error: unknown) {
    console.error("Google OAuth error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Google authentication failed"),
    };
  }
}

export function logout() {
  getPocketBase().authStore.clear();
  clearAuthCookie();
}

export async function registerWithEmail(
  email: string,
  password: string,
  passwordConfirm: string,
  additionalData?: Record<string, unknown>
) {
  const client = getPocketBase();
  try {
    const record = await client.collection(Collections.Users).create({
      email,
      password,
      passwordConfirm,
      emailVisibility: true,
      role: "user",
      ...additionalData,
    });

    await client
      .collection(Collections.Users)
      .authWithPassword(email, password);
    syncAuthCookie();

    return { success: true as const, data: record };
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Registration failed"),
    };
  }
}

export async function requestPasswordReset(email: string) {
  const client = getPocketBase();
  try {
    await client.collection(Collections.Users).requestPasswordReset(email);
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Password reset request error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Password reset request failed"),
    };
  }
}

export async function confirmPasswordReset(
  token: string,
  password: string,
  passwordConfirm: string
) {
  const client = getPocketBase();
  try {
    await client
      .collection(Collections.Users)
      .confirmPasswordReset(token, password, passwordConfirm);
    return { success: true as const };
  } catch (error: unknown) {
    console.error("Password reset confirmation error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Password reset confirmation failed"),
    };
  }
}

export function onAuthStateChange(
  callback: (token: string, record: UsersResponse | null) => void
) {
  return getPocketBase().authStore.onChange((token, record) => {
    callback(token, (record as UsersResponse | null) ?? null);
  });
}

export async function refreshAuth() {
  const client = getPocketBase();
  try {
    const authData = await client.collection(Collections.Users).authRefresh();
    syncAuthCookie();
    return { success: true as const, data: authData };
  } catch (error: unknown) {
    console.error("Auth refresh error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Auth refresh failed"),
    };
  }
}

export async function updateUserProfile(userId: string, data: FormData) {
  const client = getPocketBase();
  try {
    const updated = await client
      .collection(Collections.Users)
      .update<UsersResponse>(userId, data);
    await client.collection(Collections.Users).authRefresh();
    syncAuthCookie();
    return { success: true as const, data: updated };
  } catch (error: unknown) {
    console.error("Profile update error:", error);
    return {
      success: false as const,
      error: getErrorMessage(error, "Failed to update profile"),
    };
  }
}
