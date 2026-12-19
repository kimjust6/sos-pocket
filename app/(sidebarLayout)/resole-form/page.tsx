"use client";

import {
  addressAtom,
  lastCreatedOrderAtom,
  shoeDetailsAtom,
} from "@/app/common/atoms/atoms";
import { IResoleInfo } from "@/app/common/data/interfaces";
import { getUserAddresses } from "@/app/common/services/address.service";
import {
  getCurrentUser,
  onAuthStateChange,
} from "@/app/common/services/pocketbase.service";
import { postResoleOrder } from "@/app/common/services/resole-order.service";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { DeliveryStep } from "./_components/DeliveryStep";
import { OrderSummaryRail } from "./_components/OrderSummaryRail";
import {
  emptyWizardShoe,
  formatShoeSize,
  parseStoredSize,
  ResoleStep,
  ResoleWizardFormValues,
  resoleWizardSchema,
} from "./_components/resole-types";
import { ReviewStep } from "./_components/ReviewStep";
import { ShoePairCard } from "./_components/ShoePairCard";
import { StepProgress } from "./_components/StepProgress";

export default function ResoleWizardPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [shoeDetails, setShoeDetails] = useAtom(shoeDetailsAtom);
  const [storedAddress, setStoredAddress] = useAtom(addressAtom);
  const [, setLastCreatedOrder] = useAtom(lastCreatedOrderAtom);

  const [currentStep, setCurrentStep] = useState<ResoleStep>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [expandedIndex, setExpandedIndex] = useState<number>(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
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

  const applyAddressRecord = (saved: any) => {
    setSelectedSavedAddressId(saved.id);
    if (!form.getValues("fName")) {
      form.setValue("fName", saved.first_name || "", { shouldValidate: true });
    }
    if (!form.getValues("lName")) {
      form.setValue("lName", saved.last_name || "", { shouldValidate: true });
    }
    if (!form.getValues("phone")) {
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
    const loadUserAndAddresses = async (u: any) => {
      setIsAuthenticated(Boolean(u?.id));
      if (u?.email && !form.getValues("email")) {
        form.setValue("email", u.email, { shouldDirty: true });
      }
      if (u?.id) {
        const res = await getUserAddresses();
        if (Array.isArray(res)) {
          setSavedAddresses(res);
          if (res.length > 0) {
            applyAddressRecord(res[0]);
          }
        }
      } else {
        setSavedAddresses([]);
        setSelectedSavedAddressId(null);
      }
    };

    loadUserAndAddresses(getCurrentUser());
    const unsubscribe = onAuthStateChange((_token, record) => {
      loadUserAndAddresses(record);
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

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

  const handleApplySavedAddress = (saved: any) => {
    setSelectedSavedAddressId(saved.id);
    form.setValue("fName", saved.first_name || "", { shouldValidate: true });
    form.setValue("lName", saved.last_name || "", { shouldValidate: true });
    form.setValue("phone", saved.phone || "", { shouldValidate: true });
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

  const handleAddressSaved = (saved: any, isEdit: boolean) => {
    setSavedAddresses((prev) =>
      isEdit
        ? prev.map((a) => (a.id === saved.id ? saved : a))
        : [saved, ...prev]
    );
    handleApplySavedAddress(saved);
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
      const files = (shoe.imageFiles || []).slice(0, 10);
      files.forEach((file) => {
        if (file instanceof File) {
          formData.append(`shoe_image_${idx}`, file);
        }
      });
    });

    const result = await postResoleOrder(formData);
    setIsSubmitting(false);

    if (result.status === "success" && result.data) {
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
        `/resole-form-3?orderId=${encodeURIComponent(result.data.id)}`
      );
    } else {
      toast({
        title: "Could not submit order",
        description: result.message || "Please try again.",
        variant: "destructive",
      });
    }
  };

  const stepHeading =
    currentStep === 1
      ? {
          title: "Start a Resole",
          subtitle:
            "Add each pair you're sending in and choose the repair service.",
        }
      : currentStep === 2
        ? {
            title: "Delivery & Contact",
            subtitle:
              "Choose mail-in shipping or local drop-off in Mississauga.",
          }
        : {
            title: "Review Your Order",
            subtitle:
              "Double-check your pairs and contact details before submitting.",
          };

  return (
    <div className="min-h-screen bg-muted/30 py-8 pb-28 px-4 sm:px-6 lg:pb-12">
      <div className="mx-auto max-w-6xl 3xl:max-w-[1400px] space-y-8">
        <StepProgress
          currentStep={currentStep}
          maxCompletedStep={maxCompletedStep}
          onStepSelect={goToStep}
        />

        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {stepHeading.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {stepHeading.subtitle}
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleNext();
            }}
            className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-5 lg:col-span-7">
              {currentStep === 1 && (
                <>
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <ShoePairCard
                        key={field.id}
                        index={index}
                        totalPairs={fields.length}
                        form={form}
                        isExpanded={expandedIndex === index}
                        onToggleExpand={() =>
                          setExpandedIndex((prev) =>
                            prev === index ? -1 : index
                          )
                        }
                        onDuplicate={() => handleDuplicatePair(index)}
                        onRemove={() => handleRemovePair(index)}
                      />
                    ))}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddPair}
                    className="w-full gap-2 border-dashed py-6 text-sm hover:bg-background">
                    <Plus className="h-4 w-4" />
                    Add Another Pair
                  </Button>
                </>
              )}

              {currentStep === 2 && (
                <DeliveryStep
                  form={form}
                  isAuthenticated={isAuthenticated}
                  savedAddresses={savedAddresses}
                  selectedSavedAddressId={selectedSavedAddressId}
                  onSelectAddress={handleApplySavedAddress}
                  onAddressSaved={handleAddressSaved}
                />
              )}

              {currentStep === 3 && (
                <ReviewStep values={watchedValues} onEditStep={goToStep} />
              )}
            </div>

            <div className="lg:col-span-5">
              <OrderSummaryRail
                shoes={watchedShoes}
                deliveryType={watchedDeliveryType}
                currentStep={currentStep}
                isSubmitting={isSubmitting}
                onNext={handleNext}
                onBack={handleBack}
              />
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
