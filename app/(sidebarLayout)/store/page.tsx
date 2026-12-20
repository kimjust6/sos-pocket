import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Layers, Recycle, Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Resole Services & Rubber Compounds",
  description:
    "Browse climbing shoe resole services, toe rand repair, and Vibram XS Grip 2, XS Edge, and Unparallel RS rubber options.",
  alternates: {
    canonical: "/store",
  },
};

const storeServices = [
  {
    icon: Recycle,
    title: "Full Resole",
    price: "$45",
    badge: "Most Popular",
    description:
      "Half-sole replacement with Vibram® XS Grip 2, XS Edge, or Unparallel® RS rubber.",
  },
  {
    icon: Sparkles,
    title: "Rand Repair",
    price: "$25",
    badge: "Add-on",
    description:
      "Precision toe rand patch to restore tension and prevent upper blowouts.",
  },
];

export default function StorePage() {
  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            SOS Resole Store
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a climbing shoe repair service or start a multi-pair order.
          </p>
        </div>
        <Button asChild variant="gradient" className="gap-2">
          <Link href="/resole-form">
            Start Resole Order
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {storeServices.map((item, idx) => (
          <Card
            key={item.title}
            className={`flex flex-col justify-between transition-shadow hover:shadow-md ${
              idx === 0
                ? "border-primary/50 bg-gradient-summit-subtle shadow-sm"
                : ""
            }`}>
            <CardHeader>
              <div className="mb-3 flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    idx === 0
                      ? "bg-gradient-summit text-white shadow-sm"
                      : "bg-primary/10 text-primary"
                  }`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <Badge variant={idx === 0 ? "highlight" : "secondary"}>
                  {item.badge}
                </Badge>
              </div>
              <CardTitle>{item.title}</CardTitle>
              <div className="text-2xl font-bold">From {item.price}</div>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
            </CardContent>
            <CardFooter>
              <Button
                asChild
                variant={idx === 0 ? "gradient" : "outline"}
                className="w-full gap-2">
                <Link href="/resole-form">
                  Order Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card className="border-primary/20 bg-gradient-summit-subtle">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Layers className="h-5 w-5 text-primary" />
            Rubber Compounds in Stock
          </CardTitle>
          <CardDescription>
            Choose your preferred rubber on Step 1 of the resole form.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge variant="outline">Vibram® XS Grip 2 (3.5mm / 4mm)</Badge>
          <Badge variant="outline">Vibram® XS Edge (4mm)</Badge>
          <Badge variant="outline">Unparallel® RS (3.5mm)</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
