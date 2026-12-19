"use client";

import { lastCreatedOrderAtom } from "@/app/common/atoms/atoms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAtom } from "jotai";
import { ArrowRight, CheckCircle2, Home } from "lucide-react";
import Link from "next/link";

export default function ResoleFormSuccess() {
  const [lastOrder] = useAtom(lastCreatedOrderAtom);

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-xl text-center">
        <CardHeader className="space-y-3 pb-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          {lastOrder?.id && (
            <div>
              <Badge variant="secondary">Order #{lastOrder.id}</Badge>
            </div>
          )}
          <CardTitle className="text-3xl font-bold">Order Received!</CardTitle>
          <CardDescription className="text-base">
            We&apos;ve received your resole request and will send shipping
            instructions shortly.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-lg bg-muted/50 p-5 text-left space-y-3">
            <h2 className="text-sm font-semibold">What happens next?</h2>
            <ol className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  1
                </span>
                <span>
                  We review your order and email shipping / drop-off details
                  within 24 hours.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  2
                </span>
                <span>
                  Pack your clean, dry shoes and send them to our Mississauga
                  workshop.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground">
                  3
                </span>
                <span>
                  Track progress anytime from your Orders page (~2-week
                  turnaround).
                </span>
              </li>
            </ol>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              asChild
              variant="outline"
              className="w-full gap-2 sm:w-auto">
              <Link href="/">
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button asChild className="w-full gap-2 sm:w-auto">
              <Link
                href={lastOrder?.id ? `/orders/${lastOrder.id}` : "/orders"}>
                {lastOrder?.id ? "View Order Details" : "View My Orders"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
