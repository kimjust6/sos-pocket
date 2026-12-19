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
import { Check, Clock, LogIn, MapPin, Pencil, Plus, Truck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { AddressModal } from "./AddressModal";
import { ResoleWizardFormValues } from "./resole-types";

interface DeliveryStepProps {
  form: UseFormReturn<ResoleWizardFormValues>;
  isAuthenticated: boolean;
  savedAddresses: AddressesResponse[];
  selectedSavedAddressId: string | null;
  onSelectAddress: (saved: AddressesResponse) => void;
  onAddressSaved: (saved: AddressesResponse, isEdit: boolean) => void;
}

export function DeliveryStep({
  form,
  isAuthenticated,
  savedAddresses,
  selectedSavedAddressId,
  onSelectAddress,
  onAddressSaved,
}: DeliveryStepProps) {
  const deliveryType = form.watch("deliveryType");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] =
    useState<AddressesResponse | null>(null);

  const openAddModal = () => {
    setEditingAddress(null);
    setModalOpen(true);
  };

  const openEditModal = (addr: AddressesResponse, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAddress(addr);
    setModalOpen(true);
  };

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
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryType === "Shipping"}
                    onClick={() => form.setValue("deliveryType", "Shipping")}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      deliveryType === "Shipping"
                        ? "border-primary bg-primary/[0.04] ring-1 ring-primary shadow-sm"
                        : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                    )}>
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          deliveryType === "Shipping"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}>
                        <Truck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Ship to Me</p>
                        <p className="text-xs text-muted-foreground">
                          Canada-wide mail-in &amp; return
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        deliveryType === "Shipping"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      )}>
                      {deliveryType === "Shipping" && (
                        <Check className="h-2.5 w-2.5" />
                      )}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="max-w-[240px] p-3 text-xs leading-relaxed">
                  We&apos;ll email shipping instructions after review and return
                  your resoled shoes to your address.
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryType === "Pickup"}
                    onClick={() => {
                      form.setValue("deliveryType", "Pickup");
                      form.clearErrors([
                        "address",
                        "city",
                        "province",
                        "postal",
                      ]);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      deliveryType === "Pickup"
                        ? "border-primary bg-primary/[0.04] ring-1 ring-primary shadow-sm"
                        : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                    )}>
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          deliveryType === "Pickup"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}>
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">
                          Mississauga Pickup
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Local workshop drop-off &amp; pickup
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        deliveryType === "Pickup"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      )}>
                      {deliveryType === "Pickup" && (
                        <Check className="h-2.5 w-2.5" />
                      )}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="max-w-[240px] p-3 text-xs leading-relaxed">
                  Save on shipping by dropping off and picking up directly at
                  our Mississauga workshop.
                </TooltipContent>
              </Tooltip>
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

      {/* Account Return Shipping Address Selector */}
      {deliveryType === "Shipping" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Return Shipping Address</CardTitle>
              <CardDescription>
                Select a saved address from your account, edit one, or add a new
                address.
              </CardDescription>
            </div>
            {isAuthenticated && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openAddModal}
                className="shrink-0 gap-1.5">
                <Plus className="h-4 w-4" />
                Add Address
              </Button>
            )}
          </CardHeader>

          <CardContent>
            {!isAuthenticated ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 p-6 text-center space-y-3">
                <MapPin className="h-7 w-7 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Sign in to select a shipping address
                  </p>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Shipping addresses must be selected from or saved to your
                    account. You can also choose Mississauga Pickup above.
                  </p>
                </div>
                <Button asChild size="sm" className="gap-1.5">
                  <Link href="/auth/login">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Link>
                </Button>
              </div>
            ) : savedAddresses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 p-6 text-center space-y-3">
                <MapPin className="h-7 w-7 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">No saved addresses yet</p>
                  <p className="text-xs text-muted-foreground">
                    Add a shipping address to your account to continue.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={openAddModal}
                  className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add Shipping Address
                </Button>
              </div>
            ) : (
              <div
                role="radiogroup"
                aria-label="Saved shipping addresses"
                className="grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => {
                  const isSelected = selectedSavedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      role="radio"
                      tabIndex={0}
                      aria-checked={isSelected}
                      onClick={() => onSelectAddress(addr)}
                      onKeyDown={(e) => {
                        if (e.key === " " || e.key === "Enter") {
                          e.preventDefault();
                          onSelectAddress(addr);
                        }
                      }}
                      className={cn(
                        "group relative flex cursor-pointer flex-col justify-between rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "border-primary bg-primary/[0.04] ring-1 ring-primary shadow-sm"
                          : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                      )}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold truncate">
                            {addr.first_name} {addr.last_name}
                          </p>
                          <p className="text-xs text-foreground/90 truncate">
                            {addr.street_line1}
                            {addr.street_line2 ? `, ${addr.street_line2}` : ""}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {addr.city}, {addr.province}{" "}
                            {(addr.postal_code || "").toUpperCase()}
                          </p>
                          {addr.phone && (
                            <p className="text-xs text-muted-foreground">
                              {addr.phone}
                            </p>
                          )}
                        </div>

                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border mt-0.5",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/40"
                          )}>
                          {isSelected && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </div>

                      <div className="mt-3 pt-2 border-t border-border/60 flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={(e) => openEditModal(addr, e)}
                          className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground">
                          <Pencil className="h-3 w-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <AddressModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        editingAddress={editingAddress}
        defaultContact={{
          fName: form.getValues("fName"),
          lName: form.getValues("lName"),
          phone: form.getValues("phone"),
        }}
        onSaved={(saved) => onAddressSaved(saved, Boolean(editingAddress))}
      />
    </div>
  );
}
