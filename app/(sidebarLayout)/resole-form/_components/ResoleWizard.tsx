"use client";

import { Plus } from "lucide-react";
import { AddressesResponse, UsersResponse } from "@/pocketbase-types";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { DeliveryStep } from "./DeliveryStep";
import { OrderSummaryRail } from "./OrderSummaryRail";
import { ResoleStep } from "./resole-types";
import { ReviewStep } from "./ReviewStep";
import { ShoePairCard } from "./ShoePairCard";
import { StepProgress } from "./StepProgress";
import { useResoleWizard } from "./use-resole-wizard";

const STEP_HEADINGS: Record<ResoleStep, { title: string; subtitle: string }> = {
  1: {
    title: "Start a Resole",
    subtitle: "Add each pair you're sending in and choose the repair service.",
  },
  2: {
    title: "Delivery & Contact",
    subtitle: "Choose mail-in shipping or local drop-off in Mississauga.",
  },
  3: {
    title: "Review Your Order",
    subtitle: "Double-check your pairs and contact details before submitting.",
  },
};

interface ResoleWizardProps {
  initialUser?: UsersResponse | null;
  initialAddresses?: AddressesResponse[];
}

export function ResoleWizard({
  initialUser,
  initialAddresses,
}: ResoleWizardProps) {
  const {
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
  } = useResoleWizard({ initialUser, initialAddresses });

  const stepHeading = STEP_HEADINGS[currentStep];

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
                  isAuthenticated={isAuthenticated}
                  savedAddresses={savedAddresses}
                  selectedSavedAddressId={selectedSavedAddressId}
                  isLoadingAddresses={isLoadingAddresses}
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
