"use client";

import Spinner from "@/app/common/components/spinner";
import { getPocketBaseFileUrl } from "@/app/common/services/pocketbase.service";
import { getUserResoleOrdersByID } from "@/app/common/services/resole-order.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Footprints, MapPin, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function OrderDetailsPage() {
  const params = useParams<{ orderID: string }>();
  const [order, setOrder] = useState<any>(null);
  const [shoes, setShoes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      setIsLoading(true);
      const res = await getUserResoleOrdersByID(params.orderID);
      if (res?.status === "success" && res?.data) {
        const record = res.data;
        const expandedAddress = record.expand?.shipping_address;
        const notes = record.order_notes || {};

        setOrder({
          ...record,
          statusLabel: record.order_status || record.status || "Order Received",
          first_name:
            record.first_name ||
            expandedAddress?.first_name ||
            notes.first_name ||
            "",
          last_name:
            record.last_name ||
            expandedAddress?.last_name ||
            notes.last_name ||
            "",
          street_address:
            record.street_address ||
            expandedAddress?.street_line1 ||
            notes.street_address ||
            "",
          city: record.city || expandedAddress?.city || notes.city || "",
          province:
            record.province ||
            expandedAddress?.province ||
            notes.province ||
            "",
          postal_code:
            record.postal_code ||
            expandedAddress?.postal_code ||
            notes.postal_code ||
            "",
          country:
            record.country ||
            expandedAddress?.country ||
            notes.country ||
            "Canada",
        });

        const expandedShoes = record.expand?.shoes;
        setShoes(
          expandedShoes
            ? Array.isArray(expandedShoes)
              ? expandedShoes
              : [expandedShoes]
            : []
        );
      } else {
        setOrder(null);
      }
      setIsLoading(false);
    };

    if (params.orderID) {
      loadOrder();
    }
  }, [params.orderID]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <CardTitle>Order Not Found</CardTitle>
            <CardDescription>
              We couldn&apos;t find an order with ID {params.orderID}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="gap-2">
              <Link href="/orders">
                <ArrowLeft className="h-4 w-4" />
                Back to Orders
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const subtotal = Number(order.subtotals || 0);
  const shipping = Number(order.shipping_amount || 0);
  const tax = Number(order.tax || 0);
  const total = subtotal + shipping + tax;

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/orders"
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Order #{order.id}
          </h1>
          <p className="text-sm text-muted-foreground">
            Placed on{" "}
            {order.created ? new Date(order.created).toLocaleDateString() : "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="text-sm px-3 py-1">{order.statusLabel}</Badge>
          {order.payment_status && (
            <Badge variant="outline" className="text-sm px-3 py-1">
              Payment: {order.payment_status}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-4 w-4 text-primary" />
              Shipping &amp; Delivery
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Method</p>
              <p className="font-medium">{order.delivery_type || "Shipping"}</p>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted-foreground">Address</p>
              <p className="font-medium">
                {order.first_name} {order.last_name}
              </p>
              <p className="text-muted-foreground">{order.street_address}</p>
              <p className="text-muted-foreground">
                {[order.city, order.province, order.postal_code]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="text-muted-foreground">{order.country}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="h-4 w-4 text-primary" />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shipping > 0 ? `$${shipping.toFixed(2)}` : "TBD"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span>{tax > 0 ? `$${tax.toFixed(2)}` : "TBD"}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Shoes in This Order ({shoes.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {shoes.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No shoe items attached to this order.
            </p>
          ) : (
            shoes.map((shoe, idx) => {
              const imageUrl = getPocketBaseFileUrl(shoe, shoe.image);
              return (
                <div
                  key={shoe.id || idx}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={`${shoe.manufacturer} ${shoe.model}`}
                        width={64}
                        height={64}
                        className="h-16 w-16 rounded-lg border object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Footprints className="h-7 w-7" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">
                        {shoe.manufacturer} {shoe.model}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Size {shoe.size} ·{" "}
                        {shoe.service_type || shoe.serviceType || "Full Resole"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{shoe.status || "Ordered"}</Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
