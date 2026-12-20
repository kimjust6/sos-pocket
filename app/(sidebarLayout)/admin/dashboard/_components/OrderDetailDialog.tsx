"use client";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminOrderRow } from "@/lib/orders";
import { Footprints } from "lucide-react";
import { OrderStatusSelect } from "./OrderStatusSelect";

interface OrderDetailDialogProps {
  order: AdminOrderRow | null;
  onClose: () => void;
  onStatusChange: (orderId: string, newStatus: string) => void;
}

export function OrderDetailDialog({
  order,
  onClose,
  onStatusChange,
}: OrderDetailDialogProps) {
  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Order #{order?.id}</DialogTitle>
          <DialogDescription>
            {order?.customerName} · {order?.customerEmail} ·{" "}
            {order?.customerPhone}
          </DialogDescription>
        </DialogHeader>
        {order && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Shoes ({order.shoesList.length})
              </p>
              <div className="divide-y rounded-lg border">
                {order.shoesList.map((shoe, i) => (
                  <div
                    key={shoe.id || i}
                    className="flex items-center justify-between p-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      <Footprints className="h-4 w-4 text-primary" />
                      <div>
                        <p className="font-medium">
                          {shoe.manufacturer} {shoe.model}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Size {shoe.size} · {shoe.service_type}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{shoe.status || "Ordered"}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">Order Status</span>
              <OrderStatusSelect
                value={order.statusLabel}
                className="w-[200px]"
                onValueChange={(val) => onStatusChange(order.id, val)}
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
