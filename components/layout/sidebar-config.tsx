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

type SidebarRole = "staff" | "user" | "guest";

const SIDEBAR_ITEMS_BY_ROLE: Record<SidebarRole, SidebarNavItem[]> = {
  staff: adminSidebarItems,
  user: userSidebarItems,
  guest: guestSidebarItems,
};

export function getSidebarItemsForRole(
  isStaff: boolean,
  isAuthenticated: boolean
): SidebarNavItem[] {
  const role: SidebarRole = isStaff
    ? "staff"
    : isAuthenticated
      ? "user"
      : "guest";
  return SIDEBAR_ITEMS_BY_ROLE[role];
}
