import type { Metadata } from "next";
import { PageContainer } from "@/components/shared/page-container";
import { ServiceHighlightCards } from "@/components/shared/service-highlight-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createPageMetadata } from "@/lib/site-config";
import { ArrowRight, Layers } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = createPageMetadata({
  title: "Resole Services & Rubber Compounds",
  description:
    "Browse climbing shoe resole services, toe rand repair, and Vibram XS Grip 2, XS Edge, and Unparallel RS rubber options.",
  path: "/store",
});

export default function StorePage() {
  return (
    <PageContainer className="space-y-10">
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

      <ServiceHighlightCards ctaPrefix="Order" titleClassName="" />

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
    </PageContainer>
  );
}
