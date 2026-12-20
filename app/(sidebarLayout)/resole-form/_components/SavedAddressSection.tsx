"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, LogIn, MapPin, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AddressesResponse } from "@/pocketbase-types";
import { AddressModal } from "@/components/shared/address-modal";

interface SavedAddressSectionProps {
  isAuthenticated: boolean;
  savedAddresses: AddressesResponse[];
  selectedSavedAddressId: string | null;
  isLoadingAddresses?: boolean;
  defaultContact: {
    fName?: string;
    lName?: string;
    phone?: string;
  };
  onSelectAddress: (saved: AddressesResponse) => void;
  onAddressSaved: (saved: AddressesResponse, isEdit: boolean) => void;
}

export function SavedAddressSection({
  isAuthenticated,
  savedAddresses,
  selectedSavedAddressId,
  isLoadingAddresses = false,
  defaultContact,
  onSelectAddress,
  onAddressSaved,
}: SavedAddressSectionProps) {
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
    <>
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
          ) : isLoadingAddresses ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="rounded-lg border p-4 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                  <Skeleton className="h-3 w-36" />
                </div>
              ))}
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

      <AddressModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        editingAddress={editingAddress}
        defaultContact={defaultContact}
        onSaved={(saved) => onAddressSaved(saved, Boolean(editingAddress))}
      />
    </>
  );
}
