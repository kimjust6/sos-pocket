import type { Metadata } from "next";
import RegisterPage from "./register-view";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create an SOS Resoles account to submit climbing shoe resole orders, save shipping addresses, and track your repairs.",
  alternates: {
    canonical: "/auth/register",
  },
};

export default function Page() {
  return <RegisterPage />;
}
