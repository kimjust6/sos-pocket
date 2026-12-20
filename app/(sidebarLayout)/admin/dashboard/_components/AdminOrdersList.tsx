"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminOrderRow } from "@/lib/orders";
import { formatShortDate } from "@/lib/utils";
import { OrderStatusSelect } from "./OrderStatusSelect";

interface AdminOrdersListProps {
  orders: AdminOrderRow[];
  updatingId: string | null;
  onStatusChange: (orderId: string, newStatus: string) => void;
  onInspect: (order: AdminOrderRow) => void;
}

export function AdminOrdersTable({
  orders,
  updatingId,
  onStatusChange,
  onInspect,
}: AdminOrdersListProps) {
  return (
    <div className="hidden rounded-lg border bg-card md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Pairs</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs">{order.id}</TableCell>
              <TableCell>
                <p className="font-medium text-sm">{order.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {order.customerEmail}
                </p>
              </TableCell>
              <TableCell>{order.shoesList.length}</TableCell>
              <TableCell>
                <OrderStatusSelect
                  value={order.statusLabel}
                  disabled={updatingId === order.id}
                  onValueChange={(val) => onStatusChange(order.id, val)}
                />
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {formatShortDate(order.created)}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onInspect(order)}>
                  Inspect
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminOrdersMobileList({
  orders,
  onInspect,
}: Pick<AdminOrdersListProps, "orders" | "onInspect">) {
  return (
    <div className="grid gap-3 md:hidden">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground">
                #{order.id}
              </span>
              <Badge variant="secondary">{order.statusLabel}</Badge>
            </div>
            <CardTitle className="text-base">{order.customerName}</CardTitle>
            <CardDescription>{order.customerEmail}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground">
              {order.shoesList.length} pair(s)
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onInspect(order)}>
              Inspect
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
