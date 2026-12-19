"use client";

import { shoeManufacturers } from "@/app/common/data/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Copy,
  Footprints,
  Ruler,
  Tag,
  Trash2,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { MultiImageDropzone } from "./MultiImageDropzone";
import { ServiceSelectorCards } from "./ServiceSelectorCards";
import {
  formatShoeSize,
  getServicePrice,
  ResoleWizardFormValues,
} from "./resole-types";

interface ShoePairCardProps {
  index: number;
  totalPairs: number;
  form: UseFormReturn<ResoleWizardFormValues>;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function ShoePairCard({
  index,
  totalPairs,
  form,
  isExpanded,
  onToggleExpand,
  onDuplicate,
  onRemove,
}: ShoePairCardProps) {
  const manufacturer = form.watch(`shoes.${index}.manufacturer`);
  const otherManufacturer = form.watch(`shoes.${index}.otherManufacturer`);
  const model = form.watch(`shoes.${index}.model`);
  const size = form.watch(`shoes.${index}.size`);
  const sizeUnit = form.watch(`shoes.${index}.sizeUnit`) || "EU";
  const serviceType = form.watch(`shoes.${index}.serviceType`);
  const imageFiles = (form.watch(`shoes.${index}.imageFiles`) || []) as File[];
  const firstImage = imageFiles[0];

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (firstImage instanceof File) {
      const url = URL.createObjectURL(firstImage);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [firstImage]);

  const pairPrice = getServicePrice(serviceType || "");
  const displayBrand =
    manufacturer === "Other"
      ? otherManufacturer?.trim() || "Custom Brand"
      : manufacturer;
  const formattedSize = formatShoeSize(size || "", sizeUnit);
  const hasSummary = Boolean(displayBrand || model);

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-sm">
      <CardHeader
        className={cn(
          "flex flex-row items-center justify-between gap-3 py-4",
          isExpanded && "border-b bg-muted/20"
        )}>
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Pair ${index + 1} preview`}
              className="h-10 w-10 shrink-0 rounded-lg border object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Footprints className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base sm:text-lg truncate">
                {hasSummary && !isExpanded
                  ? `${displayBrand || ""} ${model || ""}`.trim()
                  : `Pair #${index + 1}`}
              </CardTitle>
              {pairPrice > 0 && (
                <Badge variant="secondary" className="shrink-0">
                  From ${pairPrice}
                </Badge>
              )}
            </div>
            <CardDescription className="truncate text-xs">
              {!isExpanded && hasSummary
                ? [
                    formattedSize ? `Size ${formattedSize}` : null,
                    serviceType || "No service selected",
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "Brand, model, size, and repair service"}
            </CardDescription>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Duplicate this pair"
            aria-label={`Duplicate pair ${index + 1}`}
            onClick={onDuplicate}
            className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Copy className="h-4 w-4" />
          </Button>
          {totalPairs > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Remove pair"
              aria-label={`Remove pair ${index + 1}`}
              onClick={onRemove}
              className="h-8 w-8 text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isExpanded ? "Collapse pair" : "Expand pair"}
            onClick={onToggleExpand}
            className="h-8 w-8 text-muted-foreground">
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-6 pt-6">
          {/* Brand, Model, Size */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <FormField
                control={form.control}
                name={`shoes.${index}.manufacturer`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                      Brand
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select climbing brand" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {shoeManufacturers.map((m) => (
                            <SelectItem key={m.name} value={m.name}>
                              {m.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {manufacturer === "Other" && (
                <FormField
                  control={form.control}
                  name={`shoes.${index}.otherManufacturer`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specify Brand</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Boreal, Unparallel"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <FormField
              control={form.control}
              name={`shoes.${index}.model`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shoe Model</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Solution Comp, Drago, Hiangle"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name={`shoes.${index}.size`}
              render={({ field }) => (
                <FormItem className="sm:col-span-2 sm:max-w-xs">
                  <div className="flex items-center justify-between">
                    <FormLabel className="flex items-center gap-1.5">
                      <Ruler className="h-3.5 w-3.5 text-muted-foreground" />
                      Shoe Size
                    </FormLabel>
                    <div
                      role="group"
                      aria-label="Size unit"
                      className="inline-flex rounded-md border bg-muted/40 p-0.5 text-xs">
                      {(["EU", "US"] as const).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() =>
                            form.setValue(`shoes.${index}.sizeUnit`, unit, {
                              shouldDirty: true,
                            })
                          }
                          className={cn(
                            "rounded px-2 py-0.5 font-medium transition-colors",
                            sizeUnit === unit
                              ? "bg-background text-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}>
                          {unit}
                        </button>
                      ))}
                    </div>
                  </div>
                  <FormControl>
                    <Input
                      placeholder={sizeUnit === "EU" ? "e.g. 41.5" : "e.g. 8.5"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Service Type Cards */}
          <FormField
            control={form.control}
            name={`shoes.${index}.serviceType`}
            render={({ field }) => (
              <FormItem className="space-y-2.5">
                <FormLabel className="flex items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
                  Select Repair Service
                </FormLabel>
                <FormControl>
                  <ServiceSelectorCards
                    value={field.value}
                    onChange={(val) => {
                      field.onChange(val);
                      form.clearErrors(`shoes.${index}.serviceType`);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Photo Upload */}
          <FormField
            control={form.control}
            name={`shoes.${index}.imageFiles`}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
                  <FormLabel className="flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                    Photos of Toe / Sole (Optional)
                  </FormLabel>
                  <span className="text-xs text-muted-foreground">
                    Tip: Snap a close-up of the toe edge to check rand wear
                  </span>
                </div>
                <FormControl>
                  <MultiImageDropzone
                    value={(field.value as File[]) || []}
                    onChange={(files) => field.onChange(files)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      )}
    </Card>
  );
}
