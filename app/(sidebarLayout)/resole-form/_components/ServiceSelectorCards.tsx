"use client";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Check, Info } from "lucide-react";
import { SERVICE_OPTIONS } from "./resole-types";

interface ServiceSelectorCardsProps {
  value: string;
  onChange: (value: string) => void;
}

export function ServiceSelectorCards({
  value,
  onChange,
}: ServiceSelectorCardsProps) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-2">
        <div
          role="radiogroup"
          aria-label="Service type"
          className="grid gap-3 sm:grid-cols-2">
          {SERVICE_OPTIONS.map((service) => {
            const isSelected = value === service.name;
            return (
              <Tooltip key={service.name}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChange(service.name)}
                    className={cn(
                      "relative flex cursor-pointer flex-col justify-between rounded-lg border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-gradient-summit-subtle ring-1 ring-primary shadow-sm"
                        : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
                    )}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug text-foreground">
                        {service.name}
                      </span>
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors mt-0.5",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/40"
                        )}>
                        {isSelected && <Check className="h-2.5 w-2.5" />}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Starting at
                      </span>
                      <Badge
                        variant={isSelected ? "highlight" : "secondary"}
                        className="font-semibold">
                        ${service.price}
                      </Badge>
                    </div>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="max-w-[230px] space-y-1 p-3 text-xs">
                  <p className="font-semibold text-foreground">
                    {service.tagline}
                  </p>
                  <p className="leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 shrink-0 text-highlight" />
          Not sure if you need rand repair? Upload a toe photo below and
          we&apos;ll confirm upon inspection.
        </p>
      </div>
    </TooltipProvider>
  );
}
