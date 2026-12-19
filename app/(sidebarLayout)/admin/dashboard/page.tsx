"use client";

import { AdminGuard } from "@/components/shared/auth-guards";
import Spinner from "@/components/shared/spinner";
import { useAuth } from "@/hooks/use-auth";
import { ORDER_STATUSES } from "@/lib/constants";
import { ExpandedOrderRecord, normalizeOrder } from "@/lib/orders";
import {
  getAllResoleOrders,
  updateResoleOrderById,
} from "@/services/resole-order.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Package, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminOrderRow,
  OrderDetailDialog,
} from "./_components/OrderDetailDialog";

export default function AdminDashboard() {
  const { isStaff: isAdmin, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(
    null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchOrders = useCallback(async (pageNum: number) => {
    setLoading(true);
    try {
      const response = await getAllResoleOrders(pageNum, 20);
      const ordersData = (response?.items || []) as ExpandedOrderRecord[];
      setTotalItems(response?.totalItems || 0);

      const processed: AdminOrderRow[] = ordersData.map((raw) => {
        const order = normalizeOrder(raw);
        return {
          ...order,
          customerName:
            `${order.first_name} ${order.last_name}`.trim() || "Guest",
          customerEmail: order.email || "—",
          customerPhone: order.phone || "—",
        };
      });

      setOrders((prev) => {
        if (pageNum === 1) return processed;
        const existingIds = new Set(prev.map((o) => o.id));
        return [...prev, ...processed.filter((o) => !existingIds.has(o.id))];
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchOrders(page);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, page, fetchOrders]);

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
        setSelectedOrder((prev) =>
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

  const activeCount = orders.filter(
    (o) => !["Completed", "Cancelled"].includes(o.statusLabel)
  ).length;
  const completedCount = orders.filter(
    (o) => o.statusLabel === "Completed" || o.statusLabel === "Shipped"
  ).length;

  return (
    <AdminGuard deniedDescription="You need an admin or employee account to view the workshop dashboard.">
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
                      <TableCell>{order.shoesList.length}</TableCell>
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
                      {order.shoesList.length} pair(s)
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

        <OrderDetailDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
        />
      </div>
    </AdminGuard>
  );
}
