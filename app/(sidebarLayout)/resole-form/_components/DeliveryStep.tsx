"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AddressesResponse } from "@/pocketbase-types";
import { cn } from "@/lib/utils";
import { Check, Clock, MapPin, Truck } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ResoleWizardFormValues } from "./resole-types";
import { SavedAddressSection } from "./SavedAddressSection";

interface DeliveryStepProps {
  form: Pick<
    UseFormReturn<ResoleWizardFormValues>,
    "control" | "watch" | "getValues" | "setValue" | "clearErrors"
  >;
  isAuthenticated: boolean;
  savedAddresses: AddressesResponse[];
  selectedSavedAddressId: string | null;
  onSelectAddress: (saved: AddressesResponse) => void;
  onAddressSaved: (saved: AddressesResponse, isEdit: boolean) => void;
}

const DELIVERY_OPTIONS = [
  {
    value: "Shipping" as const,
    label: "Ship to Me",
    subtitle: "Canada-wide mail-in & return",
    tooltip:
      "We'll email shipping instructions after review and return your resoled shoes to your address.",
    icon: Truck,
    clearAddressErrors: false,
  },
  {
    value: "Pickup" as const,
    label: "Mississauga Pickup",
    subtitle: "Local workshop drop-off & pickup",
    tooltip:
      "Save on shipping by dropping off and picking up directly at our Mississauga workshop.",
    icon: MapPin,
    clearAddressErrors: true,
  },
];

export function DeliveryStep({
  form,
  isAuthenticated,
  savedAddresses,
  selectedSavedAddressId,
  onSelectAddress,
  onAddressSaved,
}: DeliveryStepProps) {
  const deliveryType = form.watch("deliveryType");

  return (
    <div className="space-y-6">
      {/* Delivery Method Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            How would you like to send &amp; receive your shoes?
          </CardTitle>
          <CardDescription>
            Choose mail-in shipping anywhere in Canada or local drop-off in
            Mississauga.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <TooltipProvider delayDuration={150}>
            <div
              role="radiogroup"
              aria-label="Delivery method"
              className="grid gap-3 sm:grid-cols-2">
              {DELIVERY_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = deliveryType === option.value;
                return (
                  <Tooltip key={option.value}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => {
                          form.setValue("deliveryType", option.value);
                          if (option.clearAddressErrors) {
                            form.clearErrors([
                              "address",
                              "city",
                              "province",
                              "postal",
                            ]);
                          }
                        }}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isSelected
                            ? "border-primary bg-primary/[0.04] ring-1 ring-primary shadow-sm"
                            : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                        )}>
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                            )}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">
                              {option.label}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {option.subtitle}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/40"
                          )}>
                          {isSelected && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="max-w-[240px] p-3 text-xs leading-relaxed">
                      {option.tooltip}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>

          {deliveryType === "Pickup" && (
            <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3.5 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-primary mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">
                  Mississauga Workshop Drop-off
                </p>
                <p className="text-xs text-muted-foreground">
                  No return street address is needed. We&apos;ll email you exact
                  drop-off instructions and workshop hours within 24 hours.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contact Details</CardTitle>
          <CardDescription>
            How should we send order updates and notify you when your shoes are
            ready?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="fName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Alex"
                      autoComplete="given-name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Honnold"
                      autoComplete="family-name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="(416) 555-0199"
                      autoComplete="tel"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {deliveryType === "Shipping" && (
        <SavedAddressSection
          isAuthenticated={isAuthenticated}
          savedAddresses={savedAddresses}
          selectedSavedAddressId={selectedSavedAddressId}
          defaultContact={{
            fName: form.getValues("fName"),
            lName: form.getValues("lName"),
            phone: form.getValues("phone"),
          }}
          onSelectAddress={onSelectAddress}
          onAddressSaved={onAddressSaved}
        />
      )}
    </div>
  );
}
