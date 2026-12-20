import type { Metadata } from "next";
import { getUserResoleOrdersByID } from "@/services/resole-order.service";
import { ConfirmationView } from "./confirmation-view";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

interface ConfirmationPageProps {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function ResoleFormSuccessPage({
  searchParams,
}: ConfirmationPageProps) {
  const { orderId } = await searchParams;
  const res = orderId ? await getUserResoleOrdersByID(orderId) : null;
  const initialOrder = res?.success ? res.data : null;

  return (
    <ConfirmationView orderIdFromUrl={orderId} initialOrder={initialOrder} />
  );
}
