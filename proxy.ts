import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import PocketBase from "pocketbase";
import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import { isStaffRole } from "@/lib/pocketbase-server";
import { UsersResponse } from "@/pocketbase-types";

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;

  const pb = new PocketBase(POCKETBASE_URL);
  const authCookie = request.cookies.get("pb_auth")?.value;

  if (authCookie) {
    pb.authStore.loadFromCookie(`pb_auth=${authCookie}`);
    if (pb.authStore.isValid) {
      try {
        await pb.collection("users").authRefresh();
      } catch {
        pb.authStore.clear();
      }
    }
  }

  const isLoggedIn = pb.authStore.isValid;
  const user = pb.authStore.record as UsersResponse | null;

  if (
    nextUrl.pathname.startsWith("/account") ||
    nextUrl.pathname.startsWith("/orders")
  ) {
    if (!isLoggedIn) {
      const url = new URL("/auth/login", request.url);
      url.searchParams.set("callbackUrl", nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  } else if (nextUrl.pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const url = new URL("/auth/login", request.url);
      url.searchParams.set("callbackUrl", nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    if (!isStaffRole(user?.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/orders/:path*"],
};
