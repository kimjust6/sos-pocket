import type { Metadata } from "next";
import { AuthPromptCard } from "@/components/shared/auth-guards";
import { getOrderTotals } from "@/lib/orders";
import { getServerAuthContext } from "@/lib/pocketbase-server";
import { getUserOrders } from "@/services/resole-order.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Receipt } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Billing",
  robots: { index: false, follow: false },
};

export default async function BillingPage() {
  const { user } = await getServerAuthContext();

  if (!user) {
    return (
      <AuthPromptCard
        icon={<Receipt className="h-6 w-6" />}
        title="Sign in to view billing"
        description="Review payment status and totals across your resole orders."
        callbackUrl="/billing"
      />
    );
  }

  const res = await getUserOrders(user.id);
  const orders = res.success ? res.data.items : [];

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-sm text-muted-foreground">
          Review payment status across your resole orders.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Receipt className="h-5 w-5 text-primary" />
            Order Billing History
          </CardTitle>
          <CardDescription>
            Click any order to view itemized totals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                No billing records yet.
              </p>
              <Button asChild size="sm">
                <Link href="/resole-form">Start a Resole</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-mono text-sm font-medium">#{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.created
                        ? new Date(order.created).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">
                      {order.payment_status || "Pending"}
                    </Badge>
                    <span className="font-semibold text-sm">
                      ${getOrderTotals(order).total.toFixed(2)}
                    </span>
                    <Button asChild variant="ghost" size="sm">
                      <Link
                        href={`/orders/${order.id}`}
                        aria-label={`View order ${order.id}`}>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
