"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import { useToast } from "@/components/ui/use-toast";
import { postResoleOrder } from "@/services/resole-order.service";
import { lastCreatedOrderAtom, shoeDetailsAtom } from "@/stores/atoms";
import { IResoleInfo } from "@/types";
import { formatShoeSize, ResoleWizardFormValues } from "./resole-types";

function buildOrderFormData(
  values: ResoleWizardFormValues,
  selectedSavedAddressId: string | null
): FormData {
  const isShipping = values.deliveryType === "Shipping";
  const normalizedAddress = {
    fName: values.fName,
    lName: values.lName,
    email: values.email,
    phone: values.phone,
    address: isShipping ? values.address || "" : "",
    apartment: isShipping ? values.apartment || "" : "",
    city: isShipping ? values.city || "" : "",
    province: isShipping ? values.province || "" : "",
    postal: isShipping ? values.postal || "" : "",
  };

  const formattedShoes: IResoleInfo[] = values.shoes.map((s) => ({
    manufacturer: s.manufacturer,
    otherManufacturer: s.otherManufacturer || "",
    model: s.model,
    size: formatShoeSize(s.size, s.sizeUnit),
    serviceType: s.serviceType,
    image: "",
  }));

  const formData = new FormData();
  formData.append("address", JSON.stringify(normalizedAddress));
  formData.append("shoes", JSON.stringify(formattedShoes));
  formData.append("deliveryType", values.deliveryType);
  if (isShipping && selectedSavedAddressId) {
    formData.append("selectedAddressId", selectedSavedAddressId);
  }
  values.shoes.forEach((shoe, idx) => {
    const files = (shoe.imageFiles || []).slice(0, 5);
    files.forEach((file) => {
      if (file instanceof File) {
        formData.append(`shoe_image_${idx}`, file);
      }
    });
  });

  return formData;
}

export function useResoleSubmission() {
  const router = useRouter();
  const { toast } = useToast();
  const setShoeDetails = useSetAtom(shoeDetailsAtom);
  const setLastCreatedOrder = useSetAtom(lastCreatedOrderAtom);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitOrder = async (
    values: ResoleWizardFormValues,
    selectedSavedAddressId: string | null
  ) => {
    setIsSubmitting(true);
    const formData = buildOrderFormData(values, selectedSavedAddressId);
    const result = await postResoleOrder(formData);
    setIsSubmitting(false);

    if (result.success) {
      setLastCreatedOrder(result.data);
      setShoeDetails({
        shoes: [
          {
            size: "",
            manufacturer: "",
            otherManufacturer: "",
            model: "",
            serviceType: "",
            image: "",
          },
        ],
      });
      router.push(
        `/resole-form/confirmation?orderId=${encodeURIComponent(
          result.data.id
        )}`
      );
    } else {
      toast({
        title: "Could not submit order",
        description: result.error || "Please try again.",
        variant: "destructive",
      });
    }
  };

  return { isSubmitting, submitOrder };
}
