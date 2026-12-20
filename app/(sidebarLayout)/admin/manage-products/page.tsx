import type { Metadata } from "next";
import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getAllResoleShoes } from "@/services/resole-order.service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import ManageProductsView from "./manage-products-view";

export const metadata: Metadata = {
  title: "Manage Products",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const auth = await requireServerAdmin();
  if (!auth) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
            <CardTitle>Admin Access Required</CardTitle>
            <CardDescription>
              Only admins and employees can manage resole items.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const res = await getAllResoleShoes(1, 50);
  const initialShoes = res.success ? res.data.items : [];

  return <ManageProductsView initialShoes={initialShoes} />;
}
