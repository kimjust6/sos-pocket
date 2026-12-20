import type { Metadata } from "next";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { createPageMetadata } from "@/lib/site-config";
import { getUserAddresses } from "@/services/address.service";
import { ResoleWizard } from "./_components/ResoleWizard";

export const metadata: Metadata = createPageMetadata({
  title: "Start a Climbing Shoe Resole Order",
  description:
    "Submit your climbing shoes for a full resole or toe rand repair with Vibram XS Grip 2, XS Edge, or Unparallel RS rubber. Mail-in or Mississauga drop-off.",
  path: "/resole-form",
});

export default async function ResoleWizardPage() {
  const { user } = await getServerAuthContext();
  const addressesRes = user ? await getUserAddresses() : null;
  const initialAddresses =
    addressesRes && addressesRes.success ? addressesRes.data : [];

  return (
    <ResoleWizard initialUser={user} initialAddresses={initialAddresses} />
  );
}
