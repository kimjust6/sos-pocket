"use client";

import Spinner from "@/components/shared/spinner";
import { provinces } from "@/lib/constants";
import { createAddress, updateAddress } from "@/services/address.service";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { AddressesResponse, AddressesTypeOptions } from "@/pocketbase-types";
import { useEffect, useState } from "react";

const CANADIAN_POSTAL_REGEX =
  /^[ABCEGHJ-NPRSTVXY][0-9][ABCEGHJ-NPRSTV-Z][ -]?[0-9][ABCEGHJ-NPRSTV-Z][0-9]$/i;

interface AddressModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress?: AddressesResponse | null;
  defaultContact?: {
    fName?: string;
    lName?: string;
    phone?: string;
  };
  onSaved: (savedRecord: AddressesResponse) => void;
}

export function AddressModal({
  open,
  onOpenChange,
  editingAddress,
  defaultContact,
  onSaved,
}: AddressModalProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [street1, setStreet1] = useState("");
  const [street2, setStreet2] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postal, setPostal] = useState("");

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingAddress) {
      setFirstName(editingAddress.first_name || "");
      setLastName(editingAddress.last_name || "");
      setPhone(editingAddress.phone || "");
      setStreet1(editingAddress.street_line1 || "");
      setStreet2(editingAddress.street_line2 || "");
      setCity(editingAddress.city || "");
      setProvince(editingAddress.province || "");
      setPostal(editingAddress.postal_code || "");
    } else {
      setFirstName(defaultContact?.fName || "");
      setLastName(defaultContact?.lName || "");
      setPhone(defaultContact?.phone || "");
      setStreet1("");
      setStreet2("");
      setCity("");
      setProvince("");
      setPostal("");
    }
  }, [open, editingAddress, defaultContact]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = "First name is required.";
    if (!lastName.trim()) next.lastName = "Last name is required.";
    if (phone.trim().length < 10)
      next.phone = "Valid phone number is required.";
    if (!street1.trim()) next.street1 = "Street address is required.";
    if (city.trim().length < 2) next.city = "City is required.";
    if (!province) next.province = "Province is required.";
    if (!CANADIAN_POSTAL_REGEX.test(postal.trim())) {
      next.postal = "Enter a valid Canadian postal code.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    const payload = {
      type: AddressesTypeOptions.shipping,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone: phone.trim(),
      street_line1: street1.trim(),
      street_line2: street2.trim(),
      city: city.trim(),
      province,
      postal_code: postal.trim().toUpperCase(),
      country: "Canada",
    };

    const res = editingAddress?.id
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

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-fname">First Name</Label>
              <Input
                id="addr-fname"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Alex"
              />
              {errors.firstName && (
                <p className="text-xs text-destructive">{errors.firstName}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-lname">Last Name</Label>
              <Input
                id="addr-lname"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Honnold"
              />
              {errors.lastName && (
                <p className="text-xs text-destructive">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-phone">Phone</Label>
            <Input
              id="addr-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(416) 555-0199"
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-street1">Street Address</Label>
            <Input
              id="addr-street1"
              value={street1}
              onChange={(e) => setStreet1(e.target.value)}
              placeholder="123 Summit Ave"
            />
            {errors.street1 && (
              <p className="text-xs text-destructive">{errors.street1}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-street2">Apt / Unit (Optional)</Label>
              <Input
                id="addr-street2"
                value={street2}
                onChange={(e) => setStreet2(e.target.value)}
                placeholder="Unit 4B"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-city">City</Label>
              <Input
                id="addr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mississauga"
              />
              {errors.city && (
                <p className="text-xs text-destructive">{errors.city}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Province</Label>
              <Select value={province} onValueChange={setProvince}>
                <SelectTrigger>
                  <SelectValue placeholder="Select province" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {provinces.map((p) => (
                      <SelectItem key={p.code} value={p.code}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.province && (
                <p className="text-xs text-destructive">{errors.province}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-postal">Postal Code</Label>
              <Input
                id="addr-postal"
                value={postal}
                onChange={(e) => {
                  const raw = e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 6);
                  setPostal(
                    raw.length > 3 ? `${raw.slice(0, 3)} ${raw.slice(3)}` : raw
                  );
                }}
                placeholder="L5B 2T4"
              />
              {errors.postal && (
                <p className="text-xs text-destructive">{errors.postal}</p>
              )}
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <Spinner />
              ) : editingAddress ? (
                "Save Changes"
              ) : (
                "Save Address"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
