import type { Metadata } from "next";
import LoginPage from "./login-view";

export const metadata: Metadata = {
  title: "Log In",
  description:
    "Sign in to your SOS Resoles account to track climbing shoe resole orders, manage saved addresses, and view order history.",
  alternates: {
    canonical: "/auth/login",
  },
};

export default function Page() {
  return <LoginPage />;
}
