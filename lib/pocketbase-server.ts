import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import { TypedPocketBase } from "@/pocketbase-types";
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
