import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import { isStaffRole } from "@/lib/utils";
import {
  Collections,
  TypedPocketBase,
  UsersResponse,
} from "@/pocketbase-types";
import { POCKETBASE_URL } from "./pocketbase-config";

export { isStaffRole };

/**
 * Verify a raw `pb_auth` cookie value against PocketBase and return the auth state.
 * Shared by Server Components/Actions and Next.js proxy middleware.
 */
export async function verifyAuthCookie(authCookie?: string): Promise<{
  pb: TypedPocketBase;
  isLoggedIn: boolean;
  user: UsersResponse | null;
}> {
  const pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  if (!authCookie) {
    return { pb, isLoggedIn: false, user: null };
  }

  pb.authStore.loadFromCookie(`pb_auth=${authCookie}`);
  if (!pb.authStore.isValid) {
    return { pb, isLoggedIn: false, user: null };
  }

  try {
    await pb.collection(Collections.Users).authRefresh();
    const user = pb.authStore.isValid
      ? (pb.authStore.record as UsersResponse | null)
      : null;
    return { pb, isLoggedIn: Boolean(user), user };
  } catch {
    pb.authStore.clear();
    return { pb, isLoggedIn: false, user: null };
  }
}

/**
 * Create a request-scoped PocketBase instance authenticated via the `pb_auth` cookie.
 * Use in Server Components, Server Actions, and Route Handlers.
 */
export async function getServerPocketBase(): Promise<TypedPocketBase> {
  const pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("pb_auth");

  if (authCookie) {
    pb.authStore.loadFromCookie(`pb_auth=${authCookie.value}`);
  }

  return pb;
}

/**
 * Return the authenticated server user after verifying the `pb_auth` token with PocketBase.
 */
export async function getServerAuthContext(): Promise<{
  pb: TypedPocketBase;
  user: UsersResponse | null;
}> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("pb_auth")?.value;
  const { pb, user } = await verifyAuthCookie(authCookie);
  return { pb, user };
}

/**
 * Require an authenticated admin or employee for privileged Server Actions.
 */
export async function requireServerAdmin(): Promise<{
  pb: TypedPocketBase;
  user: UsersResponse;
} | null> {
  const { pb, user } = await getServerAuthContext();
  if (!user || !isStaffRole(user.role)) {
    return null;
  }
  return { pb, user };
}
