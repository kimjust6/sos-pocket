"use server";

import { withAuthAction } from "@/lib/server-action";
import {
  AddressesRecord,
  AddressesResponse,
  Collections,
} from "@/pocketbase-types";
import { ActionResult } from "@/types";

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

export async function getUserAddresses(): Promise<
  ActionResult<AddressesResponse[]>
> {
  return withAuthAction(
    "getUserAddresses",
    "Failed to load addresses",
    async ({ pb, user }) =>
      pb.collection(Collections.Addresses).getFullList<AddressesResponse>({
        filter: pb.filter("user = {:userId}", { userId: user.id }),
        sort: "-created",
      })
  );
}

export async function createAddress(
  data: Partial<AddressesRecord>
): Promise<ActionResult<AddressesResponse>> {
  return withAuthAction(
    "createAddress",
    "Failed to create address",
    async ({ pb, user }) =>
      pb.collection(Collections.Addresses).create<AddressesResponse>({
        ...sanitizeAddressData(data),
        user: user.id,
      })
  );
}

export async function deleteAddress(id: string): Promise<ActionResult<void>> {
  return withAuthAction(
    "deleteAddress",
    "Failed to delete address",
    async ({ pb }) => {
      await pb.collection(Collections.Addresses).delete(id);
    }
  );
}

export async function updateAddress(
  id: string,
  data: Partial<AddressesRecord>
): Promise<ActionResult<AddressesResponse>> {
  return withAuthAction(
    "updateAddress",
    "Failed to update address",
    async ({ pb }) =>
      pb
        .collection(Collections.Addresses)
        .update<AddressesResponse>(id, sanitizeAddressData(data))
  );
}
