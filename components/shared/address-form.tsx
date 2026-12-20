"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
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
import { provinces } from "@/lib/constants";
import { CANADIAN_POSTAL_REGEX, formatPostalCodeInput } from "@/lib/utils";
import { AddressesRecord } from "@/pocketbase-types";

export function createAddressSchema(
  postalRegex: RegExp = CANADIAN_POSTAL_REGEX
) {
  return z.object({
    first_name: z.string().trim().min(1, "First name is required"),
    last_name: z.string().trim().min(1, "Last name is required"),
    street_line1: z.string().trim().min(1, "Address is required"),
    street_line2: z.string().optional(),
    city: z.string().trim().min(2, "City is required"),
    province: z.string().trim().min(1, "Province is required"),
    postal_code: z
      .string()
      .trim()
      .regex(postalRegex, "Enter a valid postal code"),
    country: z.string().trim().min(1),
    phone: z.string().trim().min(10, "Valid phone number is required"),
  });
}

export type AddressFormValues = z.infer<ReturnType<typeof createAddressSchema>>;

export interface AddressFormProps {
  initialData?: Partial<AddressesRecord> | null;
  onSubmit: (values: AddressFormValues) => Promise<void> | void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  defaultCountry?: string;
  allowCountryEdit?: boolean;
  postalRegex?: RegExp;
  formatPostal?: (raw: string) => string;
  regionOptions?: ReadonlyArray<{ name: string; code: string }>;
}

export function AddressForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel,
  defaultCountry = "Canada",
  allowCountryEdit = false,
  postalRegex = CANADIAN_POSTAL_REGEX,
  formatPostal = formatPostalCodeInput,
  regionOptions = provinces,
}: AddressFormProps) {
  const schema = createAddressSchema(postalRegex);

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: initialData?.first_name || "",
      last_name: initialData?.last_name || "",
      street_line1: initialData?.street_line1 || "",
      street_line2: initialData?.street_line2 || "",
      city: initialData?.city || "",
      province: initialData?.province || "",
      postal_code: initialData?.postal_code || "",
      country: initialData?.country || defaultCountry,
      phone: initialData?.phone || "",
    },
  });

  useEffect(() => {
    form.reset({
      first_name: initialData?.first_name || "",
      last_name: initialData?.last_name || "",
      street_line1: initialData?.street_line1 || "",
      street_line2: initialData?.street_line2 || "",
      city: initialData?.city || "",
      province: initialData?.province || "",
      postal_code: initialData?.postal_code || "",
      country: initialData?.country || defaultCountry,
      phone: initialData?.phone || "",
    });
  }, [initialData, defaultCountry, form]);

  const resolvedSubmitLabel =
    submitLabel ?? (initialData?.id ? "Update Address" : "Add Address");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone</FormLabel>
              <FormControl>
                <Input placeholder="(555) 123-4567" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="street_line1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Street Address</FormLabel>
              <FormControl>
                <Input placeholder="123 Main St" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="street_line2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Apartment, suite, etc. (optional)</FormLabel>
              <FormControl>
                <Input placeholder="Apt 4B" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <FormControl>
                  <Input placeholder="Toronto" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="province"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Province</FormLabel>
                {regionOptions.length > 0 ? (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Province" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectGroup>
                        {regionOptions.map((item) => (
                          <SelectItem key={item.code} value={item.code}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <FormControl>
                    <Input placeholder="ON" {...field} />
                  </FormControl>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="postal_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Postal Code</FormLabel>
                <FormControl>
                  <Input
                    placeholder="M5V 2H1"
                    value={field.value}
                    onChange={(e) =>
                      field.onChange(formatPostal(e.target.value))
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country</FormLabel>
                <FormControl>
                  <Input
                    placeholder={defaultCountry}
                    {...field}
                    disabled={!allowCountryEdit}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : resolvedSubmitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}
