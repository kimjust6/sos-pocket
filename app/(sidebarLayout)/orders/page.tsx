"use client";

import { AuthPromptCard } from "@/components/shared/auth-guards";
import Spinner from "@/components/shared/spinner";
import { useAuth } from "@/hooks/use-auth";
import {
  ExpandedOrderRecord,
  getOrderStatusVariant as getStatusVariant,
  getOrderTotals,
  NormalizedOrder,
  normalizeOrder,
} from "@/lib/orders";
import { getUserOrders } from "@/services/resole-order.service";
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
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Footprints,
  MapPin,
  Package,
  Plus,
  Search,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function OrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<NormalizedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"all" | "active" | "cancelled">(
    "all"
  );

  const fetchOrders = useCallback(async (userId?: string) => {
    if (!userId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await getUserOrders(userId);
      const ordersData = (response?.items || []) as ExpandedOrderRecord[];
      setOrders(ordersData.map(normalizeOrder));
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchOrders(user?.id);
    }
  }, [authLoading, user?.id, fetchOrders]);

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((order) => {
      const status = (order.statusLabel || "").toLowerCase();
      if (activeTab === "cancelled" && !status.includes("cancel")) {
        return false;
      }
      if (activeTab === "active" && status.includes("cancel")) {
        return false;
      }

      if (timeFilter !== "all" && order.created) {
        const daysAgo = (now - new Date(order.created).getTime()) / 86400000;
        if (timeFilter === "30d" && daysAgo > 30) return false;
        if (timeFilter === "90d" && daysAgo > 90) return false;
        if (timeFilter === "365d" && daysAgo > 365) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = order.id?.toLowerCase().includes(q);
        const matchesShoes = order.shoesList.some(
          (s) =>
            s.manufacturer?.toLowerCase().includes(q) ||
            s.model?.toLowerCase().includes(q) ||
            (s.service_type || "").toLowerCase().includes(q)
        );
        if (!matchesId && !matchesShoes) return false;
      }

      return true;
    });
  }, [orders, activeTab, timeFilter, searchQuery]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPromptCard
        icon={<Package className="h-6 w-6" />}
        title="Sign in to view your orders"
        description="Track your climbing shoe resoles, view status updates, and access order history."
        callbackUrl="/orders"
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
          <p className="text-sm text-muted-foreground">
            Track and manage your climbing shoe resole orders.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/resole-form">
            <Plus className="h-4 w-4" />
            New Resole
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg border bg-muted/40 p-1">
          {(
            [
              { id: "all", label: "All Orders" },
              { id: "active", label: "Active" },
              { id: "cancelled", label: "Cancelled" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-1 gap-2 sm:max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID or shoe..."
              className="pl-9"
            />
          </div>
          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="30d">Past 30 Days</SelectItem>
              <SelectItem value="90d">Past 3 Months</SelectItem>
              <SelectItem value="365d">Past Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Order List */}
      {filteredOrders.length === 0 ? (
        <Card className="py-12 text-center">
          <CardContent className="space-y-3">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">
              {orders.length === 0
                ? "No resole orders yet"
                : "No matching orders"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {orders.length === 0
                ? "Submit your first pair to get started."
                : "Try clearing your search or changing the date filter."}
            </p>
            {orders.length === 0 && (
              <div className="pt-2">
                <Button asChild>
                  <Link href="/resole-form">Start a Resole</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const { total, hasAdjustments } = getOrderTotals(order);
            const pairCount = order.shoesList.length;
            const deliveryLabel = order.delivery_type || "Shipping";
            const locationSummary =
              deliveryLabel.toLowerCase() !== "pickup" && order.city
                ? [order.city, order.province].filter(Boolean).join(", ")
                : "";
            const createdDate = order.created
              ? new Date(order.created).toLocaleDateString()
              : "—";
            const updatedDate = order.updated
              ? new Date(order.updated).toLocaleDateString()
              : "";
            const showUpdated =
              Boolean(updatedDate) && updatedDate !== createdDate;

            const isPaid =
              (order.payment_status || "").toLowerCase() === "paid";

            return (
              <Card
                key={order.id}
                className="overflow-hidden transition-shadow hover:shadow-md">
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
                          {pairCount} {pairCount === 1 ? "pair" : "pairs"}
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
                          ${total.toFixed(2)}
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
                      <div
                        key={shoe.id || idx}
                        className="flex items-center justify-between gap-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Footprints className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {shoe.manufacturer} {shoe.model}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Size {shoe.size} · {shoe.service_type || "Resole"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {shoe.status || "Ordered"}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="py-3 text-sm text-muted-foreground">
                      Resole order ({order.delivery_type || "Shipping"})
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
