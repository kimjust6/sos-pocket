"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import { useFieldArray, useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { AddressesResponse } from "@/pocketbase-types";
import { getUserAddresses } from "@/services/address.service";
import { postResoleOrder } from "@/services/resole-order.service";
import {
  addressAtom,
  lastCreatedOrderAtom,
  shoeDetailsAtom,
} from "@/stores/atoms";
import { IResoleInfo } from "@/types";
import {
  emptyWizardShoe,
  formatShoeSize,
  parseStoredSize,
  ResoleStep,
  ResoleWizardFormValues,
  resoleWizardSchema,
} from "./resole-types";

export function useResoleWizard() {
  const router = useRouter();
  const { toast } = useToast();

  const [shoeDetails, setShoeDetails] = useAtom(shoeDetailsAtom);
  const [storedAddress, setStoredAddress] = useAtom(addressAtom);
  const [, setLastCreatedOrder] = useAtom(lastCreatedOrderAtom);

  const { user, isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState<ResoleStep>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [expandedIndex, setExpandedIndex] = useState<number>(0);
  const [savedAddresses, setSavedAddresses] = useState<AddressesResponse[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<
    string | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const applyAddressRecord = (
    saved: AddressesResponse,
    onlyEmptyContact = false
  ) => {
    setSelectedSavedAddressId(saved.id);
    if (!onlyEmptyContact || !form.getValues("fName")) {
      form.setValue("fName", saved.first_name || "", { shouldValidate: true });
    }
    if (!onlyEmptyContact || !form.getValues("lName")) {
      form.setValue("lName", saved.last_name || "", { shouldValidate: true });
    }
    if (!onlyEmptyContact || !form.getValues("phone")) {
      form.setValue("phone", saved.phone || "", { shouldValidate: true });
    }
    form.setValue("address", saved.street_line1 || "", {
      shouldValidate: true,
    });
    form.setValue("apartment", saved.street_line2 || "", {
      shouldValidate: true,
    });
    form.setValue("city", saved.city || "", { shouldValidate: true });
    form.setValue("province", saved.province || "", { shouldValidate: true });
    form.setValue("postal", (saved.postal_code || "").toUpperCase(), {
      shouldValidate: true,
    });
  };

  useEffect(() => {
    let cancelled = false;
    if (user?.email && !form.getValues("email")) {
      form.setValue("email", user.email, { shouldDirty: true });
    }
    if (user?.id) {
      getUserAddresses().then((res) => {
        if (cancelled || !res.success) return;
        setSavedAddresses(res.data);
        if (res.data.length > 0) {
          applyAddressRecord(res.data[0], true);
        }
      });
    } else {
      setSavedAddresses([]);
      setSelectedSavedAddressId(null);
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.email, form]);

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

  const handleApplySavedAddress = (saved: AddressesResponse) => {
    applyAddressRecord(saved, false);
  };

  const handleAddressSaved = (saved: AddressesResponse, isEdit: boolean) => {
    setSavedAddresses((prev) =>
      isEdit
        ? prev.map((a) => (a.id === saved.id ? saved : a))
        : [saved, ...prev]
    );
    applyAddressRecord(saved, false);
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

  const onSubmit = async (values: ResoleWizardFormValues) => {
    setIsSubmitting(true);

    const normalizedAddress = {
      fName: values.fName,
      lName: values.lName,
      email: values.email,
      phone: values.phone,
      address: values.deliveryType === "Shipping" ? values.address || "" : "",
      apartment:
        values.deliveryType === "Shipping" ? values.apartment || "" : "",
      city: values.deliveryType === "Shipping" ? values.city || "" : "",
      province: values.deliveryType === "Shipping" ? values.province || "" : "",
      postal: values.deliveryType === "Shipping" ? values.postal || "" : "",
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
    if (values.deliveryType === "Shipping" && selectedSavedAddressId) {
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

  const handleNext = async () => {
    if (currentStep === 1) {
      const valid = await form.trigger("shoes");
      if (!valid) {
        const errors = form.formState.errors.shoes;
        if (Array.isArray(errors)) {
          const firstBadIndex = errors.findIndex(Boolean);
          if (firstBadIndex !== -1) {
            setExpandedIndex(firstBadIndex);
          }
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
      return;
    }

    if (currentStep === 2) {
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

      const fieldsToValidate: (keyof ResoleWizardFormValues)[] =
        watchedDeliveryType === "Shipping"
          ? [
              "deliveryType",
              "fName",
              "lName",
              "email",
              "phone",
              "address",
              "city",
              "province",
              "postal",
            ]
          : ["deliveryType", "fName", "lName", "email", "phone"];

      const valid = await form.trigger(fieldsToValidate);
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
      return;
    }

    if (currentStep === 3) {
      await form.handleSubmit(onSubmit)();
    }
  };

  const handleBack = () => {
    if (currentStep === 2) goToStep(1);
    else if (currentStep === 3) goToStep(2);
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
