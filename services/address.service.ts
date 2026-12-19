"use server";

import { getServerPocketBase } from "@/lib/pocketbase-server";
import {
  AddressesRecord,
  AddressesResponse,
  Collections,
} from "@/pocketbase-types";

export async function getUserAddresses() {
  const pb = await getServerPocketBase();
  const user = pb.authStore.record;

  if (!user) return [];

  try {
    const result = await pb
      .collection(Collections.Addresses)
      .getFullList<AddressesResponse>({
        filter: `user = "${user.id}"`,
        sort: "-created",
      });
    return result;
  } catch (error) {
    console.error("getUserAddresses error:", error);
    return [];
  }
}

export async function createAddress(data: Partial<AddressesRecord>) {
  const pb = await getServerPocketBase();
  const user = pb.authStore.record;

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const record = await pb.collection(Collections.Addresses).create({
      ...data,
      user: user.id,
    });
    return { success: true, data: record };
  } catch (error: any) {
    console.error("createAddress error:", error);
    return {
      success: false,
      error: error.message || "Failed to create address",
    };
  }
}

export async function deleteAddress(id: string) {
  const pb = await getServerPocketBase();

  try {
    await pb.collection(Collections.Addresses).delete(id);
    return { success: true };
  } catch (error: any) {
    console.error("deleteAddress error:", error);
    return {
      success: false,
      error: error.message || "Failed to delete address",
    };
  }
}

export async function updateAddress(
  id: string,
  data: Partial<AddressesRecord>
) {
  const pb = await getServerPocketBase();

  try {
    const record = await pb.collection(Collections.Addresses).update(id, data);
    return { success: true, data: record };
  } catch (error: any) {
    console.error("updateAddress error:", error);
    return {
      success: false,
      error: error.message || "Failed to update address",
    };
  }
}
