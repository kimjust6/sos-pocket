import { z } from "zod";
import {
  DEFAULT_COUNTRY,
  DEFAULT_WORKSHOP_LOCATION,
  getServicePrice,
} from "@/lib/constants";
import { getServerPocketBase } from "@/lib/pocketbase-server";
import { normalizePostalCode, resolveManufacturer } from "@/lib/utils";
import {
  AddressesTypeOptions,
  Collections,
  ResoleItemsStatusOptions,
} from "@/pocketbase-types";
import { IAddress, IResoleInfo } from "@/types";

export interface ParsedOrderSubmission {
  address: IAddress;
  shoes: IResoleInfo[];
  deliveryType: "Pickup" | "Shipping";
  selectedAddressId?: string;
  imageFiles: File[][];
}

const MAX_SHOE_IMAGES = 5;
const MAX_SHOE_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB per photo

const orderAddressSchema = z.object({
  fName: z.string().trim().min(1),
  lName: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7),
  address: z.string().optional().default(""),
  apartment: z.string().optional().default(""),
  city: z.string().optional().default(""),
  province: z.string().optional().default(""),
  postal: z.string().optional().default(""),
});

const orderShoeSchema = z.object({
  size: z.union([z.string(), z.number()]).transform((v) => String(v)),
  manufacturer: z.string().trim().min(1),
  otherManufacturer: z.string().optional().default(""),
  model: z.string().trim().min(1),
  serviceType: z.string().trim().min(1),
  image: z.string().optional().default(""),
});

export function parseOrderSubmission(input: FormData): ParsedOrderSubmission {
  if (!(input instanceof FormData)) {
    throw new Error("Invalid order submission format.");
  }

  let rawAddress: unknown;
  let rawShoes: unknown;
  try {
    rawAddress = JSON.parse((input.get("address") as string) || "{}");
    rawShoes = JSON.parse((input.get("shoes") as string) || "[]");
  } catch {
    throw new Error("Invalid order payload.");
  }

  const address = orderAddressSchema.parse(rawAddress);
  const shoes = z.array(orderShoeSchema).min(1).parse(rawShoes);
  const rawDelivery = input.get("deliveryType");
  const deliveryType: "Pickup" | "Shipping" =
    rawDelivery === "Pickup" ? "Pickup" : "Shipping";
  const rawAddrId = input.get("selectedAddressId");
  const selectedAddressId =
    typeof rawAddrId === "string" && rawAddrId.trim().length > 0
      ? rawAddrId.trim()
      : undefined;

  const imageFiles = shoes.map((_, idx) =>
    input
      .getAll(`shoe_image_${idx}`)
      .filter(
        (f): f is File =>
          f instanceof File &&
          f.size > 0 &&
          f.size <= MAX_SHOE_IMAGE_BYTES &&
          (!f.type || f.type.startsWith("image/"))
      )
      .slice(0, MAX_SHOE_IMAGES)
  );

  return { address, shoes, deliveryType, selectedAddressId, imageFiles };
}

type ServerPB = Awaited<ReturnType<typeof getServerPocketBase>>;

export async function createResoleItems(
  pb: ServerPB,
  shoes: IResoleInfo[],
  imageFiles: File[][],
  userId?: string
): Promise<{ createdIds: string[]; subtotal: number }> {
  const createdIds: string[] = [];
  let subtotal = 0;

  for (let i = 0; i < shoes.length; i++) {
    const shoe = shoes[i];
    subtotal += getServicePrice(shoe.serviceType);

    const numericSize = parseFloat(String(shoe.size));
    const shoeFormData = new FormData();
    shoeFormData.append(
      "size",
      String(Number.isFinite(numericSize) ? numericSize : 0)
    );
    shoeFormData.append(
      "manufacturer",
      resolveManufacturer(shoe.manufacturer, shoe.otherManufacturer)
    );
    shoeFormData.append("model", shoe.model);
    shoeFormData.append("service_type", shoe.serviceType);
    shoeFormData.append("addons", "");
    shoeFormData.append("location", DEFAULT_WORKSHOP_LOCATION);
    shoeFormData.append("status", ResoleItemsStatusOptions["Ordered"]);
    if (userId) shoeFormData.append("user", userId);
    for (const file of imageFiles[i] || []) {
      shoeFormData.append("image", file);
    }

    const record = await pb
      .collection(Collections.ResoleItems)
      .create(shoeFormData);
    createdIds.push(record.id);
  }

  return { createdIds, subtotal };
}

export async function resolveShippingAddress(
  pb: ServerPB,
  submission: ParsedOrderSubmission,
  userId?: string
): Promise<string | undefined> {
  if (submission.selectedAddressId) {
    if (!userId) {
      throw new Error("Authentication required for saved shipping address.");
    }
    const existing = await pb
      .collection(Collections.Addresses)
      .getOne(submission.selectedAddressId);
    if (existing.user !== userId) {
      throw new Error("Invalid shipping address selection.");
    }
    return existing.id;
  }

  if (
    !userId ||
    submission.deliveryType !== "Shipping" ||
    !submission.address.address
  ) {
    return undefined;
  }

  try {
    const record = await pb.collection(Collections.Addresses).create({
      user: userId,
      type: AddressesTypeOptions.shipping,
      first_name: submission.address.fName,
      last_name: submission.address.lName,
      phone: submission.address.phone,
      street_line1: submission.address.address,
      street_line2: submission.address.apartment || "",
      city: submission.address.city,
      province: submission.address.province,
      postal_code: normalizePostalCode(submission.address.postal || ""),
      country: DEFAULT_COUNTRY,
    });
    return record.id;
  } catch (addrErr) {
    console.warn("Could not create shipping address record:", addrErr);
    return undefined;
  }
}

export async function rollbackResoleItems(pb: ServerPB, shoeIds: string[]) {
  for (const shoeId of shoeIds) {
    try {
      await pb.collection(Collections.ResoleItems).delete(shoeId);
    } catch (cleanupErr) {
      console.error("Failed to cleanup resole item:", shoeId, cleanupErr);
    }
  }
}
