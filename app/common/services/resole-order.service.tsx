"use server";

import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import { IAddress, IResoleInfo } from "@/app/common/data/interfaces";
import {
  AddressesTypeOptions,
  Collections,
  ResoleItemsStatusOptions,
  TypedPocketBase,
} from "@/pocketbase-types";

const POCKETBASE_URL =
  process.env.PB_TYPEGEN_URL ||
  process.env.NEXT_PUBLIC_POCKETBASE_URL ||
  "https://sos-be.jkim.win";

async function getServerPocketBase(): Promise<TypedPocketBase> {
  const pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("pb_auth");

  if (authCookie) {
    pb.authStore.loadFromCookie(`pb_auth=${authCookie.value}`);
  }

  return pb;
}

/**
 * @name getAllResoleOrders
 * @description gets all resole orders from PocketBase
 * @returns paginated resole order list
 */
export async function getAllResoleOrders(page: number, limit: number) {
  const pb = await getServerPocketBase();
  try {
    const result = await pb
      .collection(Collections.Orders)
      .getList(page, limit, {
        sort: "-created",
        expand: "shoes,shipping_address",
      });
    return result;
  } catch (error) {
    console.error("getAllResoleOrders error:", error);
    return { items: [], totalItems: 0 };
  }
}

export async function getUserOrders(userId: string, _provider?: string) {
  const pb = await getServerPocketBase();

  try {
    const result = await pb.collection(Collections.Orders).getList(1, 50, {
      filter: `user = "${userId}"`,
      sort: "-created",
      expand: "shoes,shipping_address",
    });
    return result;
  } catch (error) {
    console.error("getUserOrders error:", error);
    return { items: [], totalItems: 0 };
  }
}

/**
 * @description this method gets a single resole order by id
 * @param orderID the id of the order being requested
 */
export async function getUserResoleOrdersByID(orderID: string): Promise<any> {
  const pb = await getServerPocketBase();

  try {
    const record = await pb.collection(Collections.Orders).getOne(orderID, {
      expand: "shoes,shipping_address,order_items(order)",
    });
    return { status: "success", data: record };
  } catch (error) {
    console.error("getUserResoleOrdersByID error:", error);
    return null;
  }
}

/**
 * @name getMultiShoesByOrder
 * @description Extract expanded shoe details from orders, or fetch from resole_items if needed.
 */
export async function getMultiShoesByOrder(orders: any[]) {
  const shoes: any[] = [];
  for (const order of orders) {
    if (order.expand?.shoes) {
      shoes.push(
        ...(Array.isArray(order.expand.shoes)
          ? order.expand.shoes
          : [order.expand.shoes])
      );
    }
  }
  return shoes;
}

/**
 * @name postResoleOrder
 * @description create a resole order in PocketBase (supports FormData with PocketBase file uploads)
 */
export async function postResoleOrder(
  input: FormData | IAddress,
  legacyShoes?: IResoleInfo[],
  legacyDeliveryType: "Pickup" | "Shipping" = "Shipping"
): Promise<{ status: "success" | "error"; data?: any; message?: string }> {
  const pb = await getServerPocketBase();
  const userId = pb.authStore.record?.id;
  const createdShoeIds: string[] = [];

  let shoeAddress: IAddress;
  let shoes: IResoleInfo[];
  let deliveryType: "Pickup" | "Shipping";
  let selectedAddressId: string | undefined;
  const imageFiles: File[][] = [];

  if (input instanceof FormData) {
    shoeAddress = JSON.parse((input.get("address") as string) || "{}");
    shoes = JSON.parse((input.get("shoes") as string) || "[]");
    deliveryType =
      (input.get("deliveryType") as string as "Pickup" | "Shipping") ||
      "Shipping";
    const rawAddrId = input.get("selectedAddressId");
    selectedAddressId =
      typeof rawAddrId === "string" && rawAddrId.trim().length > 0
        ? rawAddrId.trim()
        : undefined;
    shoes.forEach((_, idx) => {
      const files = input
        .getAll(`shoe_image_${idx}`)
        .filter((f): f is File => f instanceof File && f.size > 0)
        .slice(0, 10);
      imageFiles.push(files);
    });
  } else {
    shoeAddress = input;
    shoes = legacyShoes || [];
    deliveryType = legacyDeliveryType;
  }

  try {
    const getServicePrice = (serviceType: string) => {
      if (serviceType === "Resole + Rand Repair") return 70;
      if (serviceType === "Heel Patch") return 20;
      return 45;
    };

    let subtotal = 0;

    // 1. Create ResoleItem records first (uploading any attached File directly to PocketBase)
    for (let i = 0; i < shoes.length; i++) {
      const shoe = shoes[i];
      const price = getServicePrice(shoe.serviceType);
      subtotal += price;

      const shoeFormData = new FormData();
      shoeFormData.append("size", String(Number(shoe.size) || shoe.size));
      shoeFormData.append(
        "manufacturer",
        shoe.manufacturer === "Other" && shoe.otherManufacturer
          ? shoe.otherManufacturer
          : shoe.manufacturer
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
      createdShoeIds.push(record.id);
    }

    // 2. Link selected shipping address or create one if authenticated and none selected
    let shippingAddressId: string | undefined = selectedAddressId;
    if (
      !shippingAddressId &&
      userId &&
      deliveryType === "Shipping" &&
      shoeAddress.address
    ) {
      try {
        const addressRecord = await pb
          .collection(Collections.Addresses)
          .create({
            user: userId,
            type: AddressesTypeOptions.shipping,
            first_name: shoeAddress.fName,
            last_name: shoeAddress.lName,
            phone: shoeAddress.phone,
            street_line1: shoeAddress.address,
            street_line2: shoeAddress.apartment || "",
            city: shoeAddress.city,
            province: shoeAddress.province,
            postal_code: (shoeAddress.postal || "").replace(/\s/g, ""),
            country: "Canada",
          });
        shippingAddressId = addressRecord.id;
      } catch (addrErr) {
        console.warn("Could not create shipping address record:", addrErr);
      }
    }

    // 3. Create Order record
    const orderData: Record<string, any> = {
      order_status: "Order Received",
      payment_status: "Pending",
      delivery_type: deliveryType,
      subtotals: subtotal,
      ...(userId ? { user: userId } : {}),
      ...(shippingAddressId ? { shipping_address: shippingAddressId } : {}),
      shoes: createdShoeIds,
      order_notes: {
        first_name: shoeAddress.fName,
        last_name: shoeAddress.lName,
        email: shoeAddress.email,
        phone: shoeAddress.phone,
        street_address: shoeAddress.address || "",
        apartment: shoeAddress.apartment || "",
        city: shoeAddress.city || "",
        province: shoeAddress.province || "",
        postal_code: (shoeAddress.postal || "").replace(/\s/g, ""),
        country: "Canada",
      },
    };

    const order = await pb.collection(Collections.Orders).create(orderData);
    return { status: "success", data: order };
  } catch (error: any) {
    console.error("postResoleOrder error:", error);
    // Roll back created resole items if order creation failed
    for (const shoeId of createdShoeIds) {
      try {
        await pb.collection(Collections.ResoleItems).delete(shoeId);
      } catch (cleanupErr) {
        console.error("Failed to cleanup resole item:", shoeId, cleanupErr);
      }
    }
    return {
      status: "error",
      message: error?.message || "Failed to submit resole order.",
    };
  }
}

/**
 * @name updateResoleOrderById
 * @description update an order in PocketBase by ID
 */
export async function updateResoleOrderById(
  orderID: string,
  data: Record<string, any>
) {
  const pb = await getServerPocketBase();
  try {
    const record = await pb
      .collection(Collections.Orders)
      .update(orderID, data);
    return { status: "success", data: record };
  } catch (error: any) {
    console.error("updateResoleOrderById error:", error);
    return { status: "error", message: error?.message || "Update failed" };
  }
}

/**
 * @name deleteResoleOrderById
 * @description delete an order and its associated resole items in PocketBase
 */
export async function deleteResoleOrderById(orderID: string) {
  const pb = await getServerPocketBase();
  try {
    await pb.collection(Collections.Orders).delete(orderID);
    return { status: "success" };
  } catch (error: any) {
    console.error("deleteResoleOrderById error:", error);
    return { status: "error", message: error?.message || "Delete failed" };
  }
}

/**
 * @name getAllResoleShoes
 * @description gets all resole items from PocketBase
 */
export async function getAllResoleShoes(page = 1, limit = 50) {
  const pb = await getServerPocketBase();
  try {
    const result = await pb
      .collection(Collections.ResoleItems)
      .getList(page, limit, { sort: "-created" });
    return {
      status: "success",
      data: result.items,
      totalItems: result.totalItems,
    };
  } catch (error: any) {
    console.error("getAllResoleShoes error:", error);
    return { status: "error", data: [], message: error?.message };
  }
}

/**
 * @name getResoleShoeById
 * @description gets a single resole item by ID from PocketBase
 */
export async function getResoleShoeById(shoeID: string) {
  const pb = await getServerPocketBase();
  try {
    const record = await pb.collection(Collections.ResoleItems).getOne(shoeID);
    return { status: "success", data: record };
  } catch (error: any) {
    console.error("getResoleShoeById error:", error);
    return { status: "error", message: error?.message || "Not found" };
  }
}

/**
 * @name updateResoleShoeById
 * @description updates a single resole item by ID in PocketBase
 */
export async function updateResoleShoeById(
  shoeID: string,
  data: Record<string, any>
) {
  const pb = await getServerPocketBase();
  try {
    const record = await pb
      .collection(Collections.ResoleItems)
      .update(shoeID, data);
    return { status: "success", data: record };
  } catch (error: any) {
    console.error("updateResoleShoeById error:", error);
    return { status: "error", message: error?.message || "Update failed" };
  }
}

/**
 * @name deleteResoleShoeById
 * @description deletes a single resole item by ID in PocketBase
 */
export async function deleteResoleShoeById(shoeID: string) {
  const pb = await getServerPocketBase();
  try {
    await pb.collection(Collections.ResoleItems).delete(shoeID);
    return { status: "success" };
  } catch (error: any) {
    console.error("deleteResoleShoeById error:", error);
    return { status: "error", message: error?.message || "Delete failed" };
  }
}
