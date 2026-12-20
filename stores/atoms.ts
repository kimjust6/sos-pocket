import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { ExpandedOrderRecord } from "@/lib/orders";
import { IAddress, IResoleInfo } from "@/types";

/** Whether the desktop sidebar is expanded */
export const sidebarAtom = atomWithStorage("sidebar", false);

/** Persisted shipping/contact address for the resole wizard */
export const addressAtom = atomWithStorage<IAddress>("shipAddress", {
  fName: "",
  lName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  apartment: "",
  province: "",
  postal: "",
});

export const EMPTY_STORED_SHOE: IResoleInfo = {
  size: "",
  manufacturer: "",
  otherManufacturer: "",
  model: "",
  serviceType: "",
  image: "",
};

/** Persisted shoe list for the resole wizard */
export const shoeDetailsAtom = atomWithStorage<{ shoes: IResoleInfo[] }>(
  "shoeDetails",
  {
    shoes: [{ ...EMPTY_STORED_SHOE }],
  }
);

/** Last created order for the confirmation page */
export const lastCreatedOrderAtom = atom<ExpandedOrderRecord | null>(null);
