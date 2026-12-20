"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreVertical, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { AddressModal } from "@/components/shared/address-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { AddressesRecord } from "@/pocketbase-types";
import { deleteAddress } from "@/services/address.service";

interface AddressesViewProps {
  addresses: AddressesRecord[];
}

export function AddressesView({ addresses }: AddressesViewProps) {
  const [open, setOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<
    AddressesRecord | undefined
  >(undefined);
  const [deletingAddress, setDeletingAddress] =
    useState<AddressesRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleCreate = () => {
    setEditingAddress(undefined);
    setOpen(true);
  };

  const handleEdit = (address: AddressesRecord) => {
    setEditingAddress(address);
    setOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingAddress) return;
    setIsDeleting(true);
    const result = await deleteAddress(deletingAddress.id);
    setIsDeleting(false);

    if (result.success) {
      toast({ title: "Address deleted" });
      setDeletingAddress(null);
      router.refresh();
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Your Addresses</h1>
        <Button className="gap-2" onClick={handleCreate}>
          <Plus className="h-4 w-4" />
          Add Address
        </Button>
      </div>

      <AddressModal
        open={open}
        onOpenChange={(val) => {
          setOpen(val);
          if (!val) setEditingAddress(undefined);
        }}
        editingAddress={editingAddress}
        onSaved={() => router.refresh()}
      />

      <AlertDialog
        open={Boolean(deletingAddress)}
        onOpenChange={(val) => !val && setDeletingAddress(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete address?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              {deletingAddress?.street_line1 || "this address"} from your saved
              addresses.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {addresses.length === 0 ? (
          <Card className="col-span-full border-dashed">
            <CardContent className="flex flex-col items-center justify-center space-y-4 py-16 text-center">
              <div className="rounded-full bg-muted p-4">
                <MapPin className="h-10 w-10 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium">No saved addresses</h3>
                <p className="mx-auto mt-1 max-w-xs text-muted-foreground">
                  Add an address to speed up checkout for future orders.
                </p>
              </div>
              <Button variant="outline" className="mt-4" onClick={handleCreate}>
                Add New Address
              </Button>
            </CardContent>
          </Card>
        ) : (
          addresses.map((address) => (
            <Card key={address.id} className="group relative overflow-hidden">
              <CardContent className="p-6">
                <div className="absolute right-4 top-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(address)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setDeletingAddress(address)}>
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mb-1 font-semibold">
                  {address.first_name} {address.last_name}
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>{address.street_line1}</p>
                  {address.street_line2 && <p>{address.street_line2}</p>}
                  <p>
                    {address.city}, {address.province} {address.postal_code}
                  </p>
                  <p>{address.country}</p>
                  {address.phone && (
                    <p className="pt-2 text-xs">Phone: {address.phone}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
