"use server";

import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getErrorMessage } from "@/lib/utils";
import { Collections, UsersResponse } from "@/pocketbase-types";

/**
 * Fetch paginated users for admin management.
 */
export async function getAllUsers(
  page = 1,
  limit = 50
): Promise<{
  status: "success" | "error";
  data: UsersResponse[];
  totalItems?: number;
  message?: string;
}> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { status: "error", data: [], message: "Unauthorized" };
  }

  try {
    const result = await auth.pb
      .collection(Collections.Users)
      .getList<UsersResponse>(page, limit, {
        sort: "-created",
      });

    return {
      status: "success",
      data: result.items,
      totalItems: result.totalItems,
    };
  } catch (error: unknown) {
    console.error("getAllUsers error:", error);
    return {
      status: "error",
      data: [],
      message: getErrorMessage(error, "Failed to fetch users"),
    };
  }
}
