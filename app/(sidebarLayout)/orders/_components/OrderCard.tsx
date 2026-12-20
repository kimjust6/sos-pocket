"use client";

import { OrderShoeItemRow } from "@/components/shared/order-shoe-item-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  getOrderStatusVariant as getStatusVariant,
  getOrderTotals,
  NormalizedOrder,
} from "@/lib/orders";
import { formatCountLabel, formatCurrency, formatShortDate } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Footprints,
  MapPin,
  Truck,
} from "lucide-react";
import Link from "next/link";

interface OrderCardProps {
  order: NormalizedOrder;
}

export function OrderCard({ order }: OrderCardProps) {
  const { total, hasAdjustments } = getOrderTotals(order);
  const pairCount = order.shoesList.length;
  const deliveryLabel = order.delivery_type || "Shipping";
  const locationSummary =
    deliveryLabel.toLowerCase() !== "pickup" && order.city
      ? [order.city, order.province].filter(Boolean).join(", ")
      : "";
  const createdDate = formatShortDate(order.created);
  const updatedDate = formatShortDate(order.updated, "");
  const showUpdated = Boolean(updatedDate) && updatedDate !== createdDate;
  const isPaid = (order.payment_status || "").toLowerCase() === "paid";

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="space-y-0 flex flex-col gap-4 border-b bg-muted/25 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="space-y-0.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Order
            </span>
            <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 font-mono text-xs font-semibold ring-1 ring-border">
              #{order.id}
            </span>
          </div>

          <div className="h-7 w-px bg-border/70 hidden sm:block" />

          <div className="space-y-0.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Placed
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              {createdDate}
            </span>
          </div>

          {showUpdated && (
            <div className="space-y-0.5">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Updated
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {updatedDate}
              </span>
            </div>
          )}

          {pairCount > 0 && (
            <div className="space-y-0.5">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Items
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                <Footprints className="h-3.5 w-3.5 text-muted-foreground" />
                {formatCountLabel(pairCount, "pair")}
              </span>
            </div>
          )}

          <div className="space-y-0.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium">
              {deliveryLabel.toLowerCase() === "pickup" ? (
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <Truck className="h-3.5 w-3.5 text-muted-foreground" />
              )}
              <span>{deliveryLabel}</span>
              {locationSummary && (
                <span className="text-muted-foreground font-normal">
                  · {locationSummary}
                </span>
              )}
            </span>
          </div>

          {total > 0 && (
            <div className="space-y-0.5">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {hasAdjustments ? "Total" : "Subtotal"}
              </span>
              <span className="text-sm font-semibold tabular-nums">
                {formatCurrency(total)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          <Badge
            variant={getStatusVariant(order.statusLabel)}
            className="px-2.5 py-0.5 font-medium">
            {order.statusLabel}
          </Badge>
          {order.payment_status && (
            <Badge
              variant="outline"
              className={`gap-1 px-2.5 py-0.5 text-xs font-medium ${
                isPaid
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
              }`}>
              {isPaid && <CheckCircle2 className="h-3 w-3" />}
              {order.payment_status}
            </Badge>
          )}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="ml-auto gap-1.5 bg-background shadow-xs lg:ml-1">
            <Link href={`/orders/${order.id}`}>
              Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="divide-y py-2">
        {order.shoesList.length > 0 ? (
          order.shoesList.map((shoe, idx) => (
            <OrderShoeItemRow key={shoe.id || idx} shoe={shoe} compact />
          ))
        ) : (
          <p className="py-3 text-sm text-muted-foreground">
            Resole order ({order.delivery_type || "Shipping"})
          </p>
        )}
      </CardContent>
    </Card>
  );
}
