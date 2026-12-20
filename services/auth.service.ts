"use server";

import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getErrorMessage } from "@/lib/utils";
import { Collections, UsersResponse } from "@/pocketbase-types";
import { ActionResult } from "@/types";

export interface PaginatedData<T> {
  items: T[];
  totalItems: number;
}

/**
 * Fetch paginated users for admin management.
 */
export async function getAllUsers(
  page = 1,
  limit = 50
): Promise<ActionResult<PaginatedData<UsersResponse>>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const result = await auth.pb
      .collection(Collections.Users)
      .getList<UsersResponse>(page, limit, {
        sort: "-created",
      });

    return {
      success: true,
      data: {
        items: result.items,
        totalItems: result.totalItems,
      },
    };
  } catch (error: unknown) {
    console.error("getAllUsers error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to fetch users"),
    };
  }
}
