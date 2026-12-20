"use client";

import { OrderShoeItemRow } from "@/components/shared/order-shoe-item-row";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminOrderRow } from "@/lib/orders";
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
              <div className="divide-y rounded-lg border px-3">
                {order.shoesList.map((shoe, i) => (
                  <OrderShoeItemRow key={shoe.id || i} shoe={shoe} compact />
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
