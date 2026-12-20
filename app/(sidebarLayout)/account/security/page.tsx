import type { Metadata } from "next";
import { AuthPromptCard } from "@/components/shared/auth-guards";
import { Shield } from "lucide-react";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { BackLink } from "@/components/shared/back-link";
import { SecurityForm } from "./security-form";

export const metadata: Metadata = {
  title: "Login & Security",
  robots: { index: false, follow: false },
};

export default async function SecurityPage() {
  const { user } = await getServerAuthContext();

  if (!user) {
    return (
      <AuthPromptCard
        icon={<Shield className="h-6 w-6" />}
        title="Sign in required"
        description="Please sign in to manage your profile and security settings."
        callbackUrl="/account/security"
      />
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl 3xl:max-w-5xl">
        <div className="mb-6">
          <BackLink href="/account" label="Back to Account" />
        </div>

        <SecurityForm user={user} />
      </div>
    </div>
  );
}
