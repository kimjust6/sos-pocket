import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ResoleItemsResponse } from "@/pocketbase-types";
import { Footprints } from "lucide-react";
import Image from "next/image";

interface OrderShoeItemRowProps {
  shoe: ResoleItemsResponse;
  imageUrl?: string | null;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  compact?: boolean;
  className?: string;
}

export function OrderShoeItemRow({
  shoe,
  imageUrl,
  badgeVariant = "outline",
  compact = false,
  className,
}: OrderShoeItemRowProps) {
  const thumbSize = compact ? "h-10 w-10" : "h-16 w-16";
  const iconSize = compact ? "h-5 w-5" : "h-7 w-7";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 py-3",
        !compact && "flex-col sm:flex-row py-4",
        className
      )}>
      <div className="flex items-center gap-3.5">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={`${shoe.manufacturer} ${shoe.model}`}
            width={compact ? 40 : 64}
            height={compact ? 40 : 64}
            className={cn(thumbSize, "shrink-0 rounded-lg border object-cover")}
          />
        ) : (
          <div
            className={cn(
              thumbSize,
              "flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
            )}>
            <Footprints className={iconSize} />
          </div>
        )}
        <div>
          <p className={cn(compact ? "font-medium" : "font-semibold")}>
            {shoe.manufacturer} {shoe.model}
          </p>
          <p
            className={cn(
              "text-muted-foreground",
              compact ? "text-xs" : "text-sm"
            )}>
            Size {shoe.size} · {shoe.service_type || "Full Resole"}
          </p>
        </div>
      </div>
      <Badge variant={badgeVariant} className={compact ? "text-xs" : undefined}>
        {shoe.status || "Ordered"}
      </Badge>
    </div>
  );
}
