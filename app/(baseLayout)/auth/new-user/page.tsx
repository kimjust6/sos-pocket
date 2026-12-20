import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Welcome",
  robots: { index: false, follow: false },
};

export default function NewUserPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Welcome to SOS Resoles</CardTitle>
          <CardDescription>
            Your account is ready. Here&apos;s what you can do next.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Button asChild className="w-full justify-between h-12">
            <Link href="/resole-form">
              <span className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Start Your First Resole
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full justify-between h-12">
            <Link href="/account/addresses">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Save a Shipping Address
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/account">Go to Account Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
