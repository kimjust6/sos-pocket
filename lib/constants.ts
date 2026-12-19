import React from "react";
import { AiFillHome } from "react-icons/ai";
import { BsFillBagFill } from "react-icons/bs";
import { FaUser } from "react-icons/fa";
import { GiConverseShoe } from "react-icons/gi";
import { GoPasskeyFill } from "react-icons/go";
import { ImProfile } from "react-icons/im";
import { MdSpaceDashboard } from "react-icons/md";
import { TbSquareRoundedPlusFilled } from "react-icons/tb";

export interface SidebarNavItem {
  name: string;
  link: string;
  icon: React.ReactNode;
}

export const adminSidebarItems: SidebarNavItem[] = [
  { name: "Store", link: "/store", icon: React.createElement(AiFillHome) },
  {
    name: "Dashboard",
    link: "/admin/dashboard",
    icon: React.createElement(MdSpaceDashboard),
  },
  {
    name: "Products",
    link: "/admin/manage-products",
    icon: React.createElement(BsFillBagFill),
  },
  {
    name: "Users",
    link: "/admin/manage-users",
    icon: React.createElement(FaUser),
  },
];

export const userSidebarItems: SidebarNavItem[] = [
  { name: "Store", link: "/store", icon: React.createElement(AiFillHome) },
  { name: "Account", link: "/account", icon: React.createElement(FaUser) },
  {
    name: "My Orders",
    link: "/orders",
    icon: React.createElement(GiConverseShoe),
  },
  {
    name: "New Resole",
    link: "/resole-form",
    icon: React.createElement(TbSquareRoundedPlusFilled),
  },
];

export const guestSidebarItems: SidebarNavItem[] = [
  { name: "Store", link: "/store", icon: React.createElement(AiFillHome) },
  {
    name: "Login",
    link: "/auth/login",
    icon: React.createElement(GoPasskeyFill),
  },
  {
    name: "Register",
    link: "/auth/register",
    icon: React.createElement(ImProfile),
  },
  {
    name: "New Resole",
    link: "/resole-form",
    icon: React.createElement(TbSquareRoundedPlusFilled),
  },
];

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

export const resoleServices = [
  { name: "Half Resole", price: 45 },
  { name: "Resole + Rand Repair", price: 70 },
] as const;

export function getServicePrice(serviceType: string): number {
  const match = resoleServices.find((s) => s.name === serviceType);
  if (match) return match.price;
  if (serviceType === "Heel Patch") return 20;
  return 45;
}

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
