"use client";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES } from "@/lib/constants";
import { NormalizedOrder } from "@/lib/orders";
import { Footprints } from "lucide-react";

export interface AdminOrderRow extends NormalizedOrder {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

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
              <Select
                value={order.statusLabel}
                onValueChange={(val) => onStatusChange(order.id, val)}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
