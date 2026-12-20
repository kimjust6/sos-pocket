"use server";

import { withStaffAction } from "@/lib/server-action";
import { Collections, ResoleItemsResponse } from "@/pocketbase-types";
import { ActionResult, PaginatedData } from "@/types";

/**
 * Fetch all resole items from PocketBase (admin/employee only).
 */
export async function getAllResoleShoes(
  page = 1,
  limit = 50
): Promise<ActionResult<PaginatedData<ResoleItemsResponse>>> {
  return withStaffAction(
    "getAllResoleShoes",
    "Failed to fetch shoes",
    async ({ pb }) => {
      const result = await pb
        .collection(Collections.ResoleItems)
        .getList<ResoleItemsResponse>(page, limit, { sort: "-created" });
      return {
        items: result.items,
        totalItems: result.totalItems,
      };
    }
  );
}

/**
 * Update a single resole item by ID in PocketBase (admin/employee only).
 */
export async function updateResoleShoeById(
  shoeID: string,
  data: Record<string, unknown>
): Promise<ActionResult<ResoleItemsResponse>> {
  return withStaffAction(
    "updateResoleShoeById",
    "Update failed",
    async ({ pb }) =>
      pb
        .collection(Collections.ResoleItems)
        .update<ResoleItemsResponse>(shoeID, data)
  );
}
