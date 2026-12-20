"use client";

import { ExpandedOrderRecord } from "@/lib/orders";
import { lastCreatedOrderAtom } from "@/stores/atoms";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserResoleOrdersByID } from "@/services/resole-order.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAtom } from "jotai";
import { ArrowRight, CheckCircle2, Home, MapPin, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface ConfirmationViewProps {
  orderIdFromUrl?: string;
  initialOrder?: ExpandedOrderRecord | null;
}

export function ConfirmationView({
  orderIdFromUrl,
  initialOrder,
}: ConfirmationViewProps) {
  const [lastOrder, setLastOrder] = useAtom(lastCreatedOrderAtom);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);

  const order = initialOrder ?? lastOrder;
  const effectiveOrderId = orderIdFromUrl || order?.id || "";

  useEffect(() => {
    if (initialOrder) {
      setLastOrder(initialOrder);
      return;
    }
    if (!orderIdFromUrl) return;
    if (lastOrder?.id === orderIdFromUrl) return;

    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setIsLoadingOrder(true);
        return getUserResoleOrdersByID(orderIdFromUrl);
      })
      .then((res) => {
        if (!cancelled && res.success) {
          setLastOrder(res.data);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialOrder, orderIdFromUrl, lastOrder?.id, setLastOrder]);

  const deliveryType = order?.delivery_type;
  const shoeCount = Array.isArray(order?.shoes)
    ? order.shoes.length
    : undefined;

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-xl text-center">
        <CardHeader className="space-y-3 pb-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          {effectiveOrderId && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <Badge variant="secondary">Order #{effectiveOrderId}</Badge>
              {deliveryType && (
                <Badge variant="outline" className="gap-1">
                  {deliveryType === "Pickup" ? (
                    <>
                      <MapPin className="h-3 w-3" />
                      Mississauga Pickup
                    </>
                  ) : (
                    <>
                      <Truck className="h-3 w-3" />
                      Shipping
                    </>
                  )}
                </Badge>
              )}
              {typeof shoeCount === "number" && shoeCount > 0 && (
                <Badge variant="outline">
                  {shoeCount} {shoeCount === 1 ? "pair" : "pairs"}
                </Badge>
              )}
            </div>
          )}

          <CardTitle className="text-3xl font-bold">Order Received!</CardTitle>
          <CardDescription className="text-base">
            We&apos;ve received your resole request and will send{" "}
            {deliveryType === "Pickup"
              ? "drop-off instructions"
              : "shipping instructions"}{" "}
            shortly.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {isLoadingOrder && (
            <div className="flex justify-center gap-2 py-2">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          )}

          <div className="rounded-lg bg-muted/50 p-5 text-left space-y-3">
            <h2 className="text-sm font-semibold">What happens next?</h2>
            <ol className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  1
                </span>
                <span>
                  We review your order and email{" "}
                  {deliveryType === "Pickup"
                    ? "workshop drop-off hours"
                    : "shipping details"}{" "}
                  within 24 hours.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  2
                </span>
                <span>
                  {deliveryType === "Pickup"
                    ? "Bring your clean, dry shoes to our Mississauga workshop."
                    : "Pack your clean, dry shoes and send them to our Mississauga workshop."}
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  3
                </span>
                <span>
                  We inspect the soles, confirm the final quote, and complete
                  your resole (~2-week turnaround).
                </span>
              </li>
            </ol>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              asChild
              variant="outline"
              className="w-full gap-2 sm:w-auto">
              <Link href="/">
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button asChild className="w-full gap-2 sm:w-auto">
              <Link
                href={
                  effectiveOrderId ? `/orders/${effectiveOrderId}` : "/orders"
                }>
                {effectiveOrderId ? "View Order Details" : "View My Orders"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
