export interface IResoleInfo {
  size: string;
  manufacturer: string;
  otherManufacturer?: string;
  model: string;
  serviceType: string;
  image: string;
}

export interface IAddress {
  fName: string;
  lName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  apartment: string;
  province: string;
  postal: string;
}

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
