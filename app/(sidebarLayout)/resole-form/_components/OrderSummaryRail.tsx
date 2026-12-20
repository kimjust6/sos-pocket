"use client";

import { FileThumbnail } from "@/components/shared/file-thumbnail";
import Spinner from "@/components/shared/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { resolveManufacturer } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Clock, MapPin, Truck } from "lucide-react";
import {
  formatShoeSize,
  getServicePrice,
  ResoleShoeFormItem,
  ResoleStep,
} from "./resole-types";

interface OrderSummaryRailProps {
  shoes: ResoleShoeFormItem[];
  deliveryType: "Shipping" | "Pickup";
  currentStep: ResoleStep;
  isSubmitting: boolean;
  onNext: () => void;
  onBack: () => void;
}

const PRIMARY_STEP_LABELS: Record<ResoleStep, string> = {
  1: "Continue to Delivery",
  2: "Review Order",
  3: "Submit Resole Order",
};

export function OrderSummaryRail({
  shoes,
  deliveryType,
  currentStep,
  isSubmitting,
  onNext,
  onBack,
}: OrderSummaryRailProps) {
  const estimatedSubtotal = shoes.reduce(
    (sum, s) => sum + getServicePrice(s.serviceType || ""),
    0
  );

  const primaryLabel = PRIMARY_STEP_LABELS[currentStep];

  return (
    <>
      {/* Desktop Sticky Rail */}
      <div className="hidden lg:block lg:sticky lg:top-8 space-y-4">
        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-gradient-summit-subtle pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">Order Summary</CardTitle>
              <Badge variant="outline" className="gap-1 font-normal text-xs">
                {deliveryType === "Shipping" ? (
                  <>
                    <Truck className="h-3 w-3" />
                    Shipping
                  </>
                ) : (
                  <>
                    <MapPin className="h-3 w-3" />
                    Pickup
                  </>
                )}
              </Badge>
            </div>
            <CardDescription>
              {shoes.length} {shoes.length === 1 ? "pair" : "pairs"} ·{" "}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> ~2-week turnaround
              </span>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-4">
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {shoes.map((shoe, idx) => {
                const brand = resolveManufacturer(
                  shoe.manufacturer,
                  shoe.otherManufacturer,
                  "Custom"
                );
                const price = getServicePrice(shoe.serviceType || "");
                const sizeText = formatShoeSize(
                  shoe.size || "",
                  shoe.sizeUnit || "EU"
                );
                const title =
                  brand || shoe.model
                    ? `${brand || ""} ${shoe.model || ""}`.trim()
                    : `Pair #${idx + 1}`;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileThumbnail
                        file={(shoe.imageFiles || [])[0] as File | undefined}
                        alt="Pair thumbnail"
                        className="h-9 w-9"
                        iconClassName="h-4 w-4"
                      />
                      <div className="min-w-0">
                        <p className="font-medium truncate">{title}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {[
                            sizeText ? `Size ${sizeText}` : null,
                            shoe.serviceType || "Select a service",
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-foreground">
                      {price > 0 ? `$${price}` : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t pt-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Estimated Subtotal</span>
                <span className="text-xl font-bold">
                  {estimatedSubtotal > 0 ? `From $${estimatedSubtotal}` : "$0"}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                No payment due now. Final quote confirmed after inspection.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="button"
                variant="gradient"
                size="lg"
                disabled={isSubmitting}
                onClick={onNext}
                className="w-full">
                {isSubmitting ? (
                  <Spinner />
                ) : (
                  <>
                    {primaryLabel}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isSubmitting}
                  onClick={onBack}
                  className="w-full gap-1.5">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <MobileOrderBar
        pairCount={shoes.length}
        estimatedSubtotal={estimatedSubtotal}
        currentStep={currentStep}
        primaryLabel={primaryLabel}
        isSubmitting={isSubmitting}
        onNext={onNext}
        onBack={onBack}
      />
    </>
  );
}

interface MobileOrderBarProps {
  pairCount: number;
  estimatedSubtotal: number;
  currentStep: ResoleStep;
  primaryLabel: string;
  isSubmitting: boolean;
  onNext: () => void;
  onBack: () => void;
}

function MobileOrderBar({
  pairCount,
  estimatedSubtotal,
  currentStep,
  primaryLabel,
  isSubmitting,
  onNext,
  onBack,
}: MobileOrderBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4 py-3 lg:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {currentStep > 1 && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isSubmitting}
              aria-label="Go back"
              onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <p className="text-[11px] text-muted-foreground">
              {pairCount} {pairCount === 1 ? "pair" : "pairs"} · Est.
            </p>
            <p className="text-base font-bold leading-tight">
              {estimatedSubtotal > 0 ? `From $${estimatedSubtotal}` : "$0"}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="gradient"
          size="default"
          disabled={isSubmitting}
          onClick={onNext}
          className="gap-1.5 px-5">
          {isSubmitting ? (
            <Spinner />
          ) : (
            <>
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
