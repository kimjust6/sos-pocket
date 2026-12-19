"use client";

import Spinner from "@/app/common/components/spinner";
import { getCurrentUser } from "@/app/common/services/pocketbase.service";
import { getUserOrders } from "@/app/common/services/resole-order.service";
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
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = getCurrentUser();
      if (user?.id) {
        const res = await getUserOrders(user.id);
        setOrders(res?.items || []);
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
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
                      ${Number(order.subtotals || 0).toFixed(2)}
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
