import { RecordAuthResponse } from "pocketbase";
import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import { getErrorMessage, isStaffRole } from "@/lib/utils";
import { Collections, UsersResponse } from "@/pocketbase-types";
import {
  clearAuthCookie,
  getPocketBase,
  syncAuthCookie,
} from "@/services/pocketbase-client";
import { ActionResult, err, ok } from "@/types";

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

export async function loginWithEmail(
  email: string,
  password: string
): Promise<ActionResult<RecordAuthResponse<UsersResponse>>> {
  const client = getPocketBase();
  try {
    const authData = await client
      .collection(Collections.Users)
      .authWithPassword(email, password);
    syncAuthCookie();
    return ok(authData);
  } catch (error: unknown) {
    const status = (error as { status?: number })?.status;
    if (status === 0) {
      return err(
        `Cannot connect to PocketBase at ${POCKETBASE_URL}. Make sure the server is running.`
      );
    }
    return err("Invalid email or password. Please check your credentials.");
  }
}

export async function authenticateWithGoogle(
  provider: string,
  code: string,
  codeVerifier: string,
  redirectUrl: string
): Promise<ActionResult<RecordAuthResponse<UsersResponse>>> {
  const client = getPocketBase();
  try {
    const authData = await client
      .collection(Collections.Users)
      .authWithOAuth2Code(provider, code, codeVerifier, redirectUrl);
    syncAuthCookie();
    return ok(authData);
  } catch (error: unknown) {
    console.error("OAuth authentication error:", error);
    return err(getErrorMessage(error, "OAuth authentication failed"));
  }
}

export async function loginWithGoogle(): Promise<
  ActionResult<RecordAuthResponse<UsersResponse>>
> {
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
    return ok(authData);
  } catch (error: unknown) {
    console.error("Google OAuth error:", error);
    return err(getErrorMessage(error, "Google authentication failed"));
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
): Promise<ActionResult<UsersResponse>> {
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

    return ok(record);
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return err(getErrorMessage(error, "Registration failed"));
  }
}

export async function requestPasswordReset(
  email: string
): Promise<ActionResult<void>> {
  const client = getPocketBase();
  try {
    await client.collection(Collections.Users).requestPasswordReset(email);
    return ok(undefined);
  } catch (error: unknown) {
    console.error("Password reset request error:", error);
    return err(getErrorMessage(error, "Password reset request failed"));
  }
}

export async function confirmPasswordReset(
  token: string,
  password: string,
  passwordConfirm: string
): Promise<ActionResult<void>> {
  const client = getPocketBase();
  try {
    await client
      .collection(Collections.Users)
      .confirmPasswordReset(token, password, passwordConfirm);
    return ok(undefined);
  } catch (error: unknown) {
    console.error("Password reset confirmation error:", error);
    return err(getErrorMessage(error, "Password reset confirmation failed"));
  }
}

export function onAuthStateChange(
  callback: (token: string, record: UsersResponse | null) => void
) {
  return getPocketBase().authStore.onChange((token, record) => {
    callback(token, (record as UsersResponse | null) ?? null);
  });
}

export async function refreshAuth(): Promise<
  ActionResult<RecordAuthResponse<UsersResponse>>
> {
  const client = getPocketBase();
  try {
    const authData = await client.collection(Collections.Users).authRefresh();
    syncAuthCookie();
    return ok(authData);
  } catch (error: unknown) {
    console.error("Auth refresh error:", error);
    return err(getErrorMessage(error, "Auth refresh failed"));
  }
}

export async function updateUserProfile(
  userId: string,
  data: FormData
): Promise<ActionResult<UsersResponse>> {
  const client = getPocketBase();
  try {
    const updated = await client
      .collection(Collections.Users)
      .update<UsersResponse>(userId, data);
    await client.collection(Collections.Users).authRefresh();
    syncAuthCookie();
    return ok(updated);
  } catch (error: unknown) {
    console.error("Profile update error:", error);
    return err(getErrorMessage(error, "Failed to update profile"));
  }
}
