import type { Metadata } from "next";
import CallbackPage from "./callback-view";

export const metadata: Metadata = {
  title: "Signing In",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CallbackPage />;
}
