import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { createPageMetadata } from "@/lib/site-config";
import { getSafeCallbackUrl } from "@/lib/utils";
import LoginPage from "./login-view";

export const metadata: Metadata = createPageMetadata({
  title: "Log In",
  description:
    "Sign in to your SOS Resoles account to track climbing shoe resole orders, manage saved addresses, and view order history.",
  path: "/auth/login",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { user } = await getServerAuthContext();
  if (user) {
    const params = await searchParams;
    redirect(getSafeCallbackUrl(params.callbackUrl));
  }

  return <LoginPage />;
}
