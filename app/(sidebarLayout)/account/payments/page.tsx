import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, CreditCard, Info } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment Methods",
  robots: { index: false, follow: false },
};

export default function PaymentsPage() {
  return (
    <div className="mx-auto max-w-5xl 3xl:max-w-[1400px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Payment Methods</h1>
        <p className="text-sm text-muted-foreground">
          How billing works for your climbing shoe resoles.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="h-5 w-5 text-primary" />
            Pay After Inspection
          </CardTitle>
          <CardDescription>
            We don&apos;t store card numbers on file.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              Final pricing is confirmed once our cobblers inspect your shoes
              for rand wear. You&apos;ll receive an invoice link when your order
              is ready.
            </p>
          </div>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/orders">
              View My Orders &amp; Invoices
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
