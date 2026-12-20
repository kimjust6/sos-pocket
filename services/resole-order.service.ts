"use server";

import { z } from "zod";
import { getServicePrice } from "@/lib/constants";
import { ExpandedOrderRecord } from "@/lib/orders";
import {
  getServerAuthContext,
  getServerPocketBase,
  isStaffRole,
  requireServerAdmin,
} from "@/lib/pocketbase-server";
import {
  getErrorMessage,
  normalizePostalCode,
  resolveManufacturer,
} from "@/lib/utils";
import {
  AddressesTypeOptions,
  Collections,
  OrdersResponse,
  ResoleItemsResponse,
  ResoleItemsStatusOptions,
} from "@/pocketbase-types";
import { IAddress, IResoleInfo } from "@/types";

/**
 * Fetch paginated resole orders (admin/employee only).
 */
export async function getAllResoleOrders(page: number, limit: number) {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { items: [], totalItems: 0 };
  }

  try {
    return await auth.pb
      .collection(Collections.Orders)
      .getList<OrdersResponse>(page, limit, {
        sort: "-created",
        expand: "shoes,shipping_address",
      });
  } catch (error) {
    console.error("getAllResoleOrders error:", error);
    return { items: [], totalItems: 0 };
  }
}

/**
 * Fetch orders belonging to the specified user (or any user if called by staff).
 */
export async function getUserOrders(userId: string) {
  const { pb, user } = await getServerAuthContext();
  if (!user || (user.id !== userId && !isStaffRole(user.role))) {
    return { items: [], totalItems: 0 };
  }

  try {
    return await pb
      .collection(Collections.Orders)
      .getList<OrdersResponse>(1, 50, {
        filter: pb.filter("user = {:userId}", { userId }),
        sort: "-created",
        expand: "shoes,shipping_address",
      });
  } catch (error) {
    console.error("getUserOrders error:", error);
    return { items: [], totalItems: 0 };
  }
}

/**
 * Fetch a single resole order by ID.
 */
export async function getUserResoleOrdersByID(orderID: string) {
  const pb = await getServerPocketBase();

  try {
    const record = await pb
      .collection(Collections.Orders)
      .getOne<ExpandedOrderRecord>(orderID, {
        expand: "shoes,shipping_address,order_items(order)",
      });
    return { status: "success" as const, data: record };
  } catch (error) {
    console.error("getUserResoleOrdersByID error:", error);
    return null;
  }
}

interface ParsedOrderSubmission {
  address: IAddress;
  shoes: IResoleInfo[];
  deliveryType: "Pickup" | "Shipping";
  selectedAddressId?: string;
  imageFiles: File[][];
}

const MAX_SHOE_IMAGES = 5;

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

function parseOrderSubmission(
  input: FormData | IAddress,
  legacyShoes?: IResoleInfo[],
  legacyDeliveryType: "Pickup" | "Shipping" = "Shipping"
): ParsedOrderSubmission {
  if (!(input instanceof FormData)) {
    return {
      address: orderAddressSchema.parse(input),
      shoes: z
        .array(orderShoeSchema)
        .min(1)
        .parse(legacyShoes || []),
      deliveryType: legacyDeliveryType === "Pickup" ? "Pickup" : "Shipping",
      imageFiles: [],
    };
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
      .filter((f): f is File => f instanceof File && f.size > 0)
      .slice(0, MAX_SHOE_IMAGES)
  );

  return { address, shoes, deliveryType, selectedAddressId, imageFiles };
}

async function createResoleItems(
  pb: Awaited<ReturnType<typeof getServerPocketBase>>,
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
    shoeFormData.append("location", "Mississauga");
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

async function resolveShippingAddress(
  pb: Awaited<ReturnType<typeof getServerPocketBase>>,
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
      country: "Canada",
    });
    return record.id;
  } catch (addrErr) {
    console.warn("Could not create shipping address record:", addrErr);
    return undefined;
  }
}

async function rollbackResoleItems(
  pb: Awaited<ReturnType<typeof getServerPocketBase>>,
  shoeIds: string[]
) {
  for (const shoeId of shoeIds) {
    try {
      await pb.collection(Collections.ResoleItems).delete(shoeId);
    } catch (cleanupErr) {
      console.error("Failed to cleanup resole item:", shoeId, cleanupErr);
    }
  }
}

/**
 * Create a resole order in PocketBase (supports FormData with file uploads).
 */
export async function postResoleOrder(
  input: FormData | IAddress,
  legacyShoes?: IResoleInfo[],
  legacyDeliveryType: "Pickup" | "Shipping" = "Shipping"
): Promise<{
  status: "success" | "error";
  data?: ExpandedOrderRecord;
  message?: string;
}> {
  const { pb, user } = await getServerAuthContext();
  const userId = user?.id;
  let submission: ParsedOrderSubmission;
  try {
    submission = parseOrderSubmission(input, legacyShoes, legacyDeliveryType);
  } catch (error: unknown) {
    return {
      status: "error",
      message: getErrorMessage(error, "Invalid resole order data."),
    };
  }
  let createdShoeIds: string[] = [];

  try {
    const { createdIds, subtotal } = await createResoleItems(
      pb,
      submission.shoes,
      submission.imageFiles,
      userId
    );
    createdShoeIds = createdIds;

    const shippingAddressId = await resolveShippingAddress(
      pb,
      submission,
      userId
    );

    const { address, deliveryType } = submission;
    const orderData: Record<string, unknown> = {
      order_status: "Order Received",
      payment_status: "Pending",
      delivery_type: deliveryType,
      subtotals: subtotal,
      ...(userId ? { user: userId } : {}),
      ...(shippingAddressId ? { shipping_address: shippingAddressId } : {}),
      shoes: createdShoeIds,
      order_notes: {
        first_name: address.fName,
        last_name: address.lName,
        email: address.email,
        phone: address.phone,
        street_address: address.address || "",
        apartment: address.apartment || "",
        city: address.city || "",
        province: address.province || "",
        postal_code: normalizePostalCode(address.postal || ""),
        country: "Canada",
      },
    };

    const order = await pb
      .collection(Collections.Orders)
      .create<ExpandedOrderRecord>(orderData);
    return { status: "success", data: order };
  } catch (error: unknown) {
    console.error("postResoleOrder error:", error);
    await rollbackResoleItems(pb, createdShoeIds);
    return {
      status: "error",
      message: getErrorMessage(error, "Failed to submit resole order."),
    };
  }
}

/**
 * Update an order in PocketBase by ID (admin/employee only).
 */
export async function updateResoleOrderById(
  orderID: string,
  data: Record<string, unknown>
) {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { status: "error" as const, message: "Unauthorized" };
  }

  try {
    const record = await auth.pb
      .collection(Collections.Orders)
      .update<OrdersResponse>(orderID, data);
    return { status: "success" as const, data: record };
  } catch (error: unknown) {
    console.error("updateResoleOrderById error:", error);
    return {
      status: "error" as const,
      message: getErrorMessage(error, "Update failed"),
    };
  }
}

/**
 * Delete an order in PocketBase by ID (admin/employee only).
 */
export async function deleteResoleOrderById(orderID: string) {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { status: "error" as const, message: "Unauthorized" };
  }

  try {
    await auth.pb.collection(Collections.Orders).delete(orderID);
    return { status: "success" as const };
  } catch (error: unknown) {
    console.error("deleteResoleOrderById error:", error);
    return {
      status: "error" as const,
      message: getErrorMessage(error, "Delete failed"),
    };
  }
}

/**
 * Fetch all resole items from PocketBase (admin/employee only).
 */
export async function getAllResoleShoes(page = 1, limit = 50) {
  const auth = await requireServerAdmin();
  if (!auth) {
    return {
      status: "error" as const,
      data: [] as ResoleItemsResponse[],
      message: "Unauthorized",
    };
  }

  try {
    const result = await auth.pb
      .collection(Collections.ResoleItems)
      .getList<ResoleItemsResponse>(page, limit, { sort: "-created" });
    return {
      status: "success" as const,
      data: result.items,
      totalItems: result.totalItems,
    };
  } catch (error: unknown) {
    console.error("getAllResoleShoes error:", error);
    return {
      status: "error" as const,
      data: [] as ResoleItemsResponse[],
      message: getErrorMessage(error, "Failed to fetch shoes"),
    };
  }
}

/**
 * Update a single resole item by ID in PocketBase (admin/employee only).
 */
export async function updateResoleShoeById(
  shoeID: string,
  data: Record<string, unknown>
) {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { status: "error" as const, message: "Unauthorized" };
  }

  try {
    const record = await auth.pb
      .collection(Collections.ResoleItems)
      .update<ResoleItemsResponse>(shoeID, data);
    return { status: "success" as const, data: record };
  } catch (error: unknown) {
    console.error("updateResoleShoeById error:", error);
    return {
      status: "error" as const,
      message: getErrorMessage(error, "Update failed"),
    };
  }
}
