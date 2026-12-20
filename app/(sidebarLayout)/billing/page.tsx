"use client";

import { AuthPromptCard } from "@/components/shared/auth-guards";
import Spinner from "@/components/shared/spinner";
import { useAuth } from "@/hooks/use-auth";
import { getOrderTotals } from "@/lib/orders";
import { OrdersResponse } from "@/pocketbase-types";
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
import { useEffect, useState } from "react";

export default function BillingPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrdersResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    const load = async () => {
      if (user?.id) {
        const res = await getUserOrders(user.id);
        setOrders(res.success ? res.data.items : []);
      }
      setLoading(false);
    };
    load();
  }, [authLoading, user?.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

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
