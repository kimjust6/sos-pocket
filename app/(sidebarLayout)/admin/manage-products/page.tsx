"use client";

import Spinner from "@/app/common/components/spinner";
import { getCurrentUser } from "@/app/common/services/pocketbase.service";
import {
  getAllResoleShoes,
  updateResoleShoeById,
} from "@/app/common/services/resole-order.service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { ResoleItemsStatusOptions } from "@/pocketbase-types";
import { Footprints, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const SHOE_STATUSES = Object.values(ResoleItemsStatusOptions);

export default function ManageProductsPage() {
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [shoes, setShoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setAuthChecked(true);
    if (u?.role === "admin" || u?.role === "employee") {
      getAllResoleShoes(1, 50).then((res) => {
        if (res.status === "success") {
          setShoes(res.data || []);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const handleStatusUpdate = async (shoeId: string, status: string) => {
    const res = await updateResoleShoeById(shoeId, { status });
    if (res.status === "success") {
      setShoes((prev) =>
        prev.map((s) => (s.id === shoeId ? { ...s, status } : s))
      );
      toast({ title: "Updated", description: `Shoe status set to ${status}` });
    } else {
      toast({
        title: "Update failed",
        variant: "destructive",
        description: res.message,
      });
    }
  };

  if (!authChecked || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (user?.role !== "admin" && user?.role !== "employee") {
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

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resole Queue</h1>
        <p className="text-sm text-muted-foreground">
          Track and update individual climbing shoe items in the workshop.
        </p>
      </div>

      {shoes.length === 0 ? (
        <Card className="py-12 text-center">
          <CardContent className="space-y-2">
            <Footprints className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="font-semibold">No shoes in queue</p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Brand &amp; Model</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shoes.map((shoe) => (
                <TableRow key={shoe.id}>
                  <TableCell className="font-medium">
                    {shoe.manufacturer} {shoe.model}
                  </TableCell>
                  <TableCell>{shoe.size}</TableCell>
                  <TableCell>{shoe.service_type || "Full Resole"}</TableCell>
                  <TableCell>{shoe.location || "Mississauga"}</TableCell>
                  <TableCell>
                    <Select
                      value={shoe.status || "Ordered"}
                      onValueChange={(val) => handleStatusUpdate(shoe.id, val)}>
                      <SelectTrigger className="h-8 w-[150px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SHOE_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
