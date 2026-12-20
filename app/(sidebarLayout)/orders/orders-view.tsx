"use client";

import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { PageContainer } from "@/components/shared/page-container";
import { Button } from "@/components/ui/button";
import {
  filterOrders,
  NormalizedOrder,
  OrderTabFilter,
  OrderTimeFilter,
} from "@/lib/orders";
import { Package, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { OrderCard } from "./_components/OrderCard";
import { OrdersFilterBar } from "./_components/OrdersFilterBar";

interface OrdersViewProps {
  initialOrders: NormalizedOrder[];
}

export function OrdersView({ initialOrders }: OrdersViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<OrderTimeFilter>("all");
  const [activeTab, setActiveTab] = useState<OrderTabFilter>("all");
  const [now] = useState(() => Date.now());

  const filteredOrders = useMemo(
    () =>
      filterOrders(initialOrders, {
        tab: activeTab,
        timeFilter,
        searchQuery,
        now,
      }),
    [initialOrders, activeTab, timeFilter, searchQuery, now]
  );

  return (
    <PageContainer>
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

      <OrdersFilterBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        timeFilter={timeFilter}
        onTimeFilterChange={setTimeFilter}
      />

      {filteredOrders.length === 0 ? (
        <EmptyStateCard
          icon={Package}
          title={
            initialOrders.length === 0
              ? "No resole orders yet"
              : "No matching orders"
          }
          description={
            initialOrders.length === 0
              ? "Submit your first pair to get started."
              : "Try clearing your search or changing the date filter."
          }
          action={
            initialOrders.length === 0 ? (
              <Button asChild>
                <Link href="/resole-form">Start a Resole</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
