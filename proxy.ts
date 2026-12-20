import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isStaffRole, verifyAuthCookie } from "@/lib/pocketbase-server";
import { UsersResponse } from "@/pocketbase-types";

interface RouteGuard {
  prefix: string;
  requireStaff?: boolean;
}

const ROUTE_GUARDS: RouteGuard[] = [
  { prefix: "/admin", requireStaff: true },
  { prefix: "/account" },
  { prefix: "/orders" },
];

function evaluateRouteGuard(
  pathname: string,
  isLoggedIn: boolean,
  user: UsersResponse | null,
  requestUrl: string
): NextResponse | null {
  const guard = ROUTE_GUARDS.find((g) => pathname.startsWith(g.prefix));
  if (!guard) return null;

  if (!isLoggedIn) {
    const url = new URL("/auth/login", requestUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (guard.requireStaff && !isStaffRole(user?.role)) {
    return NextResponse.redirect(new URL("/", requestUrl));
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const authCookie = request.cookies.get("pb_auth")?.value;
  const { isLoggedIn, user } = await verifyAuthCookie(authCookie);

  const redirect = evaluateRouteGuard(
    request.nextUrl.pathname,
    isLoggedIn,
    user,
    request.url
  );
  return redirect ?? NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/orders/:path*"],
};
