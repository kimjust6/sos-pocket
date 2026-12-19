"use client";

import Spinner from "@/app/common/components/spinner";
import {
  getCurrentUser,
  onAuthStateChange,
} from "@/app/common/services/pocketbase.service";
import { getUserOrders } from "@/app/common/services/resole-order.service";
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
  Footprints,
  LogIn,
  Package,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

function getStatusVariant(
  status?: string
): "default" | "secondary" | "destructive" | "outline" {
  const s = (status || "").toLowerCase();
  if (s.includes("cancel")) return "destructive";
  if (s.includes("complete") || s.includes("shipped") || s.includes("ready")) {
    return "default";
  }
  return "secondary";
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"all" | "active" | "cancelled">(
    "all"
  );

  const fetchOrders = useCallback(async (u: any) => {
    if (!u?.id) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await getUserOrders(u.id as string);
      const ordersData = response?.items || [];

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
          first_name:
            order.first_name || shipping?.first_name || notes.first_name || "",
          last_name:
            order.last_name || shipping?.last_name || notes.last_name || "",
          city: order.city || shipping?.city || notes.city || "",
          province:
            order.province || shipping?.province || notes.province || "",
          shoes,
        };
      });

      setOrders(processed);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    fetchOrders(currentUser);

    const unsubscribe = onAuthStateChange((_token, record) => {
      setUser(record);
      fetchOrders(record);
    });
    return () => unsubscribe();
  }, [fetchOrders]);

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
        const matchesShoes = order.shoes?.some(
          (s: any) =>
            s.manufacturer?.toLowerCase().includes(q) ||
            s.model?.toLowerCase().includes(q) ||
            (s.service_type || s.serviceType || "").toLowerCase().includes(q)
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
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader className="space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Package className="h-6 w-6" />
            </div>
            <CardTitle>Sign in to view your orders</CardTitle>
            <CardDescription>
              Track your climbing shoe resoles, view status updates, and access
              order history.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button asChild className="w-full gap-2">
              <Link href="/auth/login?callbackUrl=/orders">
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/resole-form">Start a New Resole</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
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
          {[
            { id: "all", label: "All Orders" },
            { id: "active", label: "Active" },
            { id: "cancelled", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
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
          {filteredOrders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="flex flex-col gap-3 border-b bg-muted/30 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Order ID
                    </span>
                    <span className="font-mono font-medium">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">
                      Placed
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      {order.created
                        ? new Date(order.created).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                  {typeof order.subtotals === "number" &&
                    order.subtotals > 0 && (
                      <div>
                        <span className="text-xs text-muted-foreground block">
                          Subtotal
                        </span>
                        <span className="font-semibold">
                          ${order.subtotals.toFixed(2)}
                        </span>
                      </div>
                    )}
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={getStatusVariant(order.statusLabel)}>
                    {order.statusLabel}
                  </Badge>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="gap-1.5">
                    <Link href={`/orders/${order.id}`}>
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="divide-y py-2">
                {order.shoes?.length > 0 ? (
                  order.shoes.map((shoe: any, idx: number) => (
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
                            Size {shoe.size} ·{" "}
                            {shoe.service_type || shoe.serviceType || "Resole"}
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
          ))}
        </div>
      )}
    </div>
  );
}
