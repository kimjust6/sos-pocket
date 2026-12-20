"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import { useFieldArray, useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { AddressesResponse, UsersResponse } from "@/pocketbase-types";
import { addressAtom, shoeDetailsAtom } from "@/stores/atoms";
import { IResoleInfo } from "@/types";
import {
  emptyWizardShoe,
  formatShoeSize,
  parseStoredSize,
  ResoleStep,
  ResoleWizardFormValues,
  resoleWizardSchema,
} from "./resole-types";
import { useResoleAddresses } from "./use-resole-addresses";
import { useResoleSubmission } from "./use-resole-submission";

const DELIVERY_STEP_FIELDS: Record<
  "Shipping" | "Pickup",
  (keyof ResoleWizardFormValues)[]
> = {
  Shipping: [
    "deliveryType",
    "fName",
    "lName",
    "email",
    "phone",
    "address",
    "city",
    "province",
    "postal",
  ],
  Pickup: ["deliveryType", "fName", "lName", "email", "phone"],
};

interface UseResoleWizardOptions {
  initialUser?: UsersResponse | null;
  initialAddresses?: AddressesResponse[];
}

export function useResoleWizard({
  initialUser,
  initialAddresses,
}: UseResoleWizardOptions = {}) {
  const { toast } = useToast();

  const [shoeDetails, setShoeDetails] = useAtom(shoeDetailsAtom);
  const [storedAddress, setStoredAddress] = useAtom(addressAtom);

  const { user, isAuthenticated } = useAuth(initialUser);
  const [currentStep, setCurrentStep] = useState<ResoleStep>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [expandedIndex, setExpandedIndex] = useState<number>(0);

  const initialShoes =
    shoeDetails.shoes && shoeDetails.shoes.length > 0
      ? shoeDetails.shoes.map((s) => {
          const parsed = parseStoredSize(s.size || "");
          return {
            manufacturer: s.manufacturer || "",
            otherManufacturer: s.otherManufacturer || "",
            model: s.model || "",
            size: parsed.size,
            sizeUnit: parsed.sizeUnit,
            serviceType: s.serviceType || "",
            imageFiles: [],
          };
        })
      : [emptyWizardShoe];

  const form = useForm<ResoleWizardFormValues>({
    resolver: zodResolver(resoleWizardSchema),
    mode: "onBlur",
    defaultValues: {
      shoes: initialShoes,
      deliveryType: "Shipping",
      fName: storedAddress.fName || "",
      lName: storedAddress.lName || "",
      email: storedAddress.email || "",
      phone: storedAddress.phone || "",
      address: storedAddress.address || "",
      apartment: storedAddress.apartment || "",
      city: storedAddress.city || "",
      province: storedAddress.province || "",
      postal: storedAddress.postal || "",
    },
  });

  const { fields, append, remove, insert } = useFieldArray({
    name: "shoes",
    control: form.control,
  });

  const {
    savedAddresses,
    selectedSavedAddressId,
    isLoadingAddresses,
    handleApplySavedAddress,
    handleAddressSaved,
  } = useResoleAddresses(form, user?.id, user?.email, initialAddresses);

  const { isSubmitting, submitOrder } = useResoleSubmission();

  const watchedShoes = form.watch("shoes");
  const watchedDeliveryType = form.watch("deliveryType");
  const watchedValues = form.watch();

  const persistShoesToAtom = (shoes: ResoleWizardFormValues["shoes"]) => {
    const serializable: IResoleInfo[] = shoes.map((s) => ({
      manufacturer: s.manufacturer,
      otherManufacturer: s.otherManufacturer || "",
      model: s.model,
      size: formatShoeSize(s.size, s.sizeUnit),
      serviceType: s.serviceType,
      image: "",
    }));
    setShoeDetails({ shoes: serializable });
  };

  const persistAddressToAtom = (values: ResoleWizardFormValues) => {
    setStoredAddress({
      fName: values.fName,
      lName: values.lName,
      email: values.email,
      phone: values.phone,
      address: values.address || "",
      apartment: values.apartment || "",
      city: values.city || "",
      province: values.province || "",
      postal: values.postal || "",
    });
  };

  const handleAddPair = () => {
    append({ ...emptyWizardShoe });
    setExpandedIndex(fields.length);
  };

  const handleDuplicatePair = (index: number) => {
    const source = form.getValues(`shoes.${index}`);
    insert(index + 1, {
      ...source,
      imageFiles: [],
    });
    setExpandedIndex(index + 1);
  };

  const handleRemovePair = (index: number) => {
    remove(index);
    setExpandedIndex((prev) => {
      if (prev === index) return Math.max(0, index - 1);
      if (prev > index) return prev - 1;
      return prev;
    });
  };

  const goToStep = (step: ResoleStep) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const advanceFromShoesStep = async () => {
    const valid = await form.trigger("shoes");
    if (!valid) {
      const errors = form.formState.errors.shoes;
      if (Array.isArray(errors)) {
        const firstBadIndex = errors.findIndex(Boolean);
        if (firstBadIndex !== -1) setExpandedIndex(firstBadIndex);
      }
      toast({
        title: "Complete your shoe details",
        description: "Please fill in all required fields for each pair.",
        variant: "destructive",
      });
      return;
    }
    persistShoesToAtom(form.getValues("shoes"));
    setMaxCompletedStep((prev) => Math.max(prev, 1));
    goToStep(2);
  };

  const advanceFromDeliveryStep = async () => {
    if (watchedDeliveryType === "Shipping") {
      if (!isAuthenticated) {
        toast({
          title: "Sign in required for shipping",
          description:
            "Please sign in to select or add a shipping address, or choose Mississauga Pickup.",
          variant: "destructive",
        });
        return;
      }
      if (!selectedSavedAddressId) {
        toast({
          title: "Select a shipping address",
          description:
            "Please choose an existing address or add a new one to your account.",
          variant: "destructive",
        });
        return;
      }
    }

    const valid = await form.trigger(DELIVERY_STEP_FIELDS[watchedDeliveryType]);
    if (!valid) {
      toast({
        title: "Check your contact & delivery details",
        description: "Please fix the highlighted fields before continuing.",
        variant: "destructive",
      });
      return;
    }
    persistAddressToAtom(form.getValues());
    setMaxCompletedStep((prev) => Math.max(prev, 2));
    goToStep(3);
  };

  const stepHandlers: Record<ResoleStep, () => Promise<void>> = {
    1: advanceFromShoesStep,
    2: advanceFromDeliveryStep,
    3: () =>
      form.handleSubmit((values) =>
        submitOrder(values, selectedSavedAddressId)
      )(),
  };

  const handleNext = () => stepHandlers[currentStep]();

  const handleBack = () => {
    if (currentStep > 1) {
      goToStep((currentStep - 1) as ResoleStep);
    }
  };

  return {
    form,
    fields,
    currentStep,
    maxCompletedStep,
    expandedIndex,
    setExpandedIndex,
    isAuthenticated,
    savedAddresses,
    selectedSavedAddressId,
    isLoadingAddresses,
    isSubmitting,
    watchedShoes,
    watchedDeliveryType,
    watchedValues,
    goToStep,
    handleNext,
    handleBack,
    handleAddPair,
    handleDuplicatePair,
    handleRemovePair,
    handleApplySavedAddress,
    handleAddressSaved,
  };
}
