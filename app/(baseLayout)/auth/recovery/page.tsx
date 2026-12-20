import type { Metadata } from "next";
import RecoveryPage from "./recovery-view";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <RecoveryPage />;
}
