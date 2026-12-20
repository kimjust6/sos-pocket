"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function TermsOfServiceDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="cursor-pointer font-medium text-foreground underline underline-offset-2">
          Terms of Service
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Terms of Service</DialogTitle>
          <DialogDescription>
            Summit Outdoor Store Resole Service
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            Shoes sent in for resoling should be clean and dry. Turnaround times
            are estimates (~2 weeks) and may vary with seasonal volume.
          </p>
          <p>
            If rand damage is discovered upon inspection, we will contact you
            before proceeding with additional repairs.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
