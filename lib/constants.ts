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

export const footerItems = [
  {
    name: "company",
    items: [
      { name: "Home", link: "/" },
      { name: "Services & Pricing", link: "/#services" },
      { name: "FAQ", link: "/#faq" },
    ],
  },
  {
    name: "resole",
    items: [
      { name: "Start a Resole", link: "/resole-form" },
      { name: "My Orders", link: "/orders" },
      { name: "Store", link: "/store" },
    ],
  },
  {
    name: "account",
    items: [
      { name: "Sign In", link: "/auth/login" },
      { name: "Create Account", link: "/auth/register" },
      { name: "Account Settings", link: "/account" },
    ],
  },
];
