import PocketBase from "pocketbase";
import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import {
  Collections,
  TypedPocketBase,
  UsersResponse,
} from "@/pocketbase-types";

let pb: TypedPocketBase | null = null;

/**
 * Get the PocketBase client instance (browser singleton).
 */
export function getPocketBase(): TypedPocketBase {
  if (!pb) {
    pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  }
  return pb;
}

/**
 * Build a public PocketBase file URL from a record and filename (or array of filenames).
 */
export function getPocketBaseFileUrl(
  record: { id: string; collectionId?: string; collectionName?: string },
  filename?: string | string[] | null
): string | null {
  const file = Array.isArray(filename) ? filename[0] : filename;
  if (!file) return null;
  if (file.startsWith("http://") || file.startsWith("https://")) return file;
  const col = record.collectionId || record.collectionName || "resole_items";
  return `${POCKETBASE_URL}/api/files/${col}/${record.id}/${file}`;
}

export function isAuthenticated(): boolean {
  return getPocketBase().authStore.isValid;
}

export function getCurrentUser(): UsersResponse | null {
  return (getPocketBase().authStore.record as UsersResponse | null) ?? null;
}

export function isStaffUser(user?: UsersResponse | null): boolean {
  return user?.role === "admin" || user?.role === "employee";
}

export function getAuthToken(): string | null {
  return getPocketBase().authStore.token || null;
}

function syncAuthCookie() {
  if (typeof document === "undefined") return;
  const client = getPocketBase();
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  document.cookie = client.authStore.exportToCookie({
    httpOnly: false,
    secure: isHttps,
  });
}

function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie = "pb_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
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
      error:
        error instanceof Error ? error.message : "OAuth authentication failed",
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
      error:
        error instanceof Error ? error.message : "Google authentication failed",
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
      error: error instanceof Error ? error.message : "Registration failed",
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
      error:
        error instanceof Error
          ? error.message
          : "Password reset request failed",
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
      error:
        error instanceof Error
          ? error.message
          : "Password reset confirmation failed",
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
      error: error instanceof Error ? error.message : "Auth refresh failed",
    };
  }
}
