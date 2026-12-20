import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { createPageMetadata } from "@/lib/site-config";
import RegisterPage from "./register-view";

export const metadata: Metadata = createPageMetadata({
  title: "Create Account",
  description:
    "Create an SOS Resoles account to submit climbing shoe resole orders, save shipping addresses, and track your repairs.",
  path: "/auth/register",
});

export default async function Page() {
  const { user } = await getServerAuthContext();
  if (user) {
    redirect("/account");
  }

  return <RegisterPage />;
}
