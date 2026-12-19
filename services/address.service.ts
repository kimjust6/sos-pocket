"use server";

import { getServerAuthContext } from "@/lib/pocketbase-server";
import {
  AddressesRecord,
  AddressesResponse,
  Collections,
} from "@/pocketbase-types";

export async function getUserAddresses(): Promise<AddressesResponse[]> {
  const { pb, user } = await getServerAuthContext();
  if (!user) return [];

  try {
    return await pb
      .collection(Collections.Addresses)
      .getFullList<AddressesResponse>({
        filter: pb.filter("user = {:userId}", { userId: user.id }),
        sort: "-created",
      });
  } catch (error) {
    console.error("getUserAddresses error:", error);
    return [];
  }
}

export async function createAddress(data: Partial<AddressesRecord>) {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return { success: false, error: "Not authenticated" } as const;
  }

  try {
    const record = await pb.collection(Collections.Addresses).create({
      ...data,
      user: user.id,
    });
    return { success: true, data: record } as const;
  } catch (error: unknown) {
    console.error("createAddress error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create address",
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
      error:
        error instanceof Error ? error.message : "Failed to delete address",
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
    const record = await pb.collection(Collections.Addresses).update(id, data);
    return { success: true, data: record } as const;
  } catch (error: unknown) {
    console.error("updateAddress error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update address",
    } as const;
  }
}
