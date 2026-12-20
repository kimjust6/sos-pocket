"use client";

import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { PageContainer } from "@/components/shared/page-container";
import { TableRowsSkeleton } from "@/components/shared/page-skeletons";
import Spinner from "@/components/shared/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useAdminOrders } from "@/hooks/use-admin-orders";
import { ORDER_STATUSES } from "@/lib/constants";
import { AdminOrderRow } from "@/lib/orders";
import { Package, Search } from "lucide-react";
import { useState } from "react";
import { AdminKpiCards } from "./_components/AdminKpiCards";
import {
  AdminOrdersMobileList,
  AdminOrdersTable,
} from "./_components/AdminOrdersList";
import { OrderDetailDialog } from "./_components/OrderDetailDialog";

interface AdminDashboardProps {
  initialOrders: AdminOrderRow[];
  initialTotalItems: number;
}

export default function AdminDashboard({
  initialOrders,
  initialTotalItems,
}: AdminDashboardProps) {
  const {
    orders,
    filteredOrders,
    totalItems,
    setPage,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    updatingId,
    updateOrderStatus,
    activeCount,
    completedCount,
  } = useAdminOrders({
    orders: initialOrders,
    totalItems: initialTotalItems,
  });
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(
    null
  );
  const { toast } = useToast();

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const res = await updateOrderStatus(orderId, newStatus);

    if (res.success) {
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
        description: res.error || "Could not update status.",
      });
    }
  };

  return (
    <PageContainer className="px-4 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage incoming resole orders and workshop statuses.
        </p>
      </div>

      <AdminKpiCards
        totalOrders={totalItems || orders.length}
        activeCount={activeCount}
        completedCount={completedCount}
      />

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

      {loading && orders.length === 0 ? (
        <TableRowsSkeleton columns={6} />
      ) : filteredOrders.length === 0 ? (
        <EmptyStateCard icon={Package} title="No orders found" />
      ) : (
        <>
          <AdminOrdersTable
            orders={filteredOrders}
            updatingId={updatingId}
            onStatusChange={handleStatusChange}
            onInspect={setSelectedOrder}
          />
          <AdminOrdersMobileList
            orders={filteredOrders}
            onInspect={setSelectedOrder}
          />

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
    </PageContainer>
  );
}
