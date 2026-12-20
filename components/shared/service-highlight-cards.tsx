import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Recycle, Sparkles } from "lucide-react";
import Link from "next/link";

const SERVICE_HIGHLIGHTS = [
  {
    icon: Recycle,
    title: "Full Resole",
    badge: "Most Popular",
    featured: true,
    price: "From $45",
    description:
      "Half-sole replacement with Vibram® XS Grip 2, XS Edge, or Unparallel® RS rubber.",
  },
  {
    icon: Sparkles,
    title: "Rand Repair",
    badge: "Add-on",
    featured: false,
    price: "From $25",
    description:
      "Precision toe rand patch to restore tension and prevent upper blowouts.",
  },
] as const;

interface ServiceHighlightCardsProps {
  ctaPrefix?: string;
  titleClassName?: string;
  gridClassName?: string;
}

export function ServiceHighlightCards({
  ctaPrefix = "Order",
  titleClassName = "text-xl",
  gridClassName = "grid gap-6 md:grid-cols-2",
}: ServiceHighlightCardsProps) {
  return (
    <div className={gridClassName}>
      {SERVICE_HIGHLIGHTS.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.title}
            className={`flex flex-col justify-between transition-shadow hover:shadow-md ${
              item.featured
                ? "border-primary/50 bg-gradient-summit-subtle shadow-sm"
                : ""
            }`}>
            <CardHeader>
              <div className="mb-3 flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    item.featured
                      ? "bg-gradient-summit text-white shadow-sm"
                      : "bg-primary/10 text-primary"
                  }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <Badge variant={item.featured ? "highlight" : "secondary"}>
                  {item.badge}
                </Badge>
              </div>
              <CardTitle className={titleClassName}>{item.title}</CardTitle>
              <div className="text-2xl font-bold">{item.price}</div>
            </CardHeader>

            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
            </CardContent>

            <CardFooter>
              <Button
                asChild
                variant={item.featured ? "gradient" : "outline"}
                className="w-full gap-2">
                <Link href="/resole-form">
                  {ctaPrefix === "Order"
                    ? "Order Now"
                    : `${ctaPrefix} ${item.title}`}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
