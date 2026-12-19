import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import { TypedPocketBase, UsersResponse } from "@/pocketbase-types";
import { POCKETBASE_URL } from "./pocketbase-config";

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

export function isStaffRole(role?: string | null): boolean {
  return role === "admin" || role === "employee";
}

/**
 * Return the authenticated server user if the `pb_auth` cookie is valid.
 */
export async function getServerAuthContext(): Promise<{
  pb: TypedPocketBase;
  user: UsersResponse | null;
}> {
  const pb = await getServerPocketBase();
  const user = pb.authStore.isValid
    ? (pb.authStore.record as UsersResponse | null)
    : null;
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
