"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderTabFilter, OrderTimeFilter } from "@/lib/orders";
import { Search } from "lucide-react";

const TABS: { id: OrderTabFilter; label: string }[] = [
  { id: "all", label: "All Orders" },
  { id: "active", label: "Active" },
  { id: "cancelled", label: "Cancelled" },
];

interface OrdersFilterBarProps {
  activeTab: OrderTabFilter;
  onTabChange: (tab: OrderTabFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  timeFilter: OrderTimeFilter;
  onTimeFilterChange: (tf: OrderTimeFilter) => void;
}

export function OrdersFilterBar({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  timeFilter,
  onTimeFilterChange,
}: OrdersFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-1 rounded-lg border bg-muted/40 p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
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
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search order ID or shoe..."
            className="pl-9"
          />
        </div>
        <Select
          value={timeFilter}
          onValueChange={(v) => onTimeFilterChange(v as OrderTimeFilter)}>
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
  );
}
