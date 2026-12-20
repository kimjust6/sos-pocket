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

export interface PaginatedData<T> {
  items: T[];
  totalItems: number;
}

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function err<T = never>(error: string): ActionResult<T> {
  return { success: false, error };
}
