"use client";

import { shoeDetailsAtom, uploadingImageAtom } from "@/app/common/atoms/atoms";
import { SingleImageDropzoneUsage } from "@/app/common/components/SingleImageDrop";
import Spinner from "@/app/common/components/spinner";
import { resoleServices, shoeManufacturers } from "@/app/common/data/data";
import { IResoleInfo } from "@/app/common/data/interfaces";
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
  Form,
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import {
  ArrowRight,
  Camera,
  Check,
  Footprints,
  Plus,
  Ruler,
  Tag,
  Trash2,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

const emptyShoe: IResoleInfo = {
  size: "",
  manufacturer: "",
  otherManufacturer: "",
  model: "",
  serviceType: "",
  image: "",
};

const FormSchema = z.object({
  shoes: z
    .array(
      z
        .object({
          size: z.string().min(1, "Shoe size is required."),
          manufacturer: z.string().min(1, "Please select a brand."),
          otherManufacturer: z.string().optional(),
          model: z.string().min(2, "Please enter the shoe model."),
          serviceType: z.string().min(1, "Please select a service."),
          image: z.string().optional(),
        })
        .refine(
          (val) =>
            val.manufacturer !== "Other" ||
            (val.otherManufacturer && val.otherManufacturer.trim().length > 0),
          {
            message: "Please specify the brand name.",
            path: ["otherManufacturer"],
          }
        )
    )
    .min(1),
});

function getServicePrice(serviceType: string) {
  const found = resoleServices.find((s) => s.name === serviceType);
  return found?.price ?? 0;
}

export default function SubmitShoeForm() {
  const [imgArr] = useAtom(uploadingImageAtom);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [shoeDetails, setShoeDetails] = useAtom(shoeDetailsAtom);

  const form = useForm<z.infer<typeof FormSchema>>({
    defaultValues: {
      shoes: shoeDetails.shoes.length > 0 ? shoeDetails.shoes : [emptyShoe],
    },
    resolver: zodResolver(FormSchema),
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    name: "shoes",
    control: form.control,
  });

  const watchedShoes = form.watch("shoes");
  const estimatedSubtotal = watchedShoes.reduce(
    (sum, s) => sum + getServicePrice(s.serviceType || ""),
    0
  );

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);
    const updatedShoes = data.shoes.map((shoe, idx) => ({
      ...shoe,
      image: imgArr[idx] || shoe.image || "",
    }));
    setShoeDetails({ shoes: updatedShoes as IResoleInfo[] });
    setIsLoading(false);
    router.push("/resole-form-2");
  };

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              1
            </span>
            <span>Shoe Details</span>
          </div>
          <div className="h-px flex-1 mx-3 bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">
              2
            </span>
            <span className="hidden sm:inline">Shipping &amp; Review</span>
          </div>
          <div className="h-px flex-1 mx-3 bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="hidden sm:inline">Confirmed</span>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Start a Resole</h1>
          <p className="mt-1 text-muted-foreground">
            Add each pair you&apos;re sending in and select the service needed.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {fields.map((field, index) => {
              const selectedManufacturer = form.watch(
                `shoes.${index}.manufacturer`
              );
              const selectedService = form.watch(`shoes.${index}.serviceType`);
              const pairPrice = getServicePrice(selectedService || "");

              return (
                <Card key={field.id}>
                  <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Footprints className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          Pair #{index + 1}
                        </CardTitle>
                        <CardDescription>
                          Brand, model, size, and repair type
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {pairPrice > 0 && (
                        <Badge variant="secondary">${pairPrice}</Badge>
                      )}
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove pair ${index + 1}`}
                          onClick={() => remove(index)}
                          className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="grid gap-5 pt-6 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name={`shoes.${index}.manufacturer`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-1.5">
                            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                            Brand
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select brand" />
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

                    {selectedManufacturer === "Other" ? (
                      <FormField
                        control={form.control}
                        name={`shoes.${index}.otherManufacturer`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Specify Brand</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Boreal" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <FormField
                        control={form.control}
                        name={`shoes.${index}.model`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Shoe Model</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. Solution Comp, Drago"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {selectedManufacturer === "Other" && (
                      <FormField
                        control={form.control}
                        name={`shoes.${index}.model`}
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Shoe Model</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Diabolo" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name={`shoes.${index}.size`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-1.5">
                            <Ruler className="h-3.5 w-3.5 text-muted-foreground" />
                            Size (US / EU)
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. 41.5 EU or 8.5 US"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`shoes.${index}.serviceType`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-1.5">
                            <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
                            Service Type
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose service" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectGroup>
                                {resoleServices.map((s) => (
                                  <SelectItem key={s.name} value={s.name}>
                                    {s.name} (From ${s.price})
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="sm:col-span-2 space-y-2">
                      <FormLabel className="flex items-center gap-1.5">
                        <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                        Photo of Toe / Sole (Optional)
                      </FormLabel>
                      <SingleImageDropzoneUsage index={index} />
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border bg-card p-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => append(emptyShoe)}
                className="gap-2">
                <Plus className="h-4 w-4" />
                Add Another Pair
              </Button>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    Estimated Subtotal
                  </p>
                  <p className="text-xl font-bold">${estimatedSubtotal}</p>
                </div>
                <Button type="submit" size="lg" disabled={isLoading}>
                  {isLoading ? (
                    <Spinner />
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
