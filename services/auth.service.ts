import { RecordAuthResponse } from "pocketbase";
import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import { getErrorMessage, isStaffRole } from "@/lib/utils";
import {
  Collections,
  TypedPocketBase,
  UsersResponse,
} from "@/pocketbase-types";
import {
  clearAuthCookie,
  getPocketBase,
  syncAuthCookie,
} from "@/services/pocketbase-client";
import { ActionResult, err, ok } from "@/types";

async function runAuthCall<T>(
  label: string,
  fallbackError: string,
  fn: (client: TypedPocketBase) => Promise<T>
): Promise<ActionResult<T>> {
  const client = getPocketBase();
  try {
    return ok(await fn(client));
  } catch (error: unknown) {
    console.error(`${label}:`, error);
    return err(getErrorMessage(error, fallbackError));
  }
}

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

export function authenticateWithGoogle(
  provider: string,
  code: string,
  codeVerifier: string,
  redirectUrl: string
): Promise<ActionResult<RecordAuthResponse<UsersResponse>>> {
  return runAuthCall(
    "OAuth authentication error",
    "OAuth authentication failed",
    async (client) => {
      const authData = await client
        .collection(Collections.Users)
        .authWithOAuth2Code(provider, code, codeVerifier, redirectUrl);
      syncAuthCookie();
      return authData;
    }
  );
}

export function loginWithGoogle(): Promise<
  ActionResult<RecordAuthResponse<UsersResponse>>
> {
  return runAuthCall(
    "Google OAuth error",
    "Google authentication failed",
    async (client) => {
      const authData = await client
        .collection(Collections.Users)
        .authWithOAuth2({
          provider: "google",
          createData: {
            emailVisibility: true,
            role: "user",
          },
        });
      syncAuthCookie();
      return authData;
    }
  );
}

export function logout() {
  getPocketBase().authStore.clear();
  clearAuthCookie();
}

export function registerWithEmail(
  email: string,
  password: string,
  passwordConfirm: string,
  additionalData?: Record<string, unknown>
): Promise<ActionResult<UsersResponse>> {
  return runAuthCall(
    "Registration error",
    "Registration failed",
    async (client) => {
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
      return record;
    }
  );
}

export function requestPasswordReset(
  email: string
): Promise<ActionResult<void>> {
  return runAuthCall(
    "Password reset request error",
    "Password reset request failed",
    async (client) => {
      await client.collection(Collections.Users).requestPasswordReset(email);
    }
  );
}

export function confirmPasswordReset(
  token: string,
  password: string,
  passwordConfirm: string
): Promise<ActionResult<void>> {
  return runAuthCall(
    "Password reset confirmation error",
    "Password reset confirmation failed",
    async (client) => {
      await client
        .collection(Collections.Users)
        .confirmPasswordReset(token, password, passwordConfirm);
    }
  );
}

export function onAuthStateChange(
  callback: (token: string, record: UsersResponse | null) => void
) {
  return getPocketBase().authStore.onChange((token, record) => {
    callback(token, (record as UsersResponse | null) ?? null);
  });
}

export function refreshAuth(): Promise<
  ActionResult<RecordAuthResponse<UsersResponse>>
> {
  return runAuthCall(
    "Auth refresh error",
    "Auth refresh failed",
    async (client) => {
      const authData = await client.collection(Collections.Users).authRefresh();
      syncAuthCookie();
      return authData;
    }
  );
}

export function updateUserProfile(
  userId: string,
  data: FormData
): Promise<ActionResult<UsersResponse>> {
  return runAuthCall(
    "Profile update error",
    "Failed to update profile",
    async (client) => {
      const updated = await client
        .collection(Collections.Users)
        .update<UsersResponse>(userId, data);
      await client.collection(Collections.Users).authRefresh();
      syncAuthCookie();
      return updated;
    }
  );
}
