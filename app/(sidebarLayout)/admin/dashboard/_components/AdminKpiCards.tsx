import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminKpiCardsProps {
  totalOrders: number;
  activeCount: number;
  completedCount: number;
}

export function AdminKpiCards({
  totalOrders,
  activeCount,
  completedCount,
}: AdminKpiCardsProps) {
  const kpis = [
    { label: "Total Orders", value: totalOrders },
    { label: "Active in Workshop", value: activeCount },
    { label: "Completed / Shipped", value: completedCount },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {kpis.map((kpi) => (
        <Card key={kpi.label}>
          <CardHeader className="pb-2">
            <CardDescription>{kpi.label}</CardDescription>
            <CardTitle className="text-3xl">{kpi.value}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
