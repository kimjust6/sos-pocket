"use client";

import { useMemo, useState } from "react";
import {
  AddressForm,
  AddressFormValues,
} from "@/components/shared/address-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  AddressesRecord,
  AddressesResponse,
  AddressesTypeOptions,
} from "@/pocketbase-types";
import { createAddress, updateAddress } from "@/services/address.service";
import { ActionResult } from "@/types";

interface AddressModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress?: AddressesResponse | null;
  defaultContact?: {
    fName?: string;
    lName?: string;
    phone?: string;
  };
  onSave?: (
    payload: Partial<AddressesRecord>,
    existingId?: string
  ) => Promise<ActionResult<AddressesResponse>>;
  onSaved: (savedRecord: AddressesResponse) => void;
}

export function AddressModal({
  open,
  onOpenChange,
  editingAddress,
  defaultContact,
  onSave,
  onSaved,
}: AddressModalProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const initialData = useMemo(() => {
    if (editingAddress) return editingAddress;
    return {
      first_name: defaultContact?.fName || "",
      last_name: defaultContact?.lName || "",
      phone: defaultContact?.phone || "",
    };
  }, [editingAddress, defaultContact]);

  const handleSave = async (values: AddressFormValues) => {
    setIsSaving(true);
    const payload = {
      ...values,
      type: AddressesTypeOptions.shipping,
      postal_code: values.postal_code.trim().toUpperCase(),
    };

    const res = onSave
      ? await onSave(payload, editingAddress?.id)
      : editingAddress?.id
        ? await updateAddress(editingAddress.id, payload)
        : await createAddress(payload);

    setIsSaving(false);

    if (res.success && res.data) {
      toast({
        title: editingAddress ? "Address updated" : "Address added",
        description: `${payload.street_line1}, ${payload.city}`,
      });
      onSaved(res.data);
      onOpenChange(false);
    } else {
      toast({
        title: "Could not save address",
        description: res.error || "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingAddress ? "Edit Shipping Address" : "Add Shipping Address"}
          </DialogTitle>
          <DialogDescription>
            {editingAddress
              ? "Update this saved address in your account."
              : "Save a new return shipping address to your account."}
          </DialogDescription>
        </DialogHeader>

        <AddressForm
          initialData={initialData}
          onSubmit={handleSave}
          onCancel={() => onOpenChange(false)}
          isSubmitting={isSaving}
          submitLabel={editingAddress ? "Save Changes" : "Save Address"}
        />
      </DialogContent>
    </Dialog>
  );
}
