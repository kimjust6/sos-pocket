"use server";

import {
  createResoleItems,
  ParsedOrderSubmission,
  parseOrderSubmission,
  resolveShippingAddress,
  rollbackResoleItems,
} from "@/lib/order-submission";
import { ExpandedOrderRecord } from "@/lib/orders";
import {
  getServerAuthContext,
  getServerPocketBase,
  isStaffRole,
  requireServerAdmin,
} from "@/lib/pocketbase-server";
import { getErrorMessage, normalizePostalCode } from "@/lib/utils";
import {
  Collections,
  OrdersResponse,
  ResoleItemsResponse,
} from "@/pocketbase-types";
import { ActionResult } from "@/types";

export interface PaginatedOrdersData<T = OrdersResponse> {
  items: T[];
  totalItems: number;
}

/**
 * Fetch paginated resole orders (admin/employee only).
 */
export async function getAllResoleOrders(
  page: number,
  limit: number
): Promise<ActionResult<PaginatedOrdersData<OrdersResponse>>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const result = await auth.pb
      .collection(Collections.Orders)
      .getList<OrdersResponse>(page, limit, {
        sort: "-created",
        expand: "shoes,shipping_address",
      });
    return {
      success: true,
      data: { items: result.items, totalItems: result.totalItems },
    };
  } catch (error: unknown) {
    console.error("getAllResoleOrders error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to fetch orders"),
    };
  }
}

/**
 * Fetch orders belonging to the specified user (or any user if called by staff).
 */
export async function getUserOrders(
  userId: string
): Promise<ActionResult<PaginatedOrdersData<OrdersResponse>>> {
  const { pb, user } = await getServerAuthContext();
  if (!user || (user.id !== userId && !isStaffRole(user.role))) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const result = await pb
      .collection(Collections.Orders)
      .getList<OrdersResponse>(1, 50, {
        filter: pb.filter("user = {:userId}", { userId }),
        sort: "-created",
        expand: "shoes,shipping_address",
      });
    return {
      success: true,
      data: { items: result.items, totalItems: result.totalItems },
    };
  } catch (error: unknown) {
    console.error("getUserOrders error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to fetch user orders"),
    };
  }
}

/**
 * Fetch a single resole order by ID.
 */
export async function getUserResoleOrdersByID(
  orderID: string
): Promise<ActionResult<ExpandedOrderRecord>> {
  const pb = await getServerPocketBase();

  try {
    const record = await pb
      .collection(Collections.Orders)
      .getOne<ExpandedOrderRecord>(orderID, {
        expand: "shoes,shipping_address,order_items(order)",
      });
    return { success: true, data: record };
  } catch (error: unknown) {
    console.error("getUserResoleOrdersByID error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Order not found"),
    };
  }
}

/**
 * Create a resole order in PocketBase (supports FormData with file uploads).
 */
export async function postResoleOrder(
  input: FormData
): Promise<ActionResult<ExpandedOrderRecord>> {
  const { pb, user } = await getServerAuthContext();
  const userId = user?.id;
  let submission: ParsedOrderSubmission;
  try {
    submission = parseOrderSubmission(input);
  } catch (error: unknown) {
    return {
      success: false,
      error: getErrorMessage(error, "Invalid resole order data."),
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
    return { success: true, data: order };
  } catch (error: unknown) {
    console.error("postResoleOrder error:", error);
    await rollbackResoleItems(pb, createdShoeIds);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to submit resole order."),
    };
  }
}

/**
 * Update an order in PocketBase by ID (admin/employee only).
 */
export async function updateResoleOrderById(
  orderID: string,
  data: Record<string, unknown>
): Promise<ActionResult<OrdersResponse>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const record = await auth.pb
      .collection(Collections.Orders)
      .update<OrdersResponse>(orderID, data);
    return { success: true, data: record };
  } catch (error: unknown) {
    console.error("updateResoleOrderById error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Update failed"),
    };
  }
}

/**
 * Delete an order in PocketBase by ID (admin/employee only).
 */
export async function deleteResoleOrderById(
  orderID: string
): Promise<ActionResult<void>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await auth.pb.collection(Collections.Orders).delete(orderID);
    return { success: true, data: undefined };
  } catch (error: unknown) {
    console.error("deleteResoleOrderById error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Delete failed"),
    };
  }
}

/**
 * Fetch all resole items from PocketBase (admin/employee only).
 */
export async function getAllResoleShoes(
  page = 1,
  limit = 50
): Promise<ActionResult<PaginatedOrdersData<ResoleItemsResponse>>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const result = await auth.pb
      .collection(Collections.ResoleItems)
      .getList<ResoleItemsResponse>(page, limit, { sort: "-created" });
    return {
      success: true,
      data: {
        items: result.items,
        totalItems: result.totalItems,
      },
    };
  } catch (error: unknown) {
    console.error("getAllResoleShoes error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to fetch shoes"),
    };
  }
}

/**
 * Update a single resole item by ID in PocketBase (admin/employee only).
 */
export async function updateResoleShoeById(
  shoeID: string,
  data: Record<string, unknown>
): Promise<ActionResult<ResoleItemsResponse>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const record = await auth.pb
      .collection(Collections.ResoleItems)
      .update<ResoleItemsResponse>(shoeID, data);
    return { success: true, data: record };
  } catch (error: unknown) {
    console.error("updateResoleShoeById error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Update failed"),
    };
  }
}
