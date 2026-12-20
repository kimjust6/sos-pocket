"use server";

import { DEFAULT_COUNTRY } from "@/lib/constants";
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
} from "@/lib/pocketbase-server";
import { withStaffAction } from "@/lib/server-action";
import { getErrorMessage, normalizePostalCode } from "@/lib/utils";
import { Collections, OrdersResponse } from "@/pocketbase-types";
import { ActionResult, err, ok, PaginatedData } from "@/types";

/**
 * Fetch paginated resole orders (admin/employee only).
 */
export async function getAllResoleOrders(
  page: number,
  limit: number
): Promise<ActionResult<PaginatedData<OrdersResponse>>> {
  return withStaffAction(
    "getAllResoleOrders",
    "Failed to fetch orders",
    async ({ pb }) => {
      const result = await pb
        .collection(Collections.Orders)
        .getList<OrdersResponse>(page, limit, {
          sort: "-created",
          expand: "shoes,shipping_address",
        });
      return { items: result.items, totalItems: result.totalItems };
    }
  );
}

/**
 * Fetch orders belonging to the specified user (or any user if called by staff).
 */
export async function getUserOrders(
  userId: string
): Promise<ActionResult<PaginatedData<OrdersResponse>>> {
  const { pb, user } = await getServerAuthContext();
  if (!user || (user.id !== userId && !isStaffRole(user.role))) {
    return err("Unauthorized");
  }

  try {
    const result = await pb
      .collection(Collections.Orders)
      .getList<OrdersResponse>(1, 50, {
        filter: pb.filter("user = {:userId}", { userId }),
        sort: "-created",
        expand: "shoes,shipping_address",
      });
    return ok({ items: result.items, totalItems: result.totalItems });
  } catch (error: unknown) {
    console.error("getUserOrders error:", error);
    return err(getErrorMessage(error, "Failed to fetch user orders"));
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
    return ok(record);
  } catch (error: unknown) {
    console.error("getUserResoleOrdersByID error:", error);
    return err(getErrorMessage(error, "Order not found"));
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
    return err(getErrorMessage(error, "Invalid resole order data."));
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
        country: DEFAULT_COUNTRY,
      },
    };

    const order = await pb
      .collection(Collections.Orders)
      .create<ExpandedOrderRecord>(orderData);
    return ok(order);
  } catch (error: unknown) {
    console.error("postResoleOrder error:", error);
    await rollbackResoleItems(pb, createdShoeIds);
    return err(getErrorMessage(error, "Failed to submit resole order."));
  }
}

/**
 * Update an order in PocketBase by ID (admin/employee only).
 */
export async function updateResoleOrderById(
  orderID: string,
  data: Record<string, unknown>
): Promise<ActionResult<OrdersResponse>> {
  return withStaffAction(
    "updateResoleOrderById",
    "Update failed",
    async ({ pb }) =>
      pb.collection(Collections.Orders).update<OrdersResponse>(orderID, data)
  );
}

/**
 * Delete an order in PocketBase by ID (admin/employee only).
 */
export async function deleteResoleOrderById(
  orderID: string
): Promise<ActionResult<void>> {
  return withStaffAction(
    "deleteResoleOrderById",
    "Delete failed",
    async ({ pb }) => {
      await pb.collection(Collections.Orders).delete(orderID);
    }
  );
}
