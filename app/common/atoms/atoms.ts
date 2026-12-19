import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { IAddress, IResoleInfo } from "@/app/common/data/interfaces";

// Manages whether or not the desktop sidebar is expanded
export const sidebarAtom = atomWithStorage("sidebar", false);

export const uploadingImageAtom = atom<string[]>([]);
export const uploadingImageFilesAtom = atom<(File | null)[]>([]);

export const addressAtom = atomWithStorage("shipAddress", {
  fName: "",
  lName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  apartment: "",
  province: "",
  postal: "",
} as IAddress);

// Manages whether the ToS modal is open
export const tosModalAtom = atom(false);

// Admin dashboard detail modal state (kept separate from resole wizard)
export const dashboardAtom = atom(false);
export const selectedAdminOrderAtom = atom<any>(null);

// Manages resole form stepper
export const resoleFormStepper = atomWithStorage("resoleFormStepper", 0);

// Resole wizard shoe list
export const shoeDetailsAtom = atomWithStorage("shoeDetails", {
  shoes: [
    {
      size: "",
      manufacturer: "",
      otherManufacturer: "",
      model: "",
      serviceType: "",
      image: "",
    } as IResoleInfo,
  ],
});

// Stores the last created order for the confirmation page
export const lastCreatedOrderAtom = atom<any>(null);
