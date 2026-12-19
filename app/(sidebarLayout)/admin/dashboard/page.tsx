"use client";

import Spinner from "@/app/common/components/spinner";
import { getCurrentUser } from "@/app/common/services/pocketbase.service";
import {
  getAllResoleOrders,
  updateResoleOrderById,
} from "@/app/common/services/resole-order.service";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Footprints, Package, Search, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

const ORDER_STATUSES = [
  "Order Received",
  "In Progress",
  "Ready for Pickup",
  "Shipped",
  "Completed",
  "Cancelled",
];

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setUser(getCurrentUser());
    setAuthChecked(true);
  }, []);

  const isAdmin = user?.role === "admin" || user?.role === "employee";

  const fetchOrders = useCallback(async (pageNum: number) => {
    setLoading(true);
    try {
      const response = await getAllResoleOrders(pageNum, 20);
      const ordersData = response?.items || [];
      setTotalItems(response?.totalItems || 0);

      const processed = ordersData.map((order: any) => {
        const expandedShoes = order.expand?.shoes;
        const shoes = expandedShoes
          ? Array.isArray(expandedShoes)
            ? expandedShoes
            : [expandedShoes]
          : [];
        const shipping = order.expand?.shipping_address;
        const notes = order.order_notes || {};

        return {
          ...order,
          statusLabel: order.order_status || order.status || "Order Received",
          customerName:
            `${shipping?.first_name || notes.first_name || ""} ${
              shipping?.last_name || notes.last_name || ""
            }`.trim() || "Guest",
          customerEmail: notes.email || "—",
          customerPhone: shipping?.phone || notes.phone || "—",
          shoes,
        };
      });

      setOrders((prev) => {
        if (pageNum === 1) return processed;
        const existingIds = new Set(prev.map((o) => o.id));
        return [
          ...prev,
          ...processed.filter((o: any) => !existingIds.has(o.id)),
        ];
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authChecked && isAdmin) {
      fetchOrders(page);
    } else if (authChecked) {
      setLoading(false);
    }
  }, [authChecked, isAdmin, page, fetchOrders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    const res = await updateResoleOrderById(orderId, {
      order_status: newStatus,
    });
    setUpdatingId(null);

    if (res.status === "success") {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, order_status: newStatus, statusLabel: newStatus }
            : o
        )
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev: any) =>
          prev
            ? { ...prev, order_status: newStatus, statusLabel: newStatus }
            : prev
        );
      }
      toast({
        title: "Status updated",
        description: `Order #${orderId} → ${newStatus}`,
      });
    } else {
      toast({
        title: "Update failed",
        variant: "destructive",
        description: res.message || "Could not update status.",
      });
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.statusLabel !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          o.id?.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.customerEmail?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  if (!authChecked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader className="space-y-2">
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

  const activeCount = orders.filter(
    (o) => !["Completed", "Cancelled"].includes(o.statusLabel)
  ).length;
  const completedCount = orders.filter(
    (o) => o.statusLabel === "Completed" || o.statusLabel === "Shipped"
  ).length;

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage incoming resole orders and workshop statuses.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">
              {totalItems || orders.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active in Workshop</CardDescription>
            <CardTitle className="text-3xl">{activeCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed / Shipped</CardDescription>
            <CardTitle className="text-3xl">{completedCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, name, or email..."
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table / Cards */}
      {loading && orders.length === 0 ? (
        <div className="flex py-16 justify-center">
          <Spinner />
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card className="py-12 text-center">
          <CardContent className="space-y-2">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="font-semibold">No orders found</p>
          </CardContent>
        </Card>
      ) : (
        <>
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
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      {order.id}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.customerEmail}
                      </p>
                    </TableCell>
                    <TableCell>{order.shoes?.length || 0}</TableCell>
                    <TableCell>
                      <Select
                        value={order.statusLabel}
                        disabled={updatingId === order.id}
                        onValueChange={(val) =>
                          handleStatusChange(order.id, val)
                        }>
                        <SelectTrigger className="h-8 w-[160px] text-xs">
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
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {order.created
                        ? new Date(order.created).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}>
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filteredOrders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">
                      #{order.id}
                    </span>
                    <Badge variant="secondary">{order.statusLabel}</Badge>
                  </div>
                  <CardTitle className="text-base">
                    {order.customerName}
                  </CardTitle>
                  <CardDescription>{order.customerEmail}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    {order.shoes?.length || 0} pair(s)
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOrder(order)}>
                    Inspect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {orders.length < totalItems && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                disabled={loading}
                onClick={() => setPage((p) => p + 1)}>
                {loading ? <Spinner /> : "Load More"}
              </Button>
            </div>
          )}
        </>
      )}

      {/* Order Detail Dialog */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              {selectedOrder?.customerName} · {selectedOrder?.customerEmail} ·{" "}
              {selectedOrder?.customerPhone}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Shoes ({selectedOrder.shoes?.length || 0})
                </p>
                <div className="divide-y rounded-lg border">
                  {selectedOrder.shoes?.map((shoe: any, i: number) => (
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
                            Size {shoe.size} ·{" "}
                            {shoe.service_type || shoe.serviceType}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {shoe.status || "Ordered"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">Order Status</span>
                <Select
                  value={selectedOrder.statusLabel}
                  onValueChange={(val) =>
                    handleStatusChange(selectedOrder.id, val)
                  }>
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
    </div>
  );
}
