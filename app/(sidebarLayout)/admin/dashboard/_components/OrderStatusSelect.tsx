"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES } from "@/lib/constants";

interface OrderStatusSelectProps {
  value: string;
  disabled?: boolean;
  className?: string;
  onValueChange: (value: string) => void;
}

export function OrderStatusSelect({
  value,
  disabled,
  className = "h-8 w-[160px] text-xs",
  onValueChange,
}: OrderStatusSelectProps) {
  return (
    <Select value={value} disabled={disabled} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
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
  );
}
