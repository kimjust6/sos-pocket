"use server";

import { getServerAuthContext } from "@/lib/pocketbase-server";
import { getErrorMessage } from "@/lib/utils";
import {
  AddressesRecord,
  AddressesResponse,
  Collections,
} from "@/pocketbase-types";
import { ActionResult } from "@/types";

export async function getUserAddresses(): Promise<
  ActionResult<AddressesResponse[]>
> {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const records = await pb
      .collection(Collections.Addresses)
      .getFullList<AddressesResponse>({
        filter: pb.filter("user = {:userId}", { userId: user.id }),
        sort: "-created",
      });
    return { success: true, data: records };
  } catch (error: unknown) {
    console.error("getUserAddresses error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to load addresses"),
    };
  }
}

function sanitizeAddressData(
  data: Partial<AddressesRecord>
): Partial<AddressesRecord> {
  const sanitized = { ...data } as Record<string, unknown>;
  delete sanitized.user;
  delete sanitized.id;
  delete sanitized.created;
  delete sanitized.updated;
  return sanitized as Partial<AddressesRecord>;
}

export async function createAddress(data: Partial<AddressesRecord>) {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return { success: false, error: "Not authenticated" } as const;
  }

  try {
    const record = await pb.collection(Collections.Addresses).create({
      ...sanitizeAddressData(data),
      user: user.id,
    });
    return { success: true, data: record } as const;
  } catch (error: unknown) {
    console.error("createAddress error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to create address"),
    } as const;
  }
}

export async function deleteAddress(id: string) {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return { success: false, error: "Not authenticated" } as const;
  }

  try {
    await pb.collection(Collections.Addresses).delete(id);
    return { success: true } as const;
  } catch (error: unknown) {
    console.error("deleteAddress error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to delete address"),
    } as const;
  }
}

export async function updateAddress(
  id: string,
  data: Partial<AddressesRecord>
) {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return { success: false, error: "Not authenticated" } as const;
  }

  try {
    const record = await pb
      .collection(Collections.Addresses)
      .update(id, sanitizeAddressData(data));
    return { success: true, data: record } as const;
  } catch (error: unknown) {
    console.error("updateAddress error:", error);
    return {
      success: false,
      error: getErrorMessage(error, "Failed to update address"),
    } as const;
  }
}
