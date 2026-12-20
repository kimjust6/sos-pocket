import type { Metadata } from "next";
import { ExpandedOrderRecord, normalizeOrder } from "@/lib/orders";
import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getAllResoleOrders } from "@/services/resole-order.service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { AdminOrderRow } from "./_components/OrderDetailDialog";
import AdminDashboard from "./dashboard-view";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const auth = await requireServerAdmin();
  if (!auth) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
            <CardTitle>Admin Access Required</CardTitle>
            <CardDescription>
              You need an admin or employee account to view the workshop
              dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const res = await getAllResoleOrders(1, 20);
  const ordersData = (
    res.success ? res.data.items : []
  ) as ExpandedOrderRecord[];
  const initialOrders: AdminOrderRow[] = ordersData.map((raw) => {
    const order = normalizeOrder(raw);
    return {
      ...order,
      customerName: `${order.first_name} ${order.last_name}`.trim() || "Guest",
      customerEmail: order.email || "—",
      customerPhone: order.phone || "—",
    };
  });

  return (
    <AdminDashboard
      initialOrders={initialOrders}
      initialTotalItems={res.success ? res.data.totalItems : 0}
    />
  );
}
