"use client";

import { AdminGuard } from "@/components/shared/auth-guards";
import Spinner from "@/components/shared/spinner";
import { useAuth } from "@/hooks/use-auth";
import {
  getAllResoleShoes,
  updateResoleShoeById,
} from "@/services/resole-order.service";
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
import {
  ResoleItemsResponse,
  ResoleItemsStatusOptions,
} from "@/pocketbase-types";
import { Footprints } from "lucide-react";
import { useEffect, useState } from "react";

const SHOE_STATUSES = Object.values(ResoleItemsStatusOptions);

export default function ManageProductsPage() {
  const { isStaff, isLoading: authLoading } = useAuth();
  const [shoes, setShoes] = useState<ResoleItemsResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (authLoading) return;
    if (isStaff) {
      getAllResoleShoes(1, 50).then((res) => {
        if (res.status === "success") {
          setShoes(res.data || []);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [authLoading, isStaff]);

  const handleStatusUpdate = async (
    shoeId: string,
    status: ResoleItemsStatusOptions
  ) => {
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

  return (
    <AdminGuard deniedDescription="Only admins and employees can manage resole items.">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resole Queue</h1>
          <p className="text-sm text-muted-foreground">
            Track and update individual climbing shoe items in the workshop.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <Spinner />
          </div>
        ) : shoes.length === 0 ? (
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
                        onValueChange={(val) =>
                          handleStatusUpdate(
                            shoe.id,
                            val as ResoleItemsStatusOptions
                          )
                        }>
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
    </AdminGuard>
  );
}
