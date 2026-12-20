"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { ResoleStep } from "./resole-types";

interface StepProgressProps {
  currentStep: ResoleStep;
  maxCompletedStep: number;
  onStepSelect: (step: ResoleStep) => void;
}

const STEPS: { step: ResoleStep; label: string; shortLabel: string }[] = [
  { step: 1, label: "Shoes & Service", shortLabel: "Shoes" },
  { step: 2, label: "Delivery & Contact", shortLabel: "Delivery" },
  { step: 3, label: "Review & Submit", shortLabel: "Review" },
];

export function StepProgress({
  currentStep,
  maxCompletedStep,
  onStepSelect,
}: StepProgressProps) {
  return (
    <nav aria-label="Resole order progress" className="w-full">
      <ol className="flex items-center justify-between text-sm">
        {STEPS.map((item, idx) => {
          const isCurrent = currentStep === item.step;
          const isCompleted =
            currentStep > item.step || maxCompletedStep >= item.step;
          const isClickable =
            item.step < currentStep || item.step <= maxCompletedStep;

          return (
            <li
              key={item.step}
              className={cn(
                "flex items-center",
                idx < STEPS.length - 1 && "flex-1"
              )}>
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepSelect(item.step)}
                className={cn(
                  "group flex items-center gap-2 rounded-full py-1 pr-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isCurrent && "font-semibold text-foreground",
                  !isCurrent &&
                    isClickable &&
                    "text-muted-foreground hover:text-foreground cursor-pointer",
                  !isCurrent &&
                    !isClickable &&
                    "text-muted-foreground/70 cursor-default"
                )}>
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    isCurrent && "bg-gradient-summit text-white shadow-sm",
                    !isCurrent && isCompleted && "bg-primary/15 text-primary",
                    !isCurrent &&
                      !isCompleted &&
                      "border border-border bg-background text-muted-foreground"
                  )}>
                  {!isCurrent && currentStep > item.step ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    item.step
                  )}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
              </button>

              {idx < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mx-2 h-0.5 flex-1 rounded-full transition-colors sm:mx-4",
                    currentStep > item.step
                      ? "bg-gradient-to-r from-primary to-highlight/70"
                      : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
