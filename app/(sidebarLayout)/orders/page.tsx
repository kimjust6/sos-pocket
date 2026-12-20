import type { Metadata } from "next";
import { AuthPromptCard } from "@/components/shared/auth-guards";
import { ExpandedOrderRecord, normalizeOrder } from "@/lib/orders";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { getUserOrders } from "@/services/resole-order.service";
import { Package } from "lucide-react";
import { OrdersView } from "./orders-view";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false, follow: false },
};

export default async function OrdersPage() {
  const { user } = await getServerAuthContext();

  if (!user) {
    return (
      <AuthPromptCard
        icon={<Package className="h-6 w-6" />}
        title="Sign in to view your orders"
        description="Track your climbing shoe resoles, view status updates, and access order history."
        callbackUrl="/orders"
      />
    );
  }

  const res = await getUserOrders(user.id);
  const ordersData = (
    res.success ? res.data.items : []
  ) as ExpandedOrderRecord[];
  const initialOrders = ordersData.map(normalizeOrder);

  return <OrdersView initialOrders={initialOrders} />;
}
