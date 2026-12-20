"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { getSidebarItemsForRole } from "@/components/layout/sidebar-config";
import { cn } from "@/lib/utils";
import { UsersResponse } from "@/pocketbase-types";
import { sidebarAtom } from "@/stores/atoms";
import { useAtom } from "jotai";
import { Menu, Mountain } from "lucide-react";
import Link, { LinkProps } from "next/link";
import * as React from "react";
import { useState } from "react";

const HeaderNav = ({ initialUser }: { initialUser?: UsersResponse | null }) => {
  const { user, isStaff } = useAuth(initialUser);
  const handleLogout = useSignOut();
  const [sidebar, setSidebar] = useAtom(sidebarAtom);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const sideNavItems = getSidebarItemsForRole(isStaff, Boolean(user));

  return (
    <>
      {/* Desktop nav */}
      <nav className="items-center space-x-6 text-sm font-medium ml-4 hidden md:flex">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle sidebar"
          onClick={() => setSidebar(!sidebar)}>
          <Menu className="h-5 w-5" />
        </Button>
      </nav>
      {/* Mobile nav */}
      <Sheet open={mobileSidebar} onOpenChange={setMobileSidebar}>
        <SheetTrigger asChild>
          <Button variant="ghost" className="mr-5 px-1 md:hidden">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="mx-2">
          <SheetHeader>
            <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Navigation menu for mobile devices
            </SheetDescription>
          </SheetHeader>
          <MobileLink
            href="/"
            className="flex items-center gap-2.5"
            onOpenChange={setMobileSidebar}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-summit text-white shadow-sm">
              <Mountain className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight">SOS Resoles</span>
          </MobileLink>
          <nav className="flex flex-col space-y-3 ml-1 mt-5">
            {sideNavItems.map((sideNavItem) => (
              <MobileLink
                key={sideNavItem.link}
                href={sideNavItem.link}
                onOpenChange={setMobileSidebar}>
                {sideNavItem.name}
              </MobileLink>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileSidebar(false);
                  handleLogout();
                }}
                className="pt-2 text-left text-sm font-medium text-muted-foreground hover:text-foreground">
                Sign Out
              </button>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default HeaderNav;

interface MobileLinkProps extends LinkProps {
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

function MobileLink({
  href,
  onOpenChange,
  className,
  children,
  ...props
}: MobileLinkProps) {
  return (
    <Link
      href={href}
      onClick={() => onOpenChange?.(false)}
      className={cn(className)}
      {...props}>
      {children}
    </Link>
  );
}
