import type { ComponentType, ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateCardProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateCardProps) {
  return (
    <Card className="py-12 text-center">
      <CardContent className="space-y-3">
        <Icon className="mx-auto h-10 w-10 text-muted-foreground" />
        <p className="text-lg font-semibold">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {action && <div className="pt-2">{action}</div>}
      </CardContent>
    </Card>
  );
}
