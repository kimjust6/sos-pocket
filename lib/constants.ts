export const DEFAULT_WORKSHOP_LOCATION = "Mississauga";
export const DEFAULT_COUNTRY = "Canada";

export const ORDER_STATUSES = [
  "Order Received",
  "In Progress",
  "Ready for Pickup",
  "Shipped",
  "Completed",
  "Cancelled",
] as const;

export const provinces = [
  { name: "Alberta", code: "AB" },
  { name: "British Columbia", code: "BC" },
  { name: "Manitoba", code: "MB" },
  { name: "New Brunswick", code: "NB" },
  { name: "Newfoundland", code: "NL" },
  { name: "Northwest Territories", code: "NT" },
  { name: "Nova Scotia", code: "NS" },
  { name: "Nunavut", code: "NU" },
  { name: "Ontario", code: "ON" },
  { name: "Prince Edward Island", code: "PE" },
  { name: "Quebec", code: "QC" },
  { name: "Saskatchewan", code: "SK" },
  { name: "Yukon", code: "YT" },
];

export const shoeManufacturers = [
  { name: "Black Diamond" },
  { name: "Boreal" },
  { name: "EB" },
  { name: "Evolv" },
  { name: "Five Ten" },
  { name: "La Sportiva" },
  { name: "Mad Rock" },
  { name: "Ocun" },
  { name: "Red Chili" },
  { name: "Scarpa" },
  { name: "Simond" },
  { name: "So iLL" },
  { name: "Tenaya" },
  { name: "Unparallel" },
  { name: "Other" },
];

export { getServicePrice, resoleServices } from "@/lib/pricing";
