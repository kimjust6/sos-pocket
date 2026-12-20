import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getUserAddresses } from "@/services/address.service";
import { AddressesView } from "./addresses-view";

export const metadata: Metadata = {
  title: "Saved Addresses",
  robots: { index: false, follow: false },
};

const AddressesPage = async () => {
  const res = await getUserAddresses();
  const addresses = res.success ? res.data : [];

  return (
    <div className="min-h-screen bg-muted/5 py-12">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/account"
            className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Back to Account
          </Link>
        </div>

        <AddressesView addresses={addresses} />
      </div>
    </div>
  );
};

export default AddressesPage;
