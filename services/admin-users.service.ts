"use server";

import { withStaffAction } from "@/lib/server-action";
import { Collections, UsersResponse } from "@/pocketbase-types";
import { ActionResult, PaginatedData } from "@/types";

/**
 * Fetch paginated users for admin/staff management.
 */
export async function getAllUsers(
  page = 1,
  limit = 50
): Promise<ActionResult<PaginatedData<UsersResponse>>> {
  return withStaffAction(
    "getAllUsers",
    "Failed to fetch users",
    async ({ pb }) => {
      const result = await pb
        .collection(Collections.Users)
        .getList<UsersResponse>(page, limit, {
          sort: "-created",
        });

      return {
        items: result.items,
        totalItems: result.totalItems,
      };
    }
  );
}
