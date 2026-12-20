import type { Metadata } from "next";
import { AdminAccessDenied } from "@/components/shared/admin-access-denied";
import { ExpandedOrderRecord, toAdminOrderRow } from "@/lib/orders";
import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getAllResoleOrders } from "@/services/resole-order.service";
import AdminDashboard from "./dashboard-view";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const auth = await requireServerAdmin();
  if (!auth) {
    return (
      <AdminAccessDenied description="You need an admin or employee account to view the workshop dashboard." />
    );
  }

  const res = await getAllResoleOrders(1, 20);
  const ordersData = (
    res.success ? res.data.items : []
  ) as ExpandedOrderRecord[];
  const initialOrders = ordersData.map(toAdminOrderRow);

  return (
    <AdminDashboard
      initialOrders={initialOrders}
      initialTotalItems={res.success ? res.data.totalItems : 0}
    />
  );
}
