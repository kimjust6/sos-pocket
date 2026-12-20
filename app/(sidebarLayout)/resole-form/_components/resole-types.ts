import { getServicePrice, resoleServices } from "@/lib/constants";
import { CANADIAN_POSTAL_REGEX, resolveManufacturer } from "@/lib/utils";
import { z } from "zod";

export { getServicePrice };

export type ResoleStep = 1 | 2 | 3;

export interface ServiceOptionMeta {
  name: string;
  price: number;
  tagline: string;
  description: string;
}

export const SERVICE_OPTIONS: ServiceOptionMeta[] = resoleServices.map((s) => ({
  name: s.name,
  price: s.price,
  tagline: s.tagline,
  description: s.description,
}));

export const shoeItemSchema = z
  .object({
    manufacturer: z.string().min(1, "Please select a brand."),
    otherManufacturer: z.string().optional(),
    model: z.string().min(2, "Please enter the shoe model."),
    size: z
      .string()
      .min(1, "Shoe size is required.")
      .refine((v) => {
        const n = parseFloat(v);
        return Number.isFinite(n) && n > 0;
      }, "Please enter a valid numeric shoe size (e.g. 41.5 or 8.5)."),
    sizeUnit: z.enum(["EU", "US"]),
    serviceType: z.string().min(1, "Please select a service."),
    imageFiles: z.array(z.custom<File>((v) => v instanceof File)).optional(),
  })
  .refine(
    (val) =>
      val.manufacturer !== "Other" ||
      (val.otherManufacturer && val.otherManufacturer.trim().length > 0),
    {
      message: "Please specify the brand name.",
      path: ["otherManufacturer"],
    }
  );

export const resoleWizardSchema = z
  .object({
    shoes: z.array(shoeItemSchema).min(1, "Add at least one pair of shoes."),
    deliveryType: z.enum(["Shipping", "Pickup"]),
    fName: z.string().min(1, "First name is required."),
    lName: z.string().min(1, "Last name is required."),
    email: z.string().email("Please enter a valid email address."),
    phone: z.string().min(10, "Please enter a valid phone number."),
    address: z.string().optional(),
    apartment: z.string().optional(),
    city: z.string().optional(),
    province: z.string().optional(),
    postal: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === "Shipping") {
      if (!data.address || data.address.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Street address is required for shipping.",
          path: ["address"],
        });
      }
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City is required for shipping.",
          path: ["city"],
        });
      }
      if (!data.province || data.province.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please select a province.",
          path: ["province"],
        });
      }
      if (!data.postal || !CANADIAN_POSTAL_REGEX.test(data.postal.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please enter a valid Canadian postal code.",
          path: ["postal"],
        });
      }
    }
  });

export type ResoleShoeFormItem = z.infer<typeof shoeItemSchema>;
export type ResoleWizardFormValues = z.infer<typeof resoleWizardSchema>;

export const emptyWizardShoe: ResoleShoeFormItem = {
  manufacturer: "",
  otherManufacturer: "",
  model: "",
  size: "",
  sizeUnit: "EU",
  serviceType: "",
  imageFiles: [],
};

export function formatShoeSize(size: string, unit: "EU" | "US"): string {
  const trimmed = size.trim();
  if (!trimmed) return "";
  if (/\b(EU|US)\b/i.test(trimmed)) return trimmed;
  return `${trimmed} ${unit}`;
}

export function parseStoredSize(rawSize: string): {
  size: string;
  sizeUnit: "EU" | "US";
} {
  const trimmed = (rawSize || "").trim();
  const usMatch = trimmed.match(/^(.*?)\s*US$/i);
  if (usMatch) {
    return { size: usMatch[1].trim(), sizeUnit: "US" };
  }
  const euMatch = trimmed.match(/^(.*?)\s*EU$/i);
  if (euMatch) {
    return { size: euMatch[1].trim(), sizeUnit: "EU" };
  }
  return { size: trimmed, sizeUnit: "EU" };
}

export function formatShoeDisplay(
  shoe: Pick<
    ResoleShoeFormItem,
    | "manufacturer"
    | "otherManufacturer"
    | "model"
    | "size"
    | "sizeUnit"
    | "serviceType"
  >,
  fallbackBrand = "Custom"
) {
  const brand = resolveManufacturer(
    shoe.manufacturer,
    shoe.otherManufacturer,
    fallbackBrand
  );
  const price = getServicePrice(shoe.serviceType || "");
  const sizeText = formatShoeSize(shoe.size || "", shoe.sizeUnit || "EU");
  const title =
    brand || shoe.model ? `${brand || ""} ${shoe.model || ""}`.trim() : "";

  return { brand, price, sizeText, title };
}
