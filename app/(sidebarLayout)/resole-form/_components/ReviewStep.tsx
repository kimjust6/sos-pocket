"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Edit2, Footprints, MapPin, ShieldCheck, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import {
  formatShoeSize,
  getServicePrice,
  ResoleStep,
  ResoleWizardFormValues,
} from "./resole-types";

interface ReviewStepProps {
  values: ResoleWizardFormValues;
  onEditStep: (step: ResoleStep) => void;
}

function ShoeThumbnail({ file }: { file?: File | null }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file instanceof File) {
      const nextUrl = URL.createObjectURL(file);
      setUrl(nextUrl);
      return () => URL.revokeObjectURL(nextUrl);
    }
    setUrl(null);
  }, [file]);

  if (url) {
    return (
      <img
        src={url}
        alt="Shoe photo"
        className="h-12 w-12 shrink-0 rounded-lg border object-cover"
      />
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
      <Footprints className="h-5 w-5" />
    </div>
  );
}

export function ReviewStep({ values, onEditStep }: ReviewStepProps) {
  return (
    <div className="space-y-6">
      {/* Shoes Review */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
          <div>
            <CardTitle className="text-lg">
              Shoes ({values.shoes.length}{" "}
              {values.shoes.length === 1 ? "pair" : "pairs"})
            </CardTitle>
            <CardDescription>
              Verify brands, sizes, and selected services
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(1)}
            className="gap-1.5 text-xs">
            <Edit2 className="h-3.5 w-3.5" />
            Edit Shoes
          </Button>
        </CardHeader>
        <CardContent className="divide-y pt-2">
          {values.shoes.map((shoe, idx) => {
            const brand =
              shoe.manufacturer === "Other"
                ? shoe.otherManufacturer || "Custom"
                : shoe.manufacturer;
            const price = getServicePrice(shoe.serviceType);
            const sizeText = formatShoeSize(shoe.size, shoe.sizeUnit || "EU");

            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <ShoeThumbnail
                    file={(shoe.imageFiles || [])[0] as File | undefined}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">
                      {brand} {shoe.model}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Size {sizeText} · {shoe.serviceType}
                    </p>
                    {Array.isArray(shoe.imageFiles) &&
                      shoe.imageFiles.length > 0 && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          {shoe.imageFiles.length}{" "}
                          {shoe.imageFiles.length === 1 ? "photo" : "photos"}{" "}
                          attached
                        </p>
                      )}
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  From ${price}
                </Badge>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Contact & Delivery Review */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
          <div>
            <CardTitle className="text-lg">Delivery &amp; Contact</CardTitle>
            <CardDescription>
              How we&apos;ll reach you and handle return delivery
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(2)}
            className="gap-1.5 text-xs">
            <Edit2 className="h-3.5 w-3.5" />
            Edit Delivery
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 sm:grid-cols-2 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Contact
            </p>
            <p className="font-medium">
              {values.fName} {values.lName}
            </p>
            <p className="text-muted-foreground">{values.email}</p>
            <p className="text-muted-foreground">{values.phone}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Delivery Method
            </p>
            <div className="flex items-center gap-1.5 font-medium">
              {values.deliveryType === "Shipping" ? (
                <>
                  <Truck className="h-4 w-4 text-primary" />
                  <span>Mail-In / Return Shipping</span>
                </>
              ) : (
                <>
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>Mississauga Workshop Pickup</span>
                </>
              )}
            </div>
            {values.deliveryType === "Shipping" ? (
              <p className="text-muted-foreground">
                {values.address}
                {values.apartment ? `, ${values.apartment}` : ""}
                <br />
                {values.city}, {values.province} {values.postal}
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">
                Drop-off and pickup instructions will be emailed within 24
                hours.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Inspection & Payment Reassurance */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium text-foreground">
            No payment due right now
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Once your shoes arrive at our workshop, we inspect the soles and
            rands and confirm your final quote before any work or billing
            begins.
          </p>
        </div>
      </div>
    </div>
  );
}
